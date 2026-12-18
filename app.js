(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const STORE = "pcd_state_v3";
  const SESSION_PW = "pcd_pw";
  const LANG_KEY = "pcd_lang";
  const STOP_KEY = "pcd_stop";
  const PIN_LEN = 6;

  let CARDS = null;
  let S = null; // стан гри
  let busy = false;

  // ───────── Мови ─────────
  const I18N = {
    uk: {
      title: "Правда чи дія · 18+", logoT: "ПРАВДА", logoOr: "чи", logoD: "ДІЯ", badge: "18+ · тільки для двох",
      enterPw: "Введи пароль", unlocking: "Відмикаю…", wrongPw: "Неправильний пароль",
      noCrypto: "Браузер не підтримує шифрування (потрібен https)",
      whoPlays: "Хто грає?", player1: "Гравець 1", player2: "Гравець 2", namePh: "Ім'я",
      male: "Чоловік", female: "Жінка", pickSex: "Оберіть стать обох гравців",
      howHot: "Наскільки гаряче?", lv1: "Розігрів", lv1d: "поцілунки, флірт", lv2: "Гаряче", lv2d: "роздягання, дотики",
      lv3: "Без гальм", lv3d: "секс і фантазії", lvUp: "Наростання", lvUpd: "від розігріву до без гальм — рівень росте кожні 10 ходів",
      rulesB: "Правила:", rules: "ходите по черзі. Відмовився(-лась) від завдання — тягнеш штраф. Стоп-слово зупиняє гру одразу, без образ. Все — тільки за взаємною згодою.",
      start: "Почати гру", resume: "Продовжити попередню гру",
      turn: "Хід", choose: "Обирай", truth: "Правда", dare: "Дія", TRUTH: "ПРАВДА", DARE: "ДІЯ",
      done: "Виконано", plus1: "+1 бал", pass: "Пас", fine: "штраф", left: "карт",
      penFor: "Штраф для", accepted: "Прийнято",
      menu: "Меню", swap: "Передати хід іншому", newGame: "Нова гра", lock: "Заблокувати", close: "Закрити",
      dealKicker: "перед грою", dealH: "Угода гравців", stopWord: "Ваше стоп-слово", stopPh: "наприклад, «ананас»",
      signBy: "Підпис", clear: "Стерти", signSave: "Підписати й зберегти PDF", back: "Назад", backToGame: "Назад до гри",
      needSigs: "Без підписів обох гравців гра не почнеться", saving: "Створюю PDF…", pdfFail: "Не вдалося створити PDF",
      dealTitle: "УГОДА ГРАВЦІВ", dealGame: "«ПРАВДА ЧИ ДІЯ» · 18+", signedAt: "Підписано", defStop: "стоп",
      dealPre: (a, b) => `Ми, ${a} та ${b}, повнолітні й при здоровому глузді (ну, майже), укладаємо цю угоду перед грою «Правда чи дія».`,
      dealItems: (w) => [
        "Граємо добровільно, з бажанням і з повною довірою одне до одного.",
        "Кожен із нас наперед дає згоду на всі завдання гри — правду, дії й штрафи — на будь-якому рівні, який ми оберемо.",
        "На «Правду» відповідаємо чесно, «Дію» виконуємо із задоволенням і без халтури.",
        "Хто відмовляється від завдання — тягне штраф без суперечок.",
        `Стоп-слово «${w}» зупиняє будь-яке завдання чи всю гру одразу — без образ і пояснень. Згоду можна відкликати будь-коли.`,
        "Усе, що відбувається в грі, залишається між нами. Фото й відео — тільки для нас двох і видаляються на прохання будь-кого з нас.",
        "Хто набере більше балів, отримує одне бажання, яке інший виконує до кінця тижня.",
        "Після гри обійми обов'язкові."
      ],
      file: "ugoda-pravda-chy-diya"
    },
    ru: {
      title: "Правда или действие · 18+", logoT: "ПРАВДА", logoOr: "или", logoD: "ДЕЙСТВИЕ", badge: "18+ · только для двоих",
      enterPw: "Введи пароль", unlocking: "Открываю…", wrongPw: "Неверный пароль",
      noCrypto: "Браузер не поддерживает шифрование (нужен https)",
      whoPlays: "Кто играет?", player1: "Игрок 1", player2: "Игрок 2", namePh: "Имя",
      male: "Мужчина", female: "Женщина", pickSex: "Выберите пол обоих игроков",
      howHot: "Насколько горячо?", lv1: "Разогрев", lv1d: "поцелуи, флирт", lv2: "Горячо", lv2d: "раздевание, прикосновения",
      lv3: "Без тормозов", lv3d: "секс и фантазии", lvUp: "По нарастающей", lvUpd: "от разогрева до без тормозов — уровень растёт каждые 10 ходов",
      rulesB: "Правила:", rules: "ходите по очереди. Отказался(-лась) от задания — тянешь штраф. Стоп-слово останавливает игру сразу, без обид. Всё — только по взаимному согласию.",
      start: "Начать игру", resume: "Продолжить предыдущую игру",
      turn: "Ход", choose: "Выбирай", truth: "Правда", dare: "Действие", TRUTH: "ПРАВДА", DARE: "ДЕЙСТВИЕ",
      done: "Выполнено", plus1: "+1 балл", pass: "Пас", fine: "штраф", left: "карт",
      penFor: "Штраф для", accepted: "Принято",
      menu: "Меню", swap: "Передать ход другому", newGame: "Новая игра", lock: "Заблокировать", close: "Закрыть",
      dealKicker: "перед игрой", dealH: "Соглашение игроков", stopWord: "Ваше стоп-слово", stopPh: "например, «ананас»",
      signBy: "Подпись", clear: "Стереть", signSave: "Подписать и сохранить PDF", back: "Назад", backToGame: "Назад к игре",
      needSigs: "Без подписей обоих игроков игра не начнётся", saving: "Создаю PDF…", pdfFail: "Не удалось создать PDF",
      dealTitle: "СОГЛАШЕНИЕ ИГРОКОВ", dealGame: "«ПРАВДА ИЛИ ДЕЙСТВИЕ» · 18+", signedAt: "Подписано", defStop: "стоп",
      dealPre: (a, b) => `Мы, ${a} и ${b}, совершеннолетние и в здравом уме (ну, почти), заключаем это соглашение перед игрой «Правда или действие».`,
      dealItems: (w) => [
        "Играем добровольно, с желанием и с полным доверием друг к другу.",
        "Каждый из нас заранее даёт согласие на все задания игры — правду, действия и штрафы — на любом уровне, который мы выберем.",
        "На «Правду» отвечаем честно, «Действие» выполняем с удовольствием и без халтуры.",
        "Кто отказывается от задания — тянет штраф без споров.",
        `Стоп-слово «${w}» останавливает любое задание или всю игру сразу — без обид и объяснений. Согласие можно отозвать в любой момент.`,
        "Всё, что происходит в игре, остаётся между нами. Фото и видео — только для нас двоих и удаляются по просьбе любого из нас.",
        "Кто наберёт больше баллов, получает одно желание, которое другой выполняет до конца недели.",
        "После игры объятия обязательны."
      ],
      file: "soglashenie-pravda-ili-deystvie"
    }
  };
  const savedLang = localStorage.getItem(LANG_KEY);
  let lang = I18N[savedLang] ? savedLang : /^ru\b/i.test(navigator.language || "") ? "ru" : "uk";
  const t = (k) => I18N[lang][k] ?? I18N.uk[k];

  // Штрафи: [скільки ходів потім тільки Дія, uk, ru]
  const PENALTIES = {
    1: [
      [0, "Зніми одну річ з одягу", "Сними одну вещь из одежды"],
      [0, "Поцілуй партнера туди, куди {він|вона} скаже", "Поцелуй партнёра туда, куда {он|она} скажет"],
      [0, "Ковток штрафного напою", "Глоток штрафного напитка"],
      [0, "10 секунд поцілунку в шию партнера", "10 секунд поцелуя в шею партнёра"],
      [0, "Скажи партнерові 3 компліменти про {його|її} тіло", "Скажи партнёру 3 комплимента о {его|её} теле"]
    ],
    2: [
      [0, "Зніми дві речі з одягу", "Сними две вещи из одежды"],
      [0, "1 хвилина масажу там, де скаже партнер", "1 минута массажа там, где скажет партнёр"],
      [1, "Наступний хід — тільки Дія", "Следующий ход — только Действие"],
      [0, "Залиш партнерові засос там, де {він|вона} скаже", "Оставь партнёру засос там, где {он|она} скажет"],
      [0, "Поцілунок 30 секунд без рук", "Поцелуй 30 секунд без рук"]
    ],
    3: [
      [0, "Партнер обирає, яку річ ти знімаєш — і ще одну", "Партнёр выбирает, какую вещь ты снимаешь — и ещё одну"],
      [0, "Наступні 2 хвилини ти виконуєш тільки накази партнера", "Следующие 2 минуты ты выполняешь только приказы партнёра"],
      [2, "Наступні два ходи — тільки Дія", "Следующие два хода — только Действие"],
      [0, "Партнер робить з тобою що хоче 1 хвилину", "Партнёр делает с тобой что хочет 1 минуту"],
      [0, "Виконай будь-яку Дію з рівня «Без гальм» на вибір партнера", "Выполни любое Действие с уровня «Без тормозов» на выбор партнёра"]
    ]
  };

  // Підставляє форми за статтю: [чол|жін] — того, хто ходить, {чол|жін} — партнера.
  // Якщо стать невідома (стара збережена гра) — показує обидві через «/».
  function sexify(text, me, partner) {
    const pick = (sex) => (_, m, f) => (sex === "m" ? m : sex === "f" ? f : `${m}/${f}`);
    return text.replace(/\[([^|\]]*)\|([^\]]*)\]/g, pick(me)).replace(/\{([^|}]*)\|([^}]*)\}/g, pick(partner));
  }

  let lockKey = "enterPw";
  function setLockMsg(k) { lockKey = k; $("#lockMsg").textContent = t(k); }

  function applyLang() {
    document.documentElement.lang = lang;
    document.title = t("title");
    $$("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $$("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    $$("[data-lang]").forEach((b) => b.classList.toggle("sel", b.dataset.lang === lang));
    $("#lockMsg").textContent = t(lockKey);
    if (S && $("#game").classList.contains("active")) { paint(); if (S.current) paintFront(); }
    if (!$("#penalty").hidden && S?.pen) paintPenalty();
    if ($("#deal").classList.contains("active")) paintDeal();
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-lang]");
    if (!b) return;
    lang = b.dataset.lang;
    localStorage.setItem(LANG_KEY, lang);
    applyLang();
  });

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
    const data = JSON.parse(new TextDecoder().decode(pt));
    return data.truth ? { uk: data } : data; // старий формат — тільки українська колода
  }
  const deck = () => CARDS[lang] || CARDS.uk;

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
      setLockMsg("noCrypto");
      return false;
    }
    busy = true;
    setLockMsg("unlocking");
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
        setLockMsg("wrongPw");
        setTimeout(() => { dots.classList.remove("shake"); pin = ""; paintDots(); }, 450);
      } else {
        setLockMsg("enterPw");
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
    setLockMsg("enterPw");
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
      if (prev.sex) prev.sex.forEach((s, i) => selectSex(i, s));
    }
    show("setup");
  }

  // ───────── Налаштування ─────────
  let chosenMode = "up";
  const chosenSex = [null, null];
  function selectMode(m) {
    chosenMode = m || "up";
    $$("#levels button").forEach((b) => b.classList.toggle("sel", b.dataset.lv === String(chosenMode)));
  }
  selectMode("up");
  $("#levels").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) selectMode(b.dataset.lv);
  });
  function selectSex(p, s) {
    chosenSex[p] = s === "m" || s === "f" ? s : null;
    $$(`.sex[data-p="${p}"] button`).forEach((b) => b.classList.toggle("sel", b.dataset.sex === chosenSex[p]));
    if (chosenSex[0] && chosenSex[1]) $("#sexWarn").hidden = true;
  }
  $$(".sex").forEach((g) => g.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-sex]");
    if (b) selectSex(Number(g.dataset.p), b.dataset.sex);
  }));
  function sexMissing() {
    const miss = [0, 1].filter((p) => !chosenSex[p]);
    miss.forEach((p) => {
      const g = $(`.sex[data-p="${p}"]`);
      g.classList.remove("need"); void g.offsetWidth; g.classList.add("need");
    });
    $("#sexWarn").hidden = !miss.length;
    if (miss.length) buzz([60, 40, 60]);
    return miss.length > 0;
  }
  $("#start").addEventListener("click", () => {
    if (sexMissing()) return;
    const n1 = $("#p1").value.trim() || t("player1");
    const n2 = $("#p2").value.trim() || t("player2");
    S = { names: [n1, n2], sex: [...chosenSex], mode: chosenMode, turn: Math.round(Math.random()), turns: 0, score: [0, 0], used: { truth: [], dare: [] }, force: null };
    save();
    openDeal("start");
  });
  $("#resume").addEventListener("click", () => {
    S = load();
    if (!S) return;
    // у старій збереженій грі статі не було — беремо з екрана, якщо обрано
    if (!S.sex) {
      if (sexMissing()) return;
      S.sex = [...chosenSex];
      save();
    }
    if (S.signed) startGame();
    else openDeal("start");
  });

  // ───────── Гра ─────────
  const level = () => (S.mode === "up" ? Math.min(3, 1 + Math.floor(S.turns / 10)) : Number(S.mode));
  const fire = (lv) => "🔥".repeat(lv);
  const sexOf = (p) => S.sex?.[p] || null;
  // скільки ще ходів поточний гравець мусить брати тільки Дію (штраф)
  const mustDare = () => (S.force && S.force.who === S.turn ? S.force.n : 0);

  function pool(type) {
    const lv = level();
    const cards = deck()[type];
    const used = new Set(S.used[type]);
    const all = cards.map((c, i) => ({ i, lv: c[0] })).filter((c) => c.lv === lv);
    let free = all.filter((c) => !used.has(c.i));
    if (!free.length) { // колода цього рівня скінчилась — перемішуємо знову
      S.used[type] = S.used[type].filter((i) => cards[i][0] !== lv);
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
    $("#leftT").textContent = `${pool("truth").free.length} ${t("left")}`;
    $("#leftD").textContent = `${pool("dare").free.length} ${t("left")}`;
    $(".big.truth").disabled = mustDare() > 0;
    $$("#menuLevels button").forEach((x) => x.classList.toggle("sel", x.dataset.lv === String(S.mode)));
  }

  function startGame() {
    const card = $("#card");
    card.className = "card in";
    $("#choose").hidden = false;
    $("#resolve").hidden = true;
    S.current = null;
    paint();
    show("game");
  }

  function paintFront() {
    const { type, i } = S.current;
    const c = deck()[type][i];
    $("#front").className = `face front ${type}`;
    $("#fType").textContent = t(type === "truth" ? "TRUTH" : "DARE");
    $("#fLv").textContent = fire(c[0]);
    $("#fText").textContent = sexify(c[1], sexOf(S.turn), sexOf(1 - S.turn));
    $("#fFor").textContent = `${S.names[S.turn]} → ${S.names[1 - S.turn]}`;
    $("#fNum").textContent = `#${i + 1}`;
  }

  function draw(type) {
    if (busy) return;
    if (type === "truth" && mustDare() > 0) return;
    const { free } = pool(type);
    const c = free[Math.floor(Math.random() * free.length)];
    S.used[type].push(c.i);
    S.current = { type, i: c.i };
    save();
    paintFront();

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
  function paintPenalty() {
    const p = PENALTIES[S.pen.lv][S.pen.k];
    $("#penName").textContent = S.names[S.turn];
    $("#penText").textContent = sexify(lang === "ru" ? p[2] : p[1], sexOf(S.turn), sexOf(1 - S.turn));
  }
  $("#pass").addEventListener("click", () => {
    if (busy) return;
    const lv = level();
    S.pen = { lv, k: Math.floor(Math.random() * PENALTIES[lv].length) };
    paintPenalty();
    $("#penalty").hidden = false;
  });
  $("#penOk").addEventListener("click", () => {
    $("#penalty").hidden = true;
    const f = S.pen ? PENALTIES[S.pen.lv][S.pen.k][0] : 0;
    delete S.pen;
    // примус «тільки Дія» спрацює, коли черга повернеться до цього гравця
    S.current = null;
    if (f) S.force = { who: S.turn, n: f };
    nextTurn();
  });

  // ───────── Угода гравців ─────────
  // Підпис пальцем чи мишкою; штрихи зберігаються в частках розміру поля,
  // щоб потім перемалювати їх у PDF темним чорнилом.
  function makePad(canvas) {
    const pad = { strokes: [], aspect: 3 };
    let cur = null;
    const ctx = canvas.getContext("2d");
    function size() {
      const r = canvas.getBoundingClientRect();
      if (!r.width) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      pad.aspect = r.width / r.height;
      redraw();
    }
    function redraw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawStrokes(ctx, pad.strokes, 0, 0, canvas.width, canvas.height, "#fbf2f7", 2.6 * (window.devicePixelRatio || 1));
      canvas.classList.toggle("empty", !pad.strokes.length);
    }
    const pt = (e) => {
      const r = canvas.getBoundingClientRect();
      const cl = (v) => Math.min(1, Math.max(0, v));
      return [cl((e.clientX - r.left) / r.width), cl((e.clientY - r.top) / r.height)];
    };
    canvas.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      cur = [pt(e)];
      pad.strokes.push(cur);
      redraw();
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!cur) return;
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      (evs.length ? evs : [e]).forEach((ev) => cur.push(pt(ev)));
      redraw();
    });
    const end = () => { cur = null; };
    canvas.addEventListener("pointerup", end);
    canvas.addEventListener("pointercancel", end);
    pad.size = size;
    pad.clear = () => { pad.strokes = []; redraw(); };
    return pad;
  }
  function drawStrokes(ctx, strokes, x, y, w, h, color, width) {
    ctx.save();
    ctx.strokeStyle = ctx.fillStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.rect(x - width, y - width, w + 2 * width, h + 2 * width);
    ctx.clip();
    for (const s of strokes) {
      const P = s.map(([u, v]) => [x + u * w, y + v * h]);
      if (P.length === 1) { ctx.beginPath(); ctx.arc(P[0][0], P[0][1], width / 2, 0, Math.PI * 2); ctx.fill(); continue; }
      ctx.beginPath();
      ctx.moveTo(P[0][0], P[0][1]);
      for (let i = 1; i < P.length - 1; i++) {
        const mx = (P[i][0] + P[i + 1][0]) / 2, my = (P[i][1] + P[i + 1][1]) / 2;
        ctx.quadraticCurveTo(P[i][0], P[i][1], mx, my);
      }
      ctx.lineTo(P[P.length - 1][0], P[P.length - 1][1]);
      ctx.stroke();
    }
    ctx.restore();
  }
  const pads = [makePad($("#sig0")), makePad($("#sig1"))];
  window.addEventListener("resize", () => { if ($("#deal").classList.contains("active")) pads.forEach((p) => p.size()); });
  $$("[data-clear]").forEach((b) => b.addEventListener("click", () => { if (!busy) pads[Number(b.dataset.clear)].clear(); }));

  let dealMode = "start";
  const stopWord = () => $("#stopWord").value.trim() || t("defStop");
  function paintDeal() {
    $("#dealPre").textContent = t("dealPre")(S.names[0], S.names[1]);
    $("#dealList").replaceChildren(...t("dealItems")(stopWord()).map((x) => {
      const li = document.createElement("li");
      li.textContent = x;
      return li;
    }));
    $("#sigName0").textContent = S.names[0];
    $("#sigName1").textContent = S.names[1];
    $("#dealSkip").textContent = t(dealMode === "menu" ? "backToGame" : "back");
  }
  function openDeal(mode) {
    dealMode = mode;
    $("#stopWord").value = localStorage.getItem(STOP_KEY) || "";
    $("#dealMsg").hidden = true;
    pads.forEach((p) => p.clear());
    paintDeal();
    show("deal");
    $("#deal .panel").scrollTop = 0;
    requestAnimationFrame(() => pads.forEach((p) => p.size()));
    preloadPdfFonts();
  }
  function preloadPdfFonts() {
    try {
      document.fonts.load("900 60px Unbounded", "УГОДАСОГЛАШЕНИЕ");
      document.fonts.load("400 26px Manrope", "Ми та їй Мы и её");
      document.fonts.load("800 26px Manrope", "Ми та їй Мы и её");
    } catch { /* без шрифтів буде системний */ }
  }
  $("#stopWord").addEventListener("input", () => {
    localStorage.setItem(STOP_KEY, $("#stopWord").value.trim());
    paintDeal();
  });
  function leaveDeal() {
    if (dealMode === "menu") show("game");
    else startGame();
  }
  // «Назад»: з меню — до гри, перед стартом — до вибору гравців (гра без підписів не починається)
  $("#dealSkip").addEventListener("click", () => {
    if (busy) return;
    if (dealMode === "menu") show("game");
    else show("setup");
  });
  // PDF будується і скачується синхронно, прямо в обробнику натискання:
  // якщо між тапом і скачуванням є await, телефон вважає це не діями людини й блокує файл.
  $("#dealSign").addEventListener("click", () => {
    if (busy) return;
    const msg = $("#dealMsg");
    if (pads.some((p) => !p.strokes.length)) {
      msg.textContent = t("needSigs");
      msg.hidden = false;
      buzz([60, 40, 60]);
      return;
    }
    busy = true;
    try {
      const blob = dealPdf();
      const d = new Date();
      const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      savePdf(blob, `${t("file")}-${stamp}.pdf`);
      buzz([20, 30, 20]);
      msg.hidden = true;
      S.signed = true;
      save();
      leaveDeal();
    } catch (err) {
      console.error(err);
      // підписи є — гру не блокуємо, просто PDF не вийшов
      msg.textContent = t("pdfFail");
      S.signed = true;
      save();
      setTimeout(() => { msg.hidden = true; leaveDeal(); }, 1800);
    } finally {
      busy = false;
    }
  });

  // Після підпису PDF одразу скачується файлом.
  // Тип octet-stream — щоб Safari на iPhone саме скачував файл, а не відкривав перегляд.
  function savePdf(blob, name) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([blob], { type: "application/octet-stream" }));
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }

  // Малює угоду на аркуші A4 (150 dpi) і загортає JPEG у мінімальний PDF.
  function dealPdf() {
    const W = 1240, H = 1754, M = 110;
    const cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    const g = cv.getContext("2d");
    g.fillStyle = "#fffaf6"; g.fillRect(0, 0, W, H);
    const band = g.createLinearGradient(0, 0, W, 0);
    band.addColorStop(0, "#7b5cff"); band.addColorStop(.55, "#ff2d6f"); band.addColorStop(1, "#ff8a3d");
    g.fillStyle = band; g.fillRect(0, 0, W, 18); g.fillRect(0, H - 18, W, 18);

    const disp = '"Unbounded", system-ui, sans-serif', body = '"Manrope", system-ui, sans-serif';
    function wrap(text, x, y, maxW, lh) {
      const words = text.split(" ");
      let line = "";
      for (const w of words) {
        const test = line ? `${line} ${w}` : w;
        if (g.measureText(test).width > maxW && line) { g.fillText(line, x, y); y += lh; line = w; }
        else line = test;
      }
      if (line) { g.fillText(line, x, y); y += lh; }
      return y;
    }
    g.textBaseline = "alphabetic";
    let y = 150;
    g.fillStyle = "#1b1030";
    g.font = `900 58px ${disp}`;
    g.fillText(t("dealTitle"), M, y, W - 2 * M);
    y += 50;
    g.fillStyle = "#ff2d6f";
    g.font = `700 24px ${disp}`;
    g.fillText(t("dealGame"), M, y, W - 2 * M);
    y += 70;

    g.fillStyle = "#2a1d3a";
    g.font = `400 27px ${body}`;
    y = wrap(t("dealPre")(S.names[0], S.names[1]), M, y, W - 2 * M, 40) + 18;
    t("dealItems")(stopWord()).forEach((item, i) => {
      g.fillStyle = "#ff2d6f";
      g.font = `800 27px ${body}`;
      g.fillText(`${i + 1}.`, M, y);
      g.fillStyle = "#2a1d3a";
      g.font = `400 27px ${body}`;
      y = wrap(item, M + 46, y, W - 2 * M - 46, 39) + 14;
    });

    // Підписи
    const colW = (W - 2 * M - 60) / 2;
    const sy = Math.min(Math.max(y + 60, H - 470), H - 400);
    pads.forEach((p, i) => {
      const x = M + i * (colW + 60);
      const bh = Math.min(200, colW / p.aspect);
      const bw = bh * p.aspect;
      drawStrokes(g, p.strokes, x, sy, bw, bh, "#1b1030", 4);
      g.strokeStyle = "#c9b8c9"; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x, sy + bh + 16); g.lineTo(x + colW, sy + bh + 16); g.stroke();
      g.fillStyle = "#1b1030";
      g.font = `800 28px ${body}`;
      g.fillText(S.names[i], x, sy + bh + 58);
      g.fillStyle = "#7d6a80";
      g.font = `400 22px ${body}`;
      g.fillText(`${t("signBy")} · ${t(S.sex?.[i] === "f" ? "female" : "male")}`, x, sy + bh + 92);
    });
    const when = new Date().toLocaleString(lang === "ru" ? "ru-RU" : "uk-UA", { dateStyle: "long", timeStyle: "short" });
    g.fillStyle = "#7d6a80";
    g.font = `400 22px ${body}`;
    g.fillText(`${t("signedAt")}: ${when}`, M, H - 70);
    g.textAlign = "right";
    g.fillText("18+ ♥", W - M, H - 70);

    const jpg = Uint8Array.from(atob(cv.toDataURL("image/jpeg", 0.9).split(",")[1]), (c) => c.charCodeAt(0));
    return pdfFromJpeg(jpg, W, H);
  }

  function pdfFromJpeg(jpeg, w, h) {
    const enc = new TextEncoder();
    const parts = [];
    const offsets = [];
    let len = 0;
    const push = (x) => { const b = typeof x === "string" ? enc.encode(x) : x; parts.push(b); len += b.length; };
    const obj = (n, body) => { offsets[n] = len; push(`${n} 0 obj\n${body}\nendobj\n`); };
    const pw = 595.28, ph = 841.89;
    push("%PDF-1.4\n");
    obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
    obj(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
    obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
    offsets[4] = len;
    push(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`);
    push(jpeg);
    push("\nendstream\nendobj\n");
    const content = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`;
    obj(5, `<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
    const xref = len;
    push(`xref\n0 6\n0000000000 65535 f \n${offsets.slice(1).map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}`);
    push(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    return new Blob(parts, { type: "application/pdf" });
  }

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
  $("#mDeal").addEventListener("click", () => { closeModals(); openDeal("menu"); });
  $("#mSwap").addEventListener("click", () => {
    if ($("#card").classList.contains("flip")) return closeModals();
    S.turn = 1 - S.turn; save(); paint(); closeModals();
  });
  $("#mNew").addEventListener("click", () => { closeModals(); afterUnlock(); $("#resume").hidden = true; });
  $("#mLock").addEventListener("click", lock);

  // ───────── Без збільшення ─────────
  // iPhone ігнорує user-scalable=no, тому щипок двома пальцями блокуємо вручну.
  ["gesturestart", "gesturechange", "gestureend"].forEach((ev) =>
    document.addEventListener(ev, (e) => e.preventDefault(), { passive: false }));
  document.addEventListener("touchmove", (e) => {
    if (e.touches.length > 1 || (e.scale && e.scale !== 1)) e.preventDefault();
  }, { passive: false });
  // Подвійний тап: основне — touch-action: manipulation у style.css. Запасний варіант для
  // Safari, де це не спрацьовує: другий швидкий тап скасовуємо (щоб не було збільшення)
  // і самі віддаємо клік, щоб тап не загубився (напр. «11» на клавіатурі пароля).
  let lastTap = 0, startX = 0, startY = 0;
  document.addEventListener("touchstart", (e) => {
    if (e.touches.length === 1) { startX = e.touches[0].clientX; startY = e.touches[0].clientY; }
  }, { passive: true });
  document.addEventListener("touchend", (e) => {
    if (e.touches.length || e.changedTouches.length !== 1) return;
    const t = e.changedTouches[0];
    if (Math.abs(t.clientX - startX) > 10 || Math.abs(t.clientY - startY) > 10) { lastTap = 0; return; } // це свайп, не тап
    const now = Date.now();
    const quick = now - lastTap < 350;
    lastTap = now;
    if (!quick) return;
    const el = e.target instanceof Element ? e.target : e.target.parentElement;
    if (!el || el.closest("input, textarea, select, .sig-pad")) return;
    e.preventDefault();
    el.click();
  }, { passive: false });

  // ───────── Старт ─────────
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
  applyLang();
  const saved = sessionStorage.getItem(SESSION_PW);
  if (saved) tryUnlock(saved, true);
})();
