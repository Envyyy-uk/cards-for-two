// Шифрує cards.js у data.enc.js (AES-GCM 256, ключ з PBKDF2-SHA256).
// Запуск: node build.mjs <пароль>
// cards.js з відкритим текстом НЕ потрапляє в репо (.gitignore) — туди йде тільки шифр.
import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";

const password = process.argv[2];
if (!password) {
  console.error("Usage: node build.mjs <password>");
  process.exit(1);
}

const ITER = 600000;
const src = readFileSync(new URL("./cards.js", import.meta.url), "utf8");
const ctx = { window: {} };
vm.runInNewContext(src, ctx);
const cards = ctx.window.CARDS;
if (!cards?.truth?.length || !cards?.dare?.length) throw new Error("cards.js is empty");
console.log(`truth: ${cards.truth.length}, dare: ${cards.dare.length}`);

const { subtle } = globalThis.crypto;
const enc = new TextEncoder();
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const base = await subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveKey"]);
const key = await subtle.deriveKey(
  { name: "PBKDF2", salt, iterations: ITER, hash: "SHA-256" },
  base,
  { name: "AES-GCM", length: 256 },
  false,
  ["encrypt"]
);
const ct = new Uint8Array(await subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(JSON.stringify(cards))));
const b64 = (u) => Buffer.from(u).toString("base64");

writeFileSync(
  new URL("./data.enc.js", import.meta.url),
  `window.ENC=${JSON.stringify({ v: 1, iter: ITER, salt: b64(salt), iv: b64(iv), ct: b64(ct) })};\n`
);
console.log("data.enc.js written");
