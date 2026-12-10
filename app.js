(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const STORE = "pcd_state_v2";
  const SESSION_PW = "pcd_pw";
  const PIN_LEN = 6;

  let CARDS = null;
  let S = null; // стан гри
  let busy = false;

  const PENALTIES = {
    1: ["Зніми одну річ з одягу", "Поцілуй партнера туди, куди він(вона) скаже", "Ковток штрафного напою", "10 секунд поцілунку в шию партнера", "Скажи партнеру 3 компліменти про його(її) тіло"],
    2: ["Зніми дві речі з одягу", "1 хвилина масажу там, де скаже партнер", "Наступний хід — тільки Дія", "Залиш партнеру засос там, де він(вона) скаже", "Поцілунок 30 секунд без рук"],
    3: ["Партнер обирає, яку річ ти знімаєш — і ще одну", "Наступні 2 хвилини ти виконуєш тільки накази партнера", "Наступні два ходи — тільки Дія", "Партнер робить з тобою що хоче 1 хвилину", "Виконай будь-яку Дію з рівня «Без гальм» на вибір партнера"]
  };

  // ───────── Криптографія ─────────
  const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  async function decrypt(pw) {
    const E = window.ENC;
    const enc = new TextEncoder();
    const base = await crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveKey"]);
    const key = await crypto.subtle.deriveKey(
      { name: "PBKDF2", salt: b64(E.salt), iterations: E.iter, hash: "SHA-256" },
      base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]
    );
    const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64(E.iv) }, key, b64(E.ct));
    return JSON.parse(new TextDecoder().decode(pt));
  }

  // ───────── Екрани ─────────
  function show(id) {
    $$(".screen").forEach((s) => s.classList.toggle("active", s.id === id));
  }
  const buzz = (p) => navigator.vibrate && navigator.vibrate(p);

  // ───────── Замок ─────────
  let pin = "";
  const dots = $("#dots");
  function paintDots() {
    [...dots.children].forEach((d, i) => d.classList.toggle("on", i < pin.length));
  }
  async function tryUnlock(pw, silent) {
    if (!window.ENC || !window.crypto?.subtle) {
      $("#lockMsg").textContent = "Браузер не підтримує шифрування (потрібен https)";
      return false;
    }
    busy = true;
    $("#lockMsg").textContent = "Відмикаю…";
    try {
      CARDS = await decrypt(pw);
      sessionStorage.setItem(SESSION_PW, pw);
      dots.classList.add("ok");
      buzz(30);
      setTimeout(afterUnlock, silent ? 0 : 350);
      return true;
    } catch {
      sessionStorage.removeItem(SESSION_PW);
      if (!silent) {
        dots.classList.add("shake");
        buzz([60, 40, 60]);
        $("#lockMsg").textContent = "Неправильний пароль";
        setTimeout(() => { dots.classList.remove("shake"); pin = ""; paintDots(); }, 450);
      } else {
        $("#lockMsg").textContent = "Введи пароль";
      }
      return false;
    } finally {
      busy = false;
    }
  }
  function press(k) {
    if (busy) return;
    if (k === "back") pin = pin.slice(0, -1);
    else if (k === "clear") pin = "";
    else if (pin.length < PIN_LEN) pin += k;
    paintDots();
    if (pin.length === PIN_LEN) tryUnlock(pin);
  }
  $("#pad").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) press(b.dataset.k || b.textContent.trim());
  });
  document.addEventListener("keydown", (e) => {
    if (!$("#lock").classList.contains("active")) return;
    if (/^\d$/.test(e.key)) press(e.key);
    else if (e.key === "Backspace") press("back");
    else if (e.key === "Escape") press("clear");
  });

  function lock() {
    sessionStorage.removeItem(SESSION_PW);
    CARDS = null;
    pin = "";
    dots.classList.remove("ok");
    paintDots();
    $("#lockMsg").textContent = "Введи пароль";
    closeModals();
    show("lock");
  }

  // ───────── Стан ─────────
  function load() {
    try { return JSON.parse(localStorage.getItem(STORE)); } catch { return null; }
  }
  function save() { localStorage.setItem(STORE, JSON.stringify(S)); }

  function afterUnlock() {
    const prev = load();
    $("#resume").hidden = !(prev && prev.names);
    if (prev?.names) {
      $("#p1").value = prev.names[0];
      $("#p2").value = prev.names[1];
      selectMode(prev.mode);
    }
    show("setup");
  }

  // ───────── Налаштування ─────────
  let chosenMode = "up";
  function selectMode(m) {
    chosenMode = m || "up";
    $$("#levels button").forEach((b) => b.classList.toggle("sel", b.dataset.lv === String(chosenMode)));
  }
  selectMode("up");
  $("#levels").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) selectMode(b.dataset.lv);
  });
  $("#start").addEventListener("click", () => {
    const n1 = $("#p1").value.trim() || "Гравець 1";
    const n2 = $("#p2").value.trim() || "Гравець 2";
    S = { names: [n1, n2], mode: chosenMode, turn: Math.round(Math.random()), turns: 0, score: [0, 0], used: { truth: [], dare: [] }, force: null };
    save();
    startGame();
  });
  $("#resume").addEventListener("click", () => {
    S = load();
    if (!S) return;
    startGame();
  });

  // ───────── Гра ─────────
  const level = () => (S.mode === "up" ? Math.min(3, 1 + Math.floor(S.turns / 10)) : Number(S.mode));
  const fire = (lv) => "🔥".repeat(lv);
  // скільки ще ходів поточний гравець мусить брати тільки Дію (штраф)
  const mustDare = () => (S.force && S.force.who === S.turn ? S.force.n : 0);

  function pool(type) {
    const lv = level();
    const used = new Set(S.used[type]);
    const all = CARDS[type].map((c, i) => ({ i, lv: c[0], text: c[1] })).filter((c) => c.lv === lv);
    let free = all.filter((c) => !used.has(c.i));
    if (!free.length) { // колода цього рівня скінчилась — перемішуємо знову
      S.used[type] = S.used[type].filter((i) => CARDS[type][i][0] !== lv);
      free = all;
    }
    return { free, total: all.length };
  }

  function paint() {
    const [a, b] = S.names;
    $("#turnName").textContent = S.names[S.turn];
    $("#sc1 .n").textContent = a;
    $("#sc2 .n").textContent = b;
    $("#sc1 b").textContent = S.score[0];
    $("#sc2 b").textContent = S.score[1];
    $("#sc1").classList.toggle("now", S.turn === 0);
    $("#sc2").classList.toggle("now", S.turn === 1);
    $("#lvlChip").textContent = fire(level());
    $("#leftT").textContent = `${pool("truth").free.length} карт`;
    $("#leftD").textContent = `${pool("dare").free.length} карт`;
    $(".big.truth").disabled = mustDare() > 0;
    $$("#menuLevels button").forEach((x) => x.classList.toggle("sel", x.dataset.lv === String(S.mode)));
  }

  function startGame() {
    const card = $("#card");
    card.className = "card in";
    $("#choose").hidden = false;
    $("#resolve").hidden = true;
    paint();
    show("game");
  }

  function draw(type) {
    if (busy) return;
    if (type === "truth" && mustDare() > 0) return;
    const { free } = pool(type);
    const c = free[Math.floor(Math.random() * free.length)];
    S.used[type].push(c.i);
    S.current = { type, i: c.i };
    save();

    const front = $("#front");
    front.className = `face front ${type}`;
    $("#fType").textContent = type === "truth" ? "ПРАВДА" : "ДІЯ";
    $("#fLv").textContent = fire(c.lv);
    $("#fText").textContent = c.text;
    $("#fFor").textContent = `${S.names[S.turn]} → ${S.names[1 - S.turn]}`;
    $("#fNum").textContent = `#${c.i + 1}`;

    buzz(20);
    $("#card").className = "card flip";
    $("#choose").hidden = true;
    $("#resolve").hidden = false;
  }
  $("#choose").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-t]");
    if (b) draw(b.dataset.t);
  });
  $("#card").addEventListener("click", () => {
    if (!$("#card").classList.contains("flip")) draw(mustDare() > 0 || Math.random() < 0.5 ? "dare" : "truth");
  });

  function nextTurn() {
    busy = true;
    const card = $("#card");
    card.className = "card flip out";
    if (S.current?.type === "dare" && mustDare() > 0 && !--S.force.n) S.force = null;
    S.current = null;
    S.turns++;
    S.turn = 1 - S.turn;
    save();
    setTimeout(() => {
      card.className = "card in";
      $("#choose").hidden = false;
      $("#resolve").hidden = true;
      paint();
      busy = false;
    }, 450);
  }
  $("#done").addEventListener("click", () => {
    if (busy) return;
    S.score[S.turn]++;
    buzz([20, 30, 20]);
    nextTurn();
  });
  $("#pass").addEventListener("click", () => {
    if (busy) return;
    const lv = level();
    const list = PENALTIES[lv];
    const p = list[Math.floor(Math.random() * list.length)];
    $("#penName").textContent = S.names[S.turn];
    $("#penText").textContent = p;
    S.pendingForce = /два ходи/.test(p) ? 2 : /Наступний хід/.test(p) ? 1 : 0;
    $("#penalty").hidden = false;
  });
  $("#penOk").addEventListener("click", () => {
    $("#penalty").hidden = true;
    const f = S.pendingForce || 0;
    delete S.pendingForce;
    // примус «тільки Дія» спрацює, коли черга повернеться до цього гравця
    S.current = null;
    if (f) S.force = { who: S.turn, n: f };
    nextTurn();
  });

  // ───────── Меню ─────────
  function closeModals() { $$(".modal").forEach((m) => (m.hidden = true)); }
  $("#menuBtn").addEventListener("click", () => { paint(); $("#menu").hidden = false; });
  $("#mClose").addEventListener("click", closeModals);
  $$(".modal").forEach((m) => m.addEventListener("click", (e) => { if (e.target === m && m.id === "menu") closeModals(); }));
  $("#menuLevels").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    S.mode = b.dataset.lv;
    save();
    paint();
  });
  $("#mSwap").addEventListener("click", () => {
    if ($("#card").classList.contains("flip")) return closeModals();
    S.turn = 1 - S.turn; save(); paint(); closeModals();
  });
  $("#mNew").addEventListener("click", () => { closeModals(); afterUnlock(); $("#resume").hidden = true; });
  $("#mLock").addEventListener("click", lock);

  // ───────── Старт ─────────
  const saved = sessionStorage.getItem(SESSION_PW);
  if (saved) tryUnlock(saved, true);
})();
