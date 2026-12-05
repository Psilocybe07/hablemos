/* Hablemos games: Say it to pass, Sudoku en español, Parejas, Arma la frase, ¿Qué dijo?
   Also XP, levels, a daily goal and a streak. Needs index.html (window.Hablemos) and tutor.js. */
(function () {
"use strict";
const HB = window.Hablemos;
if (!HB || !window.Tutor) return;
const { h, norm, speak, toast, getLang } = HB;
const $ = s => document.querySelector(s);
const arr = x => Array.isArray(x) ? x : [];
const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const first = s => String(s || "").split(" / ")[0].replace(/\s*\(.*?\)\s*/g, " ").trim();

/* ---------- styles ---------- */
document.head.append(h("style", null, `
.xpbar{display:flex;align-items:center;gap:10px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:8px 12px;margin:8px 0 0;box-shadow:var(--shadow)}
.xpbar .lv{font:700 14px Fraunces,serif;white-space:nowrap}
.xpbar .bar{flex:1;height:10px;background:var(--soft);border-radius:99px;overflow:hidden}
.xpbar .bar i{display:block;height:100%;background:linear-gradient(90deg,var(--sun),var(--accent));border-radius:99px;transition:width .5s}
.xpbar .st{font-size:13px;font-weight:600;white-space:nowrap}
.xpsub{font-size:12px;color:var(--mute);margin:4px 2px 0}
.g-set{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 14px;align-items:center}
.g-set .lbl{font-size:12px;color:var(--mute);width:100%}
.g-chip{border:1px solid var(--line);background:var(--card);border-radius:999px;padding:6px 14px;font-weight:600;font-size:14px;color:var(--mute);min-height:40px}
.g-chip[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.g-grid{display:grid;gap:10px}
.g-card{display:flex;gap:14px;align-items:center;text-align:left;width:100%;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px 16px;box-shadow:var(--shadow)}
.g-card .ic{font-size:34px;width:48px;text-align:center}
.g-card b{font:700 18px Fraunces,serif;display:block}
.g-card span{color:var(--mute);font-size:14px;display:block;line-height:1.35}
.g-card small{color:var(--accent);font-weight:600;font-size:12px}
.g-top{display:flex;align-items:center;gap:10px;margin-bottom:12px}
.g-top h2{font-size:22px;flex:1}
.g-hud{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px;font-size:13px;font-weight:600}
.g-hud span{background:var(--soft);border-radius:99px;padding:3px 10px}
.g-msg{min-height:44px;text-align:center;font-size:15px;margin:10px 0;padding:8px 10px;border-radius:12px}
.g-msg.ok{background:var(--goodbg);color:var(--good)}.g-msg.no{background:var(--warnbg);color:var(--warn)}.g-msg.info{background:var(--soft)}
.g-row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:8px 0}
.g-big{min-height:52px;padding:10px 22px;border-radius:14px;border:1px solid var(--line);background:var(--card);font-weight:700}
.g-big.pri{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}
.g-big.live{animation:pulse 1.3s infinite}
.g-in{border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--bg);font:500 18px Fraunces,serif;min-width:0;flex:1;max-width:320px}
/* word drop */
.wd-field{position:relative;height:340px;border-radius:20px;overflow:hidden;background:linear-gradient(#cfe6ff,#fdf3d6);border:1px solid var(--line)}
@media (prefers-color-scheme:dark){.wd-field{background:linear-gradient(#17263d,#2c2417)}}
.wd-ground{position:absolute;left:0;right:0;bottom:0;height:30px;background:#7b5a3a;border-top:4px solid #5c4128}
.wd-hole{position:absolute;bottom:0;left:50%;height:34px;transform:translateX(-50%);background:#1a1208;z-index:2;border-radius:0 0 18px 18px;box-shadow:inset 0 8px 12px #000a}
.wd-hole::after{content:"🌀";position:absolute;left:50%;bottom:0;transform:translateX(-50%);font-size:18px;opacity:.7}
.wd-lid{position:absolute;bottom:30px;left:50%;height:8px;background:var(--accent);z-index:3;border-radius:4px;transform:translateX(-50%);transition:transform .35s,opacity .35s}
.wd-lid.open{transform:translateX(-50%) scaleX(0);opacity:0}
.wd-word{position:absolute;left:50%;z-index:4;background:#fff;color:#2a211c;border:3px solid var(--accent);border-radius:16px;padding:8px 18px;text-align:center;white-space:nowrap;box-shadow:0 6px 14px rgba(0,0,0,.2);will-change:transform}
.wd-word b{display:block;font:700 28px/1.15 Fraunces,serif}
.wd-word small{font-size:13px;color:#7a6c62}
.wd-word.shake{animation:shk .45s}
@keyframes shk{20%{rotate:-6deg}40%{rotate:6deg}60%{rotate:-4deg}80%{rotate:3deg}}
.g-burst{position:absolute;left:50%;bottom:40px;pointer-events:none;z-index:9}
.g-burst span{position:absolute;font-size:22px;animation:bur 1.1s ease-out forwards;animation-delay:var(--d)}
@keyframes bur{0%{transform:translate(0,0) scale(.4);opacity:1}100%{transform:translate(var(--x),var(--y)) scale(1.2) rotate(40deg);opacity:0}}
/* sudoku */
.sd{display:grid;gap:0;margin:0 auto;width:min(100%,440px);aspect-ratio:1;border:3px solid var(--ink);border-radius:10px;overflow:hidden;background:var(--card)}
.sd button{border:0;border-right:1px solid var(--line);border-bottom:1px solid var(--line);background:var(--card);padding:0;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:0;line-height:1.05;font-family:Fraunces,serif;position:relative}
.sd button.br{border-right:3px solid var(--ink)}.sd button.bb{border-bottom:3px solid var(--ink)}
.sd button.giv{background:var(--soft);font-weight:700}
.sd button.sel{background:#ffe9a8;color:#2a211c}
.sd button.same{background:#fff3c4;color:#2a211c}
.sd button.bad{color:#d12;background:#ffe3e0}
.sd button.chk{background:#ffd9a8;color:#7a3b00}
.sd .cd{font-weight:700}.sd .cw{font-style:normal;color:var(--mute);font-size:.5em}
.sd[data-m=words] .cd{display:none}.sd[data-m=words] .cw{font-size:1em;color:inherit}
.sd[data-m=digits] .cw{display:none}
.sd.n4{font-size:30px}.sd.n6{font-size:22px}.sd.n9{font-size:19px}
.sd.n9[data-m=words]{font-size:12px}.sd.n6[data-m=words]{font-size:13px}.sd.n4[data-m=words]{font-size:17px}
.pad{display:grid;gap:6px;margin:12px auto;width:min(100%,440px)}
.pad button{border:1px solid var(--line);background:var(--card);border-radius:12px;padding:6px 2px;min-height:54px;font:700 18px Fraunces,serif;display:flex;flex-direction:column;align-items:center;justify-content:center}
.pad button small{font:500 11px Inter,sans-serif;color:var(--mute)}
/* match */
.mt{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.mt button{min-height:84px;border-radius:14px;border:2px solid var(--line);background:var(--card);font:600 16px Fraunces,serif;padding:6px;transition:transform .2s}
.mt button.down{background:var(--accent);color:var(--accent-ink);font-size:30px;border-color:var(--accent)}
.mt button.done{background:var(--goodbg);color:var(--good);border-color:var(--good)}
.mt button.es{border-color:var(--info)}
/* builder */
.bld-a,.bld-b{display:flex;flex-wrap:wrap;gap:8px;min-height:58px;padding:10px;border-radius:14px}
.bld-a{background:var(--soft);border:2px dashed var(--line);margin:10px 0}
.bld-b{justify-content:center}
.tile{border:1px solid var(--line);background:var(--card);border-radius:10px;padding:8px 14px;font:600 19px Fraunces,serif;min-height:44px;box-shadow:0 2px 0 var(--line)}
.shake{animation:shk .45s}
.opt{display:block;width:100%;text-align:left;border:2px solid var(--line);background:var(--card);border-radius:14px;padding:14px;margin-bottom:8px;font-weight:600;min-height:52px}
.opt.good{border-color:var(--good);background:var(--goodbg)}.opt.bad{border-color:var(--warn);background:var(--warnbg)}
.g-sum{text-align:center;padding:10px 4px}
.g-sum .big{font:700 40px Fraunces,serif}
.g-sum ul{list-style:none;padding:0;margin:10px 0;text-align:left}
.g-sum li{display:flex;justify-content:space-between;gap:8px;align-items:center;padding:6px 0;border-top:1px solid var(--line)}
.nowtry{display:flex;gap:8px;flex-wrap:wrap}
`));

/* ---------- progress: XP, level, streak, daily goal ---------- */
const GS = "hablemos.game", GOAL = 60;
const LEVELS = ["Turista", "Viajero", "Curioso", "Parcero", "Conversador", "Hablador", "Nativo honorario"];
let G;
try { G = JSON.parse(localStorage.getItem(GS) || "null"); } catch (e) { G = null; }
G = Object.assign({ xp: 0, streak: 0, last: "", days: {}, stats: {}, best: {}, set: { tier: "starter", co: true, mine: false } }, G || {});
G.set = Object.assign({ tier: "starter", co: true, mine: false }, G.set);
const save = () => { try { localStorage.setItem(GS, JSON.stringify(G)); } catch (e) {} };
const dkey = d => d.toLocaleDateString("en-CA");
const today = () => dkey(new Date());
const yday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dkey(d); };
const lvl = xp => 1 + Math.floor(Math.sqrt(xp / 40));
function streakNow() { return (G.last === today() || G.last === yday()) ? G.streak : 0; }
function award(xp, why) {
  if (!xp) return;
  const t = today(), before = lvl(G.xp);
  if (G.last !== t) { G.streak = G.last === yday() ? G.streak + 1 : 1; G.last = t; }
  const was = G.days[t] || 0;
  G.xp += xp; G.days[t] = was + xp; save(); bar();
  if (lvl(G.xp) > before) toast("⬆ Level " + lvl(G.xp) + ": " + LEVELS[Math.min(LEVELS.length - 1, lvl(G.xp) - 1)] + "!");
  else if (was < GOAL && G.days[t] >= GOAL) toast("🎉 Daily goal reached! Come back tomorrow to keep your streak.");
  else if (why) toast("+" + xp + " XP · " + why);
}
function bar() {
  const el = $("#xpbar"); if (!el) return;
  const l = lvl(G.xp), lo = 40 * (l - 1) ** 2, hi = 40 * l ** 2, pct = Math.round(100 * (G.xp - lo) / (hi - lo));
  const d = G.days[today()] || 0;
  el.replaceChildren(
    h("div", { class: "xpbar", "aria-label": "Your progress" }, h("div", { class: "lv" }, "Lv " + l + " · " + LEVELS[Math.min(LEVELS.length - 1, l - 1)]), h("div", { class: "bar" }, h("i", { style: "width:" + pct + "%" })), h("div", { class: "st" }, "🔥 " + streakNow())),
    h("div", { class: "xpsub" }, d >= GOAL ? "✅ Daily goal done (" + d + " XP today)" : "Today: " + d + " / " + GOAL + " XP · " + (hi - G.xp) + " XP to level " + (l + 1)));
}
HB.award = award;

/* ---------- helpers ---------- */
function burst(host, emoji) {
  const box = h("div", { class: "g-burst" });
  for (let i = 0; i < 16; i++) box.append(h("span", { style: "--x:" + (rnd(220) - 110) + "px;--y:" + (-50 - rnd(140)) + "px;--d:" + rnd(250) + "ms" }, emoji[rnd(emoji.length)]));
  host.append(box); setTimeout(() => box.remove(), 1500);
}
function lev(a, b) { const m = []; for (let i = 0; i <= a.length; i++) { m[i] = [i]; } for (let j = 1; j <= b.length; j++) m[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return m[a.length][b.length]; }
function heard(alts, targets) {
  const T = targets.map(norm).filter(Boolean);
  for (const a of alts) {
    const n = norm(a); if (!n) continue;
    for (const t of T) {
      if ((" " + n + " ").includes(" " + t + " ")) return true;
      if (!t.includes(" ") && t.length >= 6 && n.split(" ").some(w => lev(w, t) <= 1)) return true;
      if (t.includes(" ")) { const tw = t.split(" "), nw = n.split(" "); if (tw.filter(w => nw.includes(w)).length / tw.length >= 0.8) return true; }
    }
  }
  return false;
}
let muteUntil = 0;
function say(text, rate) { muteUntil = Date.now() + text.length * 110 + 900; speak(text, rate || 1); }
function makeMic(cb) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return null;
  let rec = null, want = false, fails = 0;
  const m = { on: false, denied: false,
    start() { want = true; if (!rec) go(); },
    stop() { want = false; try { rec && rec.stop(); } catch (e) {} rec = null; m.on = false; cb.state && cb.state(false); } };
  function go() {
    try {
      rec = new SR(); rec.lang = getLang(); rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 3;
      rec.onstart = () => { m.on = true; cb.state && cb.state(true); };
      rec.onresult = ev => { fails = 0; for (let i = ev.resultIndex; i < ev.results.length; i++) { const r = ev.results[i], alts = []; for (let k = 0; k < r.length; k++) alts.push(r[k].transcript); if (Date.now() > muteUntil) cb.result(alts, r.isFinal); } };
      rec.onerror = ev => { if (ev.error === "not-allowed" || ev.error === "service-not-allowed") { m.denied = true; want = false; cb.denied && cb.denied(); } };
      rec.onend = () => { rec = null; m.on = false; cb.state && cb.state(false); if (want && !m.denied && fails++ < 40) setTimeout(() => { if (want && !rec) go(); }, 250); };
      rec.start();
    } catch (e) { rec = null; want = false; m.denied = true; cb.denied && cb.denied(); }
  }
  return m;
}

/* ---------- word pool ---------- */
let ALLV = null;
const vocab = () => ALLV || (ALLV = Tutor.vocab());
const disp = w => (w.pos === "noun" && w.g ? (w.g === "f" ? "la " : "el ") : "") + w.es;
function fromVocab(list) {
  const seen = new Set(), out = [];
  arr(list).forEach(v => {
    const es = String(v.es).replace(/^(el|la) /, ""); if (seen.has(es)) return; seen.add(es);
    out.push({ es, en: v.en, pos: /^to /.test(v.en) ? "verb" : /^(el|la) /.test(v.es) ? "noun" : "adjective", g: /^la /.test(v.es) ? "f" : /^el /.test(v.es) ? "m" : "", co: false });
  });
  return out;
}
function mine() { const all = []; HB.phrasesList().forEach(p => all.push(...arr(p.vocab))); return fromVocab(all); }
function pool() {
  const s = G.set;
  let list = vocab().filter(w => ["noun", "adjective", "adverb", "greeting", "slang", "verb"].includes(w.pos));
  const wc = w => w.es.split(" ").length;
  list = list.filter(w => s.tier === "starter" ? wc(w) === 1 && w.es.length <= 6 : s.tier === "everyday" ? wc(w) === 1 && w.es.length <= 10 : wc(w) <= 3);
  if (s.tier === "challenge") Tutor.phrasebook().forEach(p => { const es = p.es.replace(/[¿?¡!.]/g, "").trim(); if (es.split(" ").length <= 3) list.push({ es, en: p.en, pos: "phrase", g: "", co: p.co }); });
  if (s.co) { const c = list.filter(w => w.co); if (c.length >= 10) list = c; }
  if (s.mine) { const m = mine(); if (m.length >= 4) list = m; }
  return list;
}
const wt = w => { const s = G.stats[w.es] || { r: 0, w: 0 }; return Math.max(0.3, 1 + 2 * s.w - 0.3 * s.r); };
function pickN(list, n) {
  const out = [], c = list.slice();
  while (out.length < n && c.length) { const tot = c.reduce((a, w) => a + wt(w), 0); let x = Math.random() * tot, i = 0; for (; i < c.length - 1; i++) { x -= wt(c[i]); if (x <= 0) break; } out.push(c.splice(i, 1)[0]); }
  return out;
}
function rec(w, ok) { const s = G.stats[w.es] || (G.stats[w.es] = { r: 0, w: 0 }); ok ? s.r++ : s.w++; save(); }

/* ---------- menu & framework ---------- */
const root = $("#v-play");
let cur = null, mic = null;
function stopAll() { try { cur && cur.stop && cur.stop(); } catch (e) {} cur = null; if (mic) { mic.stop(); mic = null; } try { speechSynthesis.cancel(); } catch (e) {} }
const GAMES = [
  { id: "drop", ic: "🎯", name: "Say it to pass", desc: "A word falls toward its hole. Say it right and it drops through. Say it wrong and it bounces!", run: gameDrop },
  { id: "sudoku", ic: "🔢", name: "Sudoku en español", desc: "Fill the grid with Spanish number words. You can even say the number to place it.", run: gameSudoku },
  { id: "match", ic: "🃏", name: "Parejas", desc: "Flip cards and match each Spanish word to its English meaning.", run: gameMatch },
  { id: "builder", ic: "🧩", name: "Arma la frase", desc: "Put the words in order to build a real sentence. Learn how Spanish is put together.", run: gameBuilder },
  { id: "listen", ic: "👂", name: "¿Qué dijo?", desc: "Listen to a Spanish word, then pick what it means. Trains your ear.", run: gameListen }
];
function menu() {
  stopAll();
  const seg = (key, opts) => opts.map(([v, t]) => h("button", { class: "g-chip", "aria-pressed": String(G.set[key] === v), onclick: () => { G.set[key] = v; save(); menu(); } }, t));
  const tog = (key, t) => h("button", { class: "g-chip", "aria-pressed": String(!!G.set[key]), onclick: () => { G.set[key] = !G.set[key]; save(); menu(); } }, t);
  root.replaceChildren(
    h("div", { class: "g-set" }, h("div", { class: "lbl" }, "Word level"), seg("tier", [["starter", "Starter"], ["everyday", "Everyday"], ["challenge", "Challenge"]]), h("div", { class: "lbl" }, "Word list"), tog("co", "🇨🇴 Colombian words"), tog("mine", "📚 From my phrases")),
    h("div", { class: "g-grid" }, GAMES.map(g => h("button", { class: "g-card", onclick: () => open(g) }, h("div", { class: "ic" }, g.ic), h("div", null, h("b", null, g.name), h("span", null, g.desc), G.best[g.id] ? h("small", null, "Best: " + G.best[g.id]) : null)))),
    h("div", { class: "xpsub", style: "margin-top:14px;text-align:center" }, "Words you miss come back more often, so the game helps where you need it."));
}
function open(g, opts) {
  stopAll();
  const stage = h("div", null);
  root.replaceChildren(h("div", { class: "g-top" }, h("button", { class: "btn", onclick: menu }, "← Games"), h("h2", null, g.ic + " " + g.name)), stage);
  cur = g.run(stage, opts || {}) || null;
}
function best(id, text, better) { if (!G.best[id] || better) { G.best[id] = text; save(); } }
const needWords = (stage, n) => { if (n) return false; stage.append(h("div", { class: "empty" }, "Not enough words for this setting yet. Try another word list.")); return true; };
function summary(stage, o) {
  stage.replaceChildren(h("div", { class: "g-sum" }, h("div", { class: "big" }, o.big), h("div", null, o.line),
    arr(o.miss).length ? h("div", null, h("div", { class: "xpsub", style: "margin-top:12px" }, "Worth another look:"), h("ul", null, o.miss.map(w => h("li", null, h("span", null, h("b", null, disp(w)), " · " + first(w.en)), h("button", { class: "spk say", onclick: () => say(disp(w), 0.8) }, "🔊"))))) : null,
    h("div", { class: "g-row" }, h("button", { class: "g-big pri", onclick: o.again }, "Play again"), h("button", { class: "g-big", onclick: menu }, "All games"))));
}

/* ---------- 1. Say it to pass ---------- */
function gameDrop(stage, opts) {
  const base = opts.vocab ? fromVocab(opts.vocab) : pool();
  const words = pickN(base, opts.vocab ? Math.min(8, base.length) : 8);
  if (needWords(stage, words.length >= 3)) return;
  let idx = 0, correct = 0, xp = 0, tries = 0, miss = [], state = "idle", y = 0, vy = 0, solved = false, skipped = false, raf = 0, last = 0, restAt = 0, alive = true, H = 340, wordH = 70, wordW = 120, speed = 38;
  const wordEl = h("div", { class: "wd-word" }), lid = h("div", { class: "wd-lid" }), hole = h("div", { class: "wd-hole" });
  const field = h("div", { class: "wd-field" }, h("div", { class: "wd-ground" }), hole, lid, wordEl);
  const hud = h("div", { class: "g-hud" }), msg = h("div", { class: "g-msg info", "aria-live": "polite" }), micBtn = h("button", { class: "g-big pri", onclick: toggleMic }, "🎙 Say it");
  const inp = h("input", { class: "g-in", placeholder: "…or type it here", "aria-label": "Type the word", autocomplete: "off", autocapitalize: "off" });
  inp.addEventListener("keydown", e => { if (e.key === "Enter" && inp.value.trim()) { judge([inp.value], true); inp.value = ""; } });
  const tools = h("div", { class: "g-row" }, h("button", { class: "g-big", onclick: () => say(disp(words[idx]), 1) }, "🔊 Hear it"), h("button", { class: "g-big", onclick: () => say(disp(words[idx]), 0.65) }, "🐢 Slow"), h("button", { class: "g-big", onclick: skip }, "Skip ⏭"));
  stage.append(hud, field, msg, h("div", { class: "g-row" }, micBtn), h("div", { class: "g-row" }, inp), tools);
  mic = makeMic({ result: (a, f) => judge(a, f), state: on => { micBtn.classList.toggle("live", on); micBtn.textContent = on ? "⏹ Listening…" : "🎙 Say it"; }, denied: () => { msg.className = "g-msg info"; msg.textContent = "The microphone is off, so type the word instead."; micBtn.classList.add("hidden"); } });
  if (!mic) micBtn.classList.add("hidden");
  function toggleMic() { if (!mic) return; mic.on ? mic.stop() : mic.start(); }
  function setHud() { hud.replaceChildren(h("span", null, "Word " + Math.min(idx + 1, words.length) + " / " + words.length), h("span", null, "✅ " + correct), h("span", null, "+" + xp + " XP")); }
  function place() { wordEl.style.top = y + "px"; wordEl.style.transform = "translateX(-50%)"; }
  function next() {
    if (idx >= words.length) return finish();
    const w = words[idx]; solved = false; skipped = false; tries = 0;
    wordEl.replaceChildren(h("b", null, disp(w)), h("small", null, first(w.en)));
    wordEl.style.opacity = 1; wordEl.style.transform = "translateX(-50%)"; lid.classList.remove("open");
    requestAnimationFrame(() => {
      wordW = wordEl.offsetWidth; wordH = wordEl.offsetHeight; H = field.clientHeight; restAt = H - 30 - wordH + 2;
      const hw = wordW + 30; hole.style.width = hw + "px"; lid.style.width = hw + "px";
      y = -wordH; vy = 0; speed = 36 + idx * 4; state = "scroll"; place(); last = 0; setHud();
      msg.className = "g-msg info"; msg.textContent = "Say " + (w.pos === "verb" ? "the verb" : "the word") + " out loud to let it through.";
      clearTimeout(hintT); hintT = setTimeout(() => { if (alive && !solved) { msg.className = "g-msg info"; msg.textContent = "Need a hand? Listen, then copy the sound 👂"; say(disp(w), 0.7); } }, 14000);
    });
  }
  let hintT = 0;
  function loop(t) {
    if (!alive) return; raf = requestAnimationFrame(loop);
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t;
    if (state === "scroll") { y += speed * dt; if (y >= restAt) { y = restAt; state = "rest"; if (solved) openLid(); } place(); }
    else if (state === "bounce") { vy += 1500 * dt; y += vy * dt; if (y < 0) { y = 0; vy = Math.abs(vy) * 0.3; } if (y >= restAt) { y = restAt; if (Math.abs(vy) < 110) { state = "rest"; if (solved) openLid(); } else vy = -vy * 0.38; } place(); }
    else if (state === "drop") { vy += 1300 * dt; y += vy * dt; const s = Math.max(0.15, 1 - Math.max(0, y - restAt) / 90); wordEl.style.transform = "translateX(-50%) scale(" + s + ") rotate(" + (y - restAt) * 0.5 + "deg)"; wordEl.style.top = y + "px"; if (y > H) { state = "idle"; wordEl.style.opacity = 0; idx++; setTimeout(() => alive && next(), 500); } }
  }
  function openLid() { lid.classList.add("open"); state = "drop"; vy = 0; }
  function success() {
    solved = true; clearTimeout(hintT); const w = words[idx];
    const pts = tries === 0 ? 10 : tries === 1 ? 6 : 3; xp += pts; correct++; rec(w, tries === 0);
    msg.className = "g-msg ok"; msg.textContent = "¡Perfecto! " + disp(w) + " = " + first(w.en) + " (+" + pts + ")";
    burst(field, ["⭐", "✨", "🎉", "🇨🇴"]); setHud();
    if (state === "rest") openLid(); else if (state === "bounce") { /* opens when it settles */ }
  }
  function wrong(said) {
    const w = words[idx]; tries++; if (tries === 1) miss.push(w);
    msg.className = "g-msg no"; msg.textContent = (said ? "I heard “" + said + "”. " : "") + (tries >= 2 ? "Listen once more and copy the sound." : "Not quite. Try again!");
    wordEl.classList.remove("shake"); void wordEl.offsetWidth; wordEl.classList.add("shake");
    if (state === "scroll" || state === "rest" || state === "bounce") { state = "bounce"; vy = -Math.min(430, 160 + Math.max(0, y) * 1.1); }
    if (tries >= 2) say(disp(w), 0.7);
  }
  function judge(alts, final) {
    if (!alive || solved || !(state === "scroll" || state === "rest" || state === "bounce")) return;
    const w = words[idx];
    if (heard(alts, [disp(w), w.es])) success(); else if (final) wrong(alts[0]);
  }
  function skip() { if (solved || idx >= words.length || state === "drop" || state === "idle") return; const w = words[idx]; rec(w, false); if (!miss.includes(w)) miss.push(w); solved = true; clearTimeout(hintT); msg.className = "g-msg info"; msg.textContent = disp(w) + " = " + first(w.en) + ". You'll see it again soon."; if (state === "rest") openLid(); }
  function finish() {
    alive = false; stopAll(); xp += correct === words.length ? 10 : 0; award(xp);
    best("drop", correct + "/" + words.length, correct / words.length >= (parseFloat(String(G.best.drop || "0/1").split("/")[0]) / parseFloat(String(G.best.drop || "0/1").split("/")[1] || 1)));
    summary(stage, { big: correct === words.length ? "🏆 " + correct + "/" + words.length : correct + "/" + words.length, line: "+" + xp + " XP. " + (correct === words.length ? "Flawless! ¡Qué bien suena!" : "Nice work. Every try trains your mouth."), miss, again: () => open(GAMES[0], opts) });
  }
  raf = requestAnimationFrame(loop); next(); if (mic) mic.start();
  return { stop() { alive = false; cancelAnimationFrame(raf); clearTimeout(hintT); }, _judge: judge };
}

/* ---------- 2. Sudoku en español ---------- */
const NW = ["", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve"], NE = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
const NUMMAP = { uno: 1, un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9 };
const boxD = n => n === 4 ? [2, 2] : n === 6 ? [2, 3] : [3, 3];
function okAt(g, n, i, v) {
  const [br, bc] = boxD(n), r = Math.floor(i / n), c = i % n;
  for (let k = 0; k < n; k++) { if (k !== c && g[r * n + k] === v) return false; if (k !== r && g[k * n + c] === v) return false; }
  const r0 = r - r % br, c0 = c - c % bc;
  for (let a = 0; a < br; a++) for (let b = 0; b < bc; b++) { const j = (r0 + a) * n + c0 + b; if (j !== i && g[j] === v) return false; }
  return true;
}
function nextCell(g, n) {
  let best = -1, bc = null;
  for (let i = 0; i < n * n; i++) if (!g[i]) { const c = []; for (let v = 1; v <= n; v++) if (okAt(g, n, i, v)) c.push(v); if (!c.length) return { i, c: [] }; if (!bc || c.length < bc.length) { best = i; bc = c; if (c.length === 1) break; } }
  return best < 0 ? null : { i: best, c: bc };
}
function fillGrid(g, n) { const nc = nextCell(g, n); if (!nc) return true; for (const v of shuffle(nc.c)) { g[nc.i] = v; if (fillGrid(g, n)) return true; } g[nc.i] = 0; return false; }
function countSol(g, n, limit) { const nc = nextCell(g, n); if (!nc) return 1; let cnt = 0; for (const v of nc.c) { g[nc.i] = v; cnt += countSol(g, n, limit - cnt); g[nc.i] = 0; if (cnt >= limit) break; } return cnt; }
function genSudoku(n) {
  const sol = Array(n * n).fill(0); fillGrid(sol, n);
  const pz = sol.slice(), target = n === 4 ? 9 : n === 6 ? 20 : 45; let removed = 0;
  for (const i of shuffle([...Array(n * n).keys()])) { if (removed >= target) break; const v = pz[i]; pz[i] = 0; if (countSol(pz.slice(), n, 2) === 1) removed++; else pz[i] = v; }
  return { sol, pz };
}
function gameSudoku(stage) {
  let n = G.sdN || 4, puz, sol, val, giv, sel = -1, mode = n === 9 ? "both" : "words", voice = false, speakOn = true, hints = 0, checked = false, won = false;
  const mkMic = () => makeMic({ result: (a) => { if (!voice) return; for (const t of a) { for (const wd of norm(t).split(" ")) { const v = NUMMAP[wd] || (/^[1-9]$/.test(wd) ? +wd : 0); if (v && v <= n) { put(v, true); return; } } } }, state: () => draw(), denied: () => { voice = false; toast("Microphone is off, so tap the numbers instead."); draw(); } });
  function newGame() { const g = genSudoku(n); puz = g.pz; sol = g.sol; val = puz.slice(); giv = puz.map(v => !!v); sel = -1; hints = 0; checked = false; won = false; build(); }
  const info = h("div", { class: "g-msg info", "aria-live": "polite" });
  const board = h("div", { class: "sd" }), pad = h("div", { class: "pad" }), ctl = h("div", { class: "g-row" }), sizes = h("div", { class: "g-row" });
  stage.append(sizes, board, info, pad, ctl);
  function build() {
    board.className = "sd n" + n; board.style.gridTemplateColumns = "repeat(" + n + ",1fr)"; board.style.gridTemplateRows = "repeat(" + n + ",1fr)";
    const [br, bc] = boxD(n);
    board.replaceChildren(...val.map((_, i) => { const r = Math.floor(i / n), c = i % n; const b = h("button", { class: (((c + 1) % bc === 0 && c < n - 1) ? "br " : "") + (((r + 1) % br === 0 && r < n - 1) ? "bb" : ""), "aria-label": "cell", onclick: () => { sel = i; if (val[i] && speakOn) say(NW[val[i]]); draw(); } }); return b; }));
    pad.style.gridTemplateColumns = "repeat(" + (n + 1) + ",1fr)";
    pad.replaceChildren(...[...Array(n).keys()].map(k => h("button", { onclick: () => put(k + 1) }, NW[k + 1], h("small", null, (k + 1) + " · " + NE[k + 1]))), h("button", { onclick: () => put(0), "aria-label": "Erase" }, "⌫", h("small", null, "borrar")));
    draw();
  }
  function conflict(i) { return val[i] && !okAt(val, n, i, val[i]); }
  function put(v, byVoice) {
    if (won) return; if (sel < 0) { info.className = "g-msg info"; info.textContent = "Tap a square first."; return; }
    if (giv[sel]) { info.className = "g-msg info"; info.textContent = "That one is already given."; return; }
    val[sel] = v; checked = false;
    if (v && speakOn && !byVoice) say(NW[v]);
    if (v) { info.className = "g-msg info"; info.textContent = NW[v] + " = " + NE[v] + " (" + v + ")"; }
    if (byVoice) { const nx = val.findIndex((x, i) => !x && !giv[i] && i > sel); sel = nx >= 0 ? nx : val.findIndex((x, i) => !x && !giv[i]); }
    draw(); if (val.every((x, i) => x === sol[i])) win();
  }
  function win() {
    won = true; const xp = Math.max(10, (n === 4 ? 25 : n === 6 ? 40 : 70) - hints * 5); award(xp); best("sudoku", n + "×" + n + " solved", true);
    info.className = "g-msg ok"; info.textContent = "¡Felicidades! You solved it (+" + xp + " XP).";
    burst(board.parentElement, ["⭐", "🎉", "🔢", "🇨🇴"]); board.parentElement.style.position = "relative"; if (mic) mic.stop(); voice = false; draw();
  }
  function draw() {
    const sv = sel >= 0 ? val[sel] : 0;
    board.dataset.m = mode;
    [...board.children].forEach((b, i) => {
      const v = val[i]; b.replaceChildren(...(v ? [h("b", { class: "cd" }, v), h("em", { class: "cw" }, NW[v])] : []));
      b.classList.toggle("giv", giv[i]); b.classList.toggle("sel", i === sel); b.classList.toggle("same", !!sv && i !== sel && v === sv);
      b.classList.toggle("bad", !!conflict(i)); b.classList.toggle("chk", checked && v && !giv[i] && v !== sol[i] && !conflict(i));
    });
    sizes.replaceChildren(...[[4, "4×4"], [6, "6×6"], [9, "9×9"]].map(([k, t]) => h("button", { class: "g-chip", "aria-pressed": String(n === k), onclick: () => { n = k; G.sdN = k; save(); mode = k === 9 ? "both" : "words"; newGame(); } }, t)));
    ctl.replaceChildren(
      h("button", { class: "g-chip", "aria-pressed": String(mode === "words"), onclick: () => { mode = mode === "words" ? "both" : mode === "both" ? "digits" : "words"; draw(); } }, mode === "words" ? "Words" : mode === "both" ? "Numbers + words" : "Numbers"),
      h("button", { class: "g-chip", "aria-pressed": String(speakOn), onclick: () => { speakOn = !speakOn; draw(); } }, "🔊 Say them"),
      mic !== null || window.SpeechRecognition || window.webkitSpeechRecognition ? h("button", { class: "g-chip", "aria-pressed": String(voice), onclick: () => { voice = !voice; if (voice) { if (!mic) mic = mkMic(); mic.start(); toast("Select a square, then say a number in Spanish."); } else if (mic) mic.stop(); draw(); } }, voice ? "🎙 Listening: say a number" : "🎤 Say it to place") : null,
      h("button", { class: "g-chip", onclick: () => { checked = true; const bad = val.filter((x, i) => x && !giv[i] && x !== sol[i]).length; info.className = "g-msg " + (bad ? "no" : "ok"); info.textContent = bad ? bad + " square" + (bad > 1 ? "s" : "") + " not right yet (shown in orange)." : "All good so far!"; draw(); } }, "✔ Check"),
      h("button", { class: "g-chip", onclick: () => { let i = sel >= 0 && !giv[sel] && val[sel] !== sol[sel] ? sel : val.findIndex((x, k) => x !== sol[k]); if (i < 0) return; val[i] = sol[i]; giv[i] = false; sel = i; hints++; info.className = "g-msg info"; info.textContent = "Hint: " + NW[sol[i]] + " = " + NE[sol[i]]; if (speakOn) say(NW[sol[i]]); draw(); if (val.every((x, k) => x === sol[k])) win(); } }, "💡 Hint"),
      h("button", { class: "g-chip", onclick: newGame }, "🔄 New"));
  }
  info.textContent = "Every row, column and box needs each number once. The numbers are Spanish words: " + NW.slice(1, n + 1).join(", ") + ".";
  newGame();
  return { stop() { voice = false; }, _sol: () => sol, _put: (i, v) => { sel = i; put(v); }, _n: () => n, _giv: () => giv };
}

/* ---------- 3. Parejas ---------- */
function gameMatch(stage, opts) {
  const base = (opts.vocab ? fromVocab(opts.vocab) : pool()).filter(w => first(w.en).length <= 20);
  const seenE = new Set(), ws = pickN(base, 14).filter(w => { const k = first(w.en); if (seenE.has(k)) return false; seenE.add(k); return true; }).slice(0, 6);
  if (needWords(stage, ws.length >= 4)) return;
  let moves = 0, open = [], matched = 0, lock = false;
  const cards = shuffle(ws.flatMap(w => [{ w, side: "es", k: w.es }, { w, side: "en", k: w.es }]));
  const hud = h("div", { class: "g-hud" }), msg = h("div", { class: "g-msg info" }, "Find each Spanish word and its English meaning."), grid = h("div", { class: "mt" });
  const btns = cards.map((c, i) => h("button", { class: "down", "aria-label": "card " + (i + 1), onclick: () => flip(i) }, "?"));
  grid.append(...btns); stage.append(hud, grid, msg); setHud();
  function setHud() { hud.replaceChildren(h("span", null, "Moves " + moves), h("span", null, "Pairs " + matched + "/" + ws.length)); }
  function show(i) { const c = cards[i], b = btns[i]; b.classList.remove("down"); b.classList.toggle("es", c.side === "es"); b.textContent = c.side === "es" ? disp(c.w) : first(c.w.en); if (c.side === "es") say(disp(c.w), 0.9); }
  function hide(i) { const b = btns[i]; b.classList.add("down"); b.classList.remove("es"); b.textContent = "?"; }
  function flip(i) {
    if (lock || open.includes(i) || btns[i].classList.contains("done")) return;
    show(i); open.push(i);
    if (open.length === 2) {
      moves++; const [a, b] = open;
      if (cards[a].k === cards[b].k && cards[a].side !== cards[b].side) {
        [a, b].forEach(x => btns[x].classList.add("done")); matched++; open = []; rec(cards[a].w, true); msg.className = "g-msg ok"; msg.textContent = disp(cards[a].w) + " = " + first(cards[a].w.en) + " ✓"; setHud();
        if (matched === ws.length) { const stars = moves <= ws.length + 3 ? 3 : moves <= ws.length * 2 ? 2 : 1, xp = 10 + stars * 5; award(xp); best("match", "★".repeat(stars) + " in " + moves, true); burst(grid.parentElement, ["⭐", "🎉"]); grid.parentElement.style.position = "relative"; setTimeout(() => summary(stage, { big: "★".repeat(stars), line: "All pairs in " + moves + " moves. +" + xp + " XP", miss: [], again: () => open_(GAMES[2], opts) }), 900); }
      } else { lock = true; rec(cards[a].side === "es" ? cards[a].w : cards[b].w, false); msg.className = "g-msg no"; msg.textContent = "Not a pair. Look again."; setTimeout(() => { hide(a); hide(b); open = []; lock = false; }, 950); setHud(); }
    }
  }
  return { stop() {} };
}
const open_ = (g, o) => open(g, o);

/* ---------- 4. Arma la frase ---------- */
function builderItems(opts) {
  if (opts.phrase) return [opts.phrase];
  const out = [];
  Tutor.lessons().forEach(l => l.examples.forEach(x => { if (!/[«(]/.test(x.es + x.en)) out.push({ es: x.es, en: x.en, name: l.name, idea: l.idea, formula: l.formula, watch: l.watch }); }));
  HB.phrasesList().forEach(p => { if (p.en && p.enSource !== "wordbyword" && !/[«(]/.test(p.es)) out.push({ es: p.es, en: p.en, name: p.pattern, idea: p.lesson && p.lesson.idea, formula: p.formula, watch: p.lesson && p.lesson.watch }); });
  return out;
}
function gameBuilder(stage, opts) {
  const toks = s => s.replace(/[¿?¡!.,;:]/g, " ").split(/\s+/).filter(Boolean);
  let items = shuffle(builderItems(opts).filter(x => { const n = toks(x.es).length; return n >= 3 && n <= 9; }));
  if (!opts.phrase) { const seen = new Set(); items = items.filter(x => !seen.has(norm(x.es)) && seen.add(norm(x.es))).slice(0, 6); }
  if (needWords(stage, items.length)) return;
  let idx = 0, ok = 0, xp = 0, tries = 0, placed = [], bank = [];
  const hud = h("div", { class: "g-hud" }), prompt = h("div", { style: "text-align:center;font-size:18px;margin:6px 0" }), ans = h("div", { class: "bld-a", "aria-label": "Your sentence" }), bnk = h("div", { class: "bld-b" }), msg = h("div", { class: "g-msg info", "aria-live": "polite" }), ctl = h("div", { class: "g-row" });
  stage.append(hud, prompt, ans, bnk, msg, ctl);
  function load() {
    const it = items[idx], t = toks(it.es).map((w, i) => i === 0 ? w.charAt(0).toLowerCase() + w.slice(1) : w);
    tries = 0; placed = []; bank = shuffle(t.map((w, k) => ({ w, k })));
    if (t.length > 1 && bank.every((b, i) => b.k === i)) bank.reverse();
    prompt.replaceChildren(h("div", { style: "color:var(--mute);font-size:13px" }, "Say it in Spanish:"), h("b", null, "“" + it.en + "”"));
    msg.className = "g-msg info"; msg.textContent = "Tap the words in the right order."; hud.replaceChildren(h("span", null, "Sentence " + (idx + 1) + " / " + items.length), h("span", null, "✅ " + ok)); draw();
  }
  function draw() {
    ans.replaceChildren(...placed.map(p => h("button", { class: "tile", onclick: () => { placed = placed.filter(x => x !== p); bank.push(p); draw(); } }, p.w)));
    bnk.replaceChildren(...bank.map(p => h("button", { class: "tile", onclick: () => { bank = bank.filter(x => x !== p); placed.push(p); draw(); } }, p.w)));
    ctl.replaceChildren(h("button", { class: "g-big pri", disabled: bank.length > 0, onclick: check }, "Check"), h("button", { class: "g-big", onclick: () => { bank = bank.concat(placed); placed = []; draw(); } }, "Reset"), h("button", { class: "g-big", onclick: reveal }, "Show me"));
  }
  function check() {
    const it = items[idx], good = norm(placed.map(p => p.w).join(" ")) === norm(toks(it.es).join(" "));
    if (good) { const pts = tries === 0 ? 10 : 5; xp += pts; ok += tries === 0 ? 1 : 0; learned(it, pts); }
    else { tries++; ans.classList.remove("shake"); void ans.offsetWidth; ans.classList.add("shake"); msg.className = "g-msg no"; msg.textContent = tries > 1 && items[idx].formula ? "Not yet. The pattern is: " + items[idx].formula : "Not quite. Tap a word to move it, then check again."; }
  }
  function reveal() { const it = items[idx]; xp += 0; learned(it, 0, true); }
  function learned(it, pts, shown) {
    say(it.es.replace(/[¿¡]/g, ""), 0.9);
    ans.replaceChildren(...toks(it.es).map(w => h("span", { class: "tile" }, w))); bnk.replaceChildren();
    msg.className = "g-msg ok"; msg.replaceChildren(h("b", null, shown ? "Here it is: " : "¡Eso! "), it.es, pts ? " (+" + pts + " XP)" : "");
    if (!shown) burst(stage, ["⭐", "✨"]); stage.style.position = "relative";
    ctl.replaceChildren(...(it.name ? [h("div", { class: "lesson", style: "width:100%;text-align:left;margin-bottom:8px" }, h("div", { class: "xpsub" }, "Why it's built this way"), h("b", null, it.name), it.idea ? h("p", { style: "margin:6px 0 0;font-size:14.5px" }, it.idea) : null)] : []),
      h("button", { class: "g-big pri", onclick: () => { idx++; if (idx >= items.length) fin(); else load(); } }, idx + 1 >= items.length ? "Finish" : "Next →"));
  }
  function fin() { award(xp); best("builder", ok + "/" + items.length + " first try", true); summary(stage, { big: ok + "/" + items.length, line: "Sentences built on the first try. +" + xp + " XP", miss: [], again: () => open(GAMES[3], opts) }); }
  load();
  return { stop() {} };
}

/* ---------- 5. ¿Qué dijo? ---------- */
function gameListen(stage, opts) {
  const base = opts.vocab ? fromVocab(opts.vocab) : pool(), words = pickN(base, 8);
  if (needWords(stage, words.length >= 4)) return;
  let idx = 0, ok = 0, miss = [], locked = false;
  const hud = h("div", { class: "g-hud" }), box = h("div", null), msg = h("div", { class: "g-msg info" });
  stage.append(hud, box, msg);
  function round() {
    const w = words[idx]; locked = false; const key = first(w.en);
    const others = shuffle(vocab().filter(x => x.pos === w.pos && first(x.en) !== key)).slice(0, 3), opts_ = shuffle([w, ...others]);
    hud.replaceChildren(h("span", null, "Word " + (idx + 1) + " / " + words.length), h("span", null, "✅ " + ok));
    msg.className = "g-msg info"; msg.textContent = "Listen, then pick the meaning.";
    box.replaceChildren(h("div", { class: "g-row" }, h("button", { class: "g-big pri", onclick: () => say(disp(w), 1) }, "🔊 Play"), h("button", { class: "g-big", onclick: () => say(disp(w), 0.65) }, "🐢 Slow")),
      ...opts_.map(o => h("button", { class: "opt", onclick: ev => pick(o, ev.currentTarget, w) }, first(o.en))));
    setTimeout(() => say(disp(w), 1), 250);
  }
  function pick(o, el, w) {
    if (locked) return; locked = true;
    if (o === w) { el.classList.add("good"); ok++; rec(w, true); award(0); msg.className = "g-msg ok"; msg.textContent = "¡Sí! " + disp(w) + " = " + first(w.en); burst(stage, ["⭐"]); stage.style.position = "relative"; }
    else { el.classList.add("bad"); rec(w, false); miss.push(w); [...box.querySelectorAll(".opt")].forEach(b => { if (b.textContent === first(w.en)) b.classList.add("good"); }); msg.className = "g-msg no"; msg.textContent = "It was " + disp(w) + " = " + first(w.en) + ". Hear it again 🔊"; say(disp(w), 0.8); }
    setTimeout(() => { idx++; if (idx >= words.length) { const xp = ok * 5 + (ok === words.length ? 10 : 0); award(xp); best("listen", ok + "/" + words.length, true); summary(stage, { big: ok + "/" + words.length, line: "+" + xp + " XP", miss, again: () => open(GAMES[4], opts) }); } else round(); }, 1700);
  }
  round();
  return { stop() {} };
}

/* ---------- public API & wiring ---------- */
HB.play = (id, opts) => { const g = GAMES.find(x => x.id === id); if (!g) return; HB.showView("play"); open(g, opts || {}); };
HB._games = { get cur() { return cur; }, G, GAMES, open: id => open(GAMES.find(x => x.id === id), {}) };
document.querySelectorAll("nav button").forEach(b => b.addEventListener("click", () => { if (b.dataset.v !== "play") stopAll(); else if (!cur) menu(); }));
window.addEventListener("hablemos-view", e => { if (e.detail === "play" && !cur) menu(); });
bar(); menu();
})();
