/* Hablemos tutor engine. No AI, no API key, no credits.
   It reads data.js (words, verbs, phrases) and patterns.js (grammar lessons), conjugates verbs,
   works out which grammar pattern a phrase uses, and builds the lesson.
   The only network call is an optional free translation lookup (MyMemory). */
(function (root) {
"use strict";

const D = root.HablemosData || (typeof require === "function" ? require("./data.js") : null);
const PMAKE = root.HablemosPatterns || (typeof require === "function" ? require("./patterns.js") : null);
if (!D || !PMAKE) throw new Error("Hablemos: data.js and patterns.js must be loaded before tutor.js");

/* ---------- helpers ---------- */
const S = s => String(s || "").toLowerCase().replace(/ñ/g, "\u0001").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\u0001/g, "ñ");
const P = s => S(s).replace(/ñ/g, "n").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const PE = ["I", "you", "he / she", "we", "you all", "they"];
const PL = ["yo", "tú", "él / ella / usted", "nosotros", "vosotros", "ellos / ellas / ustedes"];

/* ---------- lexicon ---------- */
const LEX = new Map(), LEXS = new Map(), MW = new Map();
function addLex(pos, es, en, g, note, co) {
  const e = { es, pos, en, g: g || "" };
  if (note) e.note = note;
  if (co) e.co = true;
  const k = S(es);
  const have = LEX.get(es);
  if (have) {
    if (note && !have.note) have.note = note;
    if (co) have.co = true;
    if (have.pos === pos) return;
  } else LEX.set(es, e);
  if (!LEXS.has(k)) LEXS.set(k, []);
  if (!LEXS.get(k).some(x => x.pos === pos && x.es === es)) LEXS.get(k).push(e);
  if (es.indexOf(" ") > 0) MW.set(k, LEX.get(es));
}
D.words.forEach(([pos, str]) => str.split(";").forEach(p => {
  p = p.trim(); if (!p) return;
  const eq = p.indexOf("="); if (eq < 1) return;
  const rest = p.slice(eq + 1).split("|");
  addLex(pos, p.slice(0, eq).trim(), rest[0].trim(), (rest[1] || "").trim(), "", pos === "slang");
}));
D.colombia.forEach(([pos, es, en, g, note]) => addLex(pos, es, en, g, note, true));
[["hay", "there is / there are"], ["había", "there was / there were"], ["habrá", "there will be"], ["hubo", "there was / there were (once)"]].forEach(([e, t]) => addLex("verb-form", e, t));

/* ---------- verbs ---------- */
const IRR = D.irregular;
const VIDX = new Map(), VIDXS = new Map(), VINF = new Map(), VCONJ = new Map();

function parseEn(spec) {
  const f = spec.split("|"); const b = f[0];
  const head = b.indexOf(" ") > 0 ? b.slice(0, b.indexOf(" ")) : b, tail = b.indexOf(" ") > 0 ? b.slice(b.indexOf(" ")) : "";
  const reg3 = h => /(s|sh|ch|x|z|o)$/.test(h) ? h + "es" : /[^aeiou]y$/.test(h) ? h.slice(0, -1) + "ies" : h + "s";
  const regP = h => /e$/.test(h) ? h + "d" : /[^aeiou]y$/.test(h) ? h.slice(0, -1) + "ied" : h + "ed";
  const regG = h => /[^e]e$/.test(h) ? h.slice(0, -1) + "ing" : h + "ing";
  const past = f[1] || regP(head) + tail;
  return { base: b, past, ger: f[2] || regG(head) + tail, pp: f[3] || past, s3: f[4] || reg3(head) + tail, fut: f[5] || "will " + b, imp: f[6] || "used to " + b };
}

function build(inf, enSpec, sc, like) {
  sc = sc || "";
  let irr = IRR[inf] || {};
  if (like && IRR[like]) {
    const pre = inf.slice(0, inf.length - like.length); irr = {};
    Object.keys(IRR[like]).forEach(k => { const v = IRR[like][k]; irr[k] = k === "f" ? pre + v : v.split(" ").map(x => x === "_" ? x : pre + x).join(" "); });
  }
  const type = S(inf).slice(-2), stem = inf.slice(0, -2);
  const sp = x => x ? x.split(" ").map(y => y === "_" ? null : y) : null;
  const chg = st => { if (!sc) return st; const [a, b] = sc.split(">"); const i = st.lastIndexOf(a); return i < 0 ? st : st.slice(0, i) + b + st.slice(i + 1); };
  const st2 = st => { if (!sc) return st; const a = sc.split(">")[0]; const i = st.lastIndexOf(a); return i < 0 ? st : st.slice(0, i) + (a === "e" ? "i" : "u") + st.slice(i + 1); };
  const E = { ar: ["o", "as", "a", "amos", "áis", "an"], er: ["o", "es", "e", "emos", "éis", "en"], ir: ["o", "es", "e", "imos", "ís", "en"] }[type];
  if (!E) return;
  const tenses = {};
  // present
  const pres = E.map((e, i) => ((i < 3 || i === 5) ? chg(stem) : stem) + e);
  if (type !== "ar") {
    if (/[^g]g$/.test(stem) || /^g$/.test(stem)) pres[0] = chg(stem).slice(0, -1) + "jo";
    else if (/gu$/.test(stem)) pres[0] = chg(stem).slice(0, -1) + "o";
    else if (/[^aeiou]c$/.test(stem)) pres[0] = chg(stem).slice(0, -1) + "zo";
  }
  // preterite
  const pret = type === "ar" ? ["é", "aste", "ó", "amos", "asteis", "aron"].map(e => stem + e) : ["í", "iste", "ió", "imos", "isteis", "ieron"].map(e => stem + e);
  if (type === "ar") { if (/c$/.test(stem)) pret[0] = stem.slice(0, -1) + "qué"; else if (/g$/.test(stem)) pret[0] = stem + "ué"; else if (/z$/.test(stem)) pret[0] = stem.slice(0, -1) + "cé"; }
  if (type === "ir" && sc) { pret[2] = st2(stem) + "ió"; pret[5] = st2(stem) + "ieron"; }
  if (type !== "ar" && /[aeiou]$/.test(stem) && !irr.t) { pret[2] = stem + "yó"; pret[5] = stem + "yeron"; pret[1] = stem + "íste"; pret[3] = stem + "ímos"; pret[0] = stem + "í"; pret[4] = stem + "ísteis"; }
  // imperfect
  const imp = type === "ar" ? ["aba", "abas", "aba", "ábamos", "abais", "aban"].map(e => stem + e) : ["ía", "ías", "ía", "íamos", "íais", "ían"].map(e => stem + e);
  [["p", pres], ["t", pret], ["i", imp]].forEach(([k, arr]) => { const o = sp(irr[k]); if (o) o.forEach((x, i) => { if (x) arr[i] = x; }); });
  // future & conditional
  const fb = irr.f || inf.replace("ír", "ir");
  const fut = ["é", "ás", "á", "emos", "éis", "án"].map(e => fb + e);
  const cond = ["ía", "ías", "ía", "íamos", "íais", "ían"].map(e => fb + e);
  // gerund & participle
  const ger = irr.g || (type === "ar" ? stem + "ando" : (type === "ir" && sc ? st2(stem) : stem) + "iendo");
  const pp = irr.pp || (type === "ar" ? stem + "ado" : (/[aeiou]$/.test(stem) ? stem + "ído" : stem + "ido"));
  // subjunctive
  let subj;
  if (irr.s) subj = irr.s.split(" ");
  else {
    const yo = /o$/.test(pres[0]) ? pres[0].slice(0, -1) : stem;
    const SE = type === "ar" ? ["e", "es", "e", "emos", "éis", "en"] : ["a", "as", "a", "amos", "áis", "an"];
    subj = SE.map((e, i) => {
      let st = yo;
      if ((i === 3 || i === 4) && sc && !/gu$/.test(stem)) st = type === "ir" ? st2(stem) : stem;
      if (type === "ar") { if (/c$/.test(st)) st = st.slice(0, -1) + "qu"; else if (/g$/.test(st)) st += "u"; else if (/z$/.test(st)) st = st.slice(0, -1) + "c"; }
      return st + e;
    });
  }
  // commands
  const mTu = irr.m || pres[2];
  const vosP = irr.v || (type === "ar" ? stem + "ás" : type === "er" ? stem + "és" : stem + "ís");
  const vosC = type === "ar" ? stem + "á" : type === "er" ? stem + "é" : stem + "í";
  tenses.present = pres; tenses.preterite = pret; tenses.imperfect = imp; tenses.future = fut; tenses.conditional = cond; tenses.subjunctive = subj;
  const conj = { present: pres.slice(), preterite: pret, imperfect: imp, future: fut, conditional: cond, subjunctive: subj, gerund: ger, participle: pp, command: mTu, vos: vosP };
  if (vosP === pres[1]) conj.vos = null;
  VCONJ.set(inf, conj);

  const en = parseEn(enSpec);
  VINF.set(inf, { inf, en });
  const reg = (form, tense, person, extra) => {
    const rec = Object.assign({ inf, tense, person, form }, extra || {});
    [[VIDX, form], [VIDXS, S(form)]].forEach(([m, k]) => {
      if (!m.has(k)) m.set(k, []);
      if (!m.get(k).some(r => r.inf === inf && r.tense === tense && r.person === person && !r.vos === !rec.vos && !r.cmd === !rec.cmd)) m.get(k).push(rec);
    });
  };
  pres.forEach((f, i) => reg(f, "present", i)); pret.forEach((f, i) => reg(f, "preterite", i));
  imp.forEach((f, i) => reg(f, "imperfect", i)); fut.forEach((f, i) => reg(f, "future", i));
  cond.forEach((f, i) => reg(f, "conditional", i));
  reg(ger, "gerund", null); reg(pp, "participle", null); reg(inf, "infinitive", null);
  subj.forEach((f, i) => reg(f, "subjunctive", i));
  reg(mTu, "imperative", 1, { cmd: true });
  if (vosP !== pres[1]) reg(vosP, "present", 1, { vos: true });
  reg(vosC, "imperative", 1, { cmd: true, vos: true });
}
D.verbs.forEach(v => {
  let inf = v[0];
  if (/se$/.test(inf)) inf = inf.slice(0, -2);
  if (!VINF.has(inf)) build(inf, v[1], v[2], v[3]);
});

const TENSE = {
  present: "present tense", preterite: "past tense (preterite)", imperfect: "past tense (imperfect)", future: "future tense",
  conditional: "conditional (would)", subjunctive: "subjunctive (wishes, hopes, requests)", imperative: "command",
  gerund: "-ing form (gerund)", participle: "past participle", infinitive: "basic form (infinitive)"
};

function glossVerb(v) {
  const e = VINF.get(v.inf).en, p = v.person == null ? 0 : v.person;
  const be = (v.inf === "ser" || v.inf === "estar");
  const bePres = ["am", "are", "is", "are", "are", "are"];
  const sub = PE[p];
  switch (v.tense) {
    case "present":
      if (v.vos) return "you (vos) " + (be ? "are" : e.base);
      if (v.inf === "gustar") return p === 5 ? "are pleasing to" : p === 2 ? "is pleasing to" : sub + " " + e.base;
      if (v.inf === "haber") return sub + " " + (p === 2 ? "has" : "have");
      return sub + " " + (be ? bePres[p] : p === 2 ? e.s3 : e.base);
    case "preterite": return sub + " " + (be ? (p === 0 || p === 2 ? "was" : "were") : e.past);
    case "imperfect": return sub + " " + (be ? (p === 0 || p === 2 ? "was" : "were") : e.imp);
    case "future": return sub + " " + e.fut;
    case "conditional": return sub + " would " + e.base;
    case "subjunctive": return v.person === 3 ? "(that) we " + e.base + " / let's " + e.base : "(that) " + sub + " " + (be ? "be" : e.base);
    case "imperative": return (be ? "be" : e.base) + "!" + (v.neg ? " (don't)" : "") + (v.vos ? " (vos)" : v.person === 2 ? " (formal)" : v.person === 5 ? " (you all)" : "");
    case "gerund": return e.ger;
    case "participle": return e.pp;
    default: return "to " + e.base;
  }
}

/* ---------- custom words the learner teaches ---------- */
const custom = {};
function addWord(es, en) { const k = String(es || "").toLowerCase().trim(); if (k && en) custom[k] = String(en).trim(); }
function loadCustom(obj) { Object.keys(obj || {}).forEach(k => addWord(k, obj[k])); }

/* ---------- tokenize + tag ---------- */
const REFL = new Set(["me", "te", "se", "nos"]);
const CLI = ["nos", "los", "las", "les", "me", "te", "se", "lo", "la", "le"];
const CLI_EN = { me: "me", te: "you", se: "himself / herself / them", lo: "it / him", la: "it / her", le: "him / her", nos: "us", los: "them", las: "them", les: "them" };
const DET = new Set(["article", "possessive", "demonstrative"]);
const QSET = new Set(["como", "que", "donde", "cuando", "quien", "cual", "cuanto", "cuanta", "cuantos", "cuantas", "adonde", "quienes", "cuales"]);
const OBJ = new Set(["me", "te", "se", "lo", "la", "le", "nos", "los", "las", "les"]);
function words(text) { return String(text || "").replace(/[¿?¡!.,;:"“”()\[\]…]/g, " ").split(/\s+/).filter(Boolean); }

const lexFind = (k, poses) => (LEXS.get(k) || []).find(l => !poses || poses.includes(l.pos));
function stripClitics(s) {
  const out = [];
  for (const c1 of CLI) {
    if (s.length > c1.length + 1 && s.endsWith(c1)) {
      const r1 = s.slice(0, -c1.length);
      out.push([r1, [c1]]);
      for (const c2 of CLI) if (r1.length > c2.length + 1 && r1.endsWith(c2)) out.push([r1.slice(0, -c2.length), [c2, c1]]);
    }
  }
  return out;
}
function altStems(w) {
  const c = new Set([w]);
  if (/qu$/.test(w)) c.add(w.slice(0, -2) + "c");
  if (/gu$/.test(w)) c.add(w.slice(0, -2) + "g");
  if (/c$/.test(w)) c.add(w.slice(0, -1) + "z");
  return [...c];
}
function findBase(stem, endings) {
  for (const st of altStems(stem)) for (const e of endings) { const l = lexFind(st + e, ["noun", "adjective", "adverb"]); if (l) return l; }
  return null;
}

function tag(ws, isQ) {
  const T = [];
  const pastCtx = ws.some(w => /^(ayer|anoche|anteayer|antier|pasado|pasada|antes)$/.test(S(w)));
  for (let i = 0; i < ws.length;) {
    let hit = null, len = 1;
    for (const n of [3, 2]) { if (i + n <= ws.length) { const k = S(ws.slice(i, i + n).join(" ")); if (MW.has(k)) { hit = MW.get(k); len = n; break; } } }
    if (hit) { T.push({ raw: ws.slice(i, i + len).join(" "), low: hit.es.toLowerCase(), canon: hit.es, kind: "lex", pos: hit.pos, en: hit.en, g: hit.g, s: S(hit.es), note: hit.note, co: hit.co }); i += len; continue; }
    const raw = ws[i], low = raw.toLowerCase(), s = S(raw);
    const exL = LEX.get(low), exV = VIDX.get(low);
    let lexC = exL ? [exL] : (exV ? [] : (LEXS.get(s) || [])), vC = exV ? exV : (exL || lexC.length ? [] : (VIDXS.get(s) || []));
    const prev = T[T.length - 1], next = ws[i + 1] ? S(ws[i + 1]) : "";
    const t = { raw, low, s, kind: "unknown", pos: "unknown", en: "?", canon: raw };
    const pickLex = l => { t.kind = "lex"; t.pos = l.pos; t.en = l.en; t.g = l.g; t.canon = l.es; if (l.note) t.note = l.note; if (l.co) t.co = true; };
    const pickVerb = v => { t.kind = "verb"; t.pos = "verb"; t.v = v; t.canon = v.form; t.en = glossVerb(v); if (v.vos) t.co = true; };
    // does a sentence-leading verb read as a command?
    const lookBack = () => { let j = T.length - 1; while (j >= 0 && T[j].pos === "pronoun" && OBJ.has(T[j].low)) j--; return j; };
    const RANK = { present: 0, preterite: 1, imperfect: 2, future: 3, conditional: 4, infinitive: 5, gerund: 6, participle: 7, subjunctive: 8, imperative: 9 };
    const chooseVerb = list0 => {
      const list = list0.slice().sort((a, b) => RANK[a.tense] - RANK[b.tense]);
      let v = list[0];
      if (pastCtx) { const pr = list.find(x => x.tense === "preterite"); if (pr && list[0].tense === "present") v = pr; }
      if (list.length > 1 && (next === "a" || next === "al")) { const goes = list.find(x => x.inf === "ir"); if (goes) v = goes; }
      if (list.length > 1 && prev && /^(a|de|que|para|sin|al|antes de|después de|por)$/.test(prev.low || prev.s || "")) { const inf = list.find(x => x.tense === "infinitive"); if (inf) v = inf; }
      const j = lookBack(), first = j < 0, afterNo = j >= 0 && T[j].s === "no" && j <= 1;
      const pick = (f) => list.find(f);
      if (afterNo) { const sj = pick(x => x.tense === "subjunctive" && (x.person === 1 || x.person === 2 || x.person === 5)); if (sj && !pick(x => x.tense === "present" && x.person === sj.person)) v = Object.assign({}, sj, { tense: "imperative", cmd: true, neg: true }); }
      else if (T.length === 0 && !isQ) {
        const c = pick(x => x.tense === "imperative" && !x.vos);
        const sj = pick(x => x.tense === "subjunctive" && (x.person === 2 || x.person === 5) && !pick(y => y.tense === "present" && y.person === x.person && y.inf === x.inf));
        if (c && !pick(x => x.tense === "present" && x.person === 0)) v = c;
        else if (sj) v = Object.assign({}, sj, { tense: "imperative", cmd: true });
        else { const vc = pick(x => x.tense === "imperative" && x.vos); if (vc) v = vc; }
      }
      return v;
    };
    // unaccented question words at the start
    if (i === 0 && QSET.has(s)) {
      const nextIsVerb = next && (VIDX.has(ws[i + 1].toLowerCase()) || VIDXS.has(next));
      const always = ["donde", "quien", "cual", "cuanto", "cuanta", "cuantos", "cuantas", "adonde", "quienes", "cuales"].includes(s);
      if (always || nextIsVerb) { const q = lexFind(s, ["question word"]); if (q) { pickLex(q); T.push(t); i++; continue; } }
    }
    if ((s === "estas" || s === "esta") && !exV && (!next || !(LEXS.get(next) || []).some(l => l.pos === "noun" || l.pos === "adjective"))) {
      const vv = (VIDXS.get(s) || []).find(x => x.inf === "estar"); if (vv) { pickVerb(vv); T.push(t); i++; continue; }
    }
    // la / los / las: article unless a verb follows
    if (exL && exL.pos === "pronoun" && /^(la|los|las)$/.test(low)) {
      const nk = ws[i + 1] ? S(ws[i + 1]) : "";
      const nv = nk && (VIDX.has(ws[i + 1].toLowerCase()) || VIDXS.has(nk)) && !(LEXS.get(nk) || []).some(l => l.pos === "noun" || l.pos === "adjective");
      if (!nv) { const art = lexFind(s, ["article"]); if (art) lexC = [art]; }
    }
    // noun reading after an article ("la mañana", "por la tarde")
    if (exL && prev && DET.has(prev.pos) && exL.pos !== "noun" && exL.pos !== "adjective") { const alt = lexFind(s, ["noun"]); if (alt) { lexC = [alt]; vC = []; } }
    // attached pronouns: ayudarme, dime, espérame, dámelo
    if (!lexC.length && !vC.length) {
      for (const [stem, cl] of stripClitics(s)) {
        const rec = (VIDXS.get(stem) || []).find(x => x.tense === "infinitive" || x.tense === "gerund" || (x.tense === "imperative" && !x.vos)) || (VIDXS.get(stem) || []).find(x => x.tense === "subjunctive" && (x.person === 2 || x.person === 3 || x.person === 5)) && Object.assign({}, (VIDXS.get(stem) || []).find(x => x.tense === "subjunctive" && (x.person === 2 || x.person === 3 || x.person === 5)), { tense: "imperative", cmd: true });
        if (rec) {
          pickVerb(rec); t.canon = raw; t.clitic = cl.join("+"); t.en = glossVerb(rec) + " + " + cl.map(c => CLI_EN[c]).join(" + "); T.push(t); break;
        }
      }
      if (t.kind === "verb") { i++; continue; }
    }
    // plurals, feminine forms, diminutives, -mente, -ísimo
    if (!lexC.length && !vC.length) {
      let alt = null, kind = "";
      if (/s$/.test(s)) {
        const sing = [s.slice(0, -1), /es$/.test(s) ? s.slice(0, -2) : null].filter(Boolean);
        for (const k of sing) { alt = lexFind(k, ["noun", "adjective"]); if (alt) { kind = "plural"; break; } }
        if (!alt) for (const k of sing) { const m = k.replace(/a$/, "o"); if (m !== k) { alt = lexFind(m, ["adjective", "noun"]); if (alt) { kind = "fempl"; break; } } }
      }
      if (!alt && /a$/.test(s)) { alt = lexFind(s.replace(/a$/, "o"), ["adjective", "noun"]); if (alt) kind = "fem"; }
      if (!alt && /(ora)$/.test(s)) { alt = lexFind(s.replace(/ora$/, "or"), ["adjective", "noun"]); if (alt) kind = "fem"; }
      if (alt) {
        t.kind = "lex"; t.pos = alt.pos; t.g = kind === "fem" || kind === "fempl" ? "f" : alt.g; t.canon = raw;
        t.en = alt.pos === "noun" && /pl/.test(kind) ? alt.en.split(" / ").map(x => x + "s").join(" / ") : alt.en;
        if (kind === "plural" || kind === "fempl") t.plural = true;
        if (alt.co) t.co = true; if (alt.note) t.note = alt.note; T.push(t); i++; continue;
      }
      let m;
      if ((m = s.match(/^(.+?)(c?it[oa]s?|ic[oa]s?|illo|illa)$/))) {
        const stem = m[1], base = findBase(stem, ["o", "a", "", "e"]) || (m[2][0] === "c" ? findBase(stem, ["o", "a", "", "e"]) : null);
        const alt2 = base || (/^(ahor|ahora)/.test(stem) ? lexFind("ahora") : null);
        if (alt2) { t.kind = "lex"; t.pos = alt2.pos; t.g = alt2.g; t.canon = raw; t.en = "little " + alt2.en + " (affectionate)"; t.dim = true; t.note = "Diminutives (-ito, -ita) add warmth, not just size. Colombians use them constantly: «ahorita», «cafecito», «un momentico»."; t.co = true; T.push(t); i++; continue; }
      }
      if ((m = s.match(/^(.+?)mente$/))) {
        const base = findBase(m[1], ["o", "a", "", "e"]);
        if (base) { t.kind = "lex"; t.pos = "adverb"; t.canon = raw; t.en = base.en + " + -ly"; T.push(t); i++; continue; }
      }
      if ((m = s.match(/^(.+?)isim[oa]s?$/))) {
        const base = findBase(m[1], ["o", "a", "", "e"]);
        if (base) { t.kind = "lex"; t.pos = base.pos; t.canon = raw; t.en = "very " + base.en; t.note = "-ísimo means very, very: «buenísimo» is extremely good."; T.push(t); i++; continue; }
      }
    }
    if (lexC.length && vC.length) {
      const nounish = lexC.find(l => l.pos === "noun" || l.pos === "adjective");
      if (nounish) { (prev && (DET.has(prev.pos) || prev.pos === "preposition" || prev.pos === "adjective")) ? pickLex(nounish) : pickVerb(chooseVerb(vC)); }
      else if (low === "como") { (i === 0 || (prev && (prev.low === "yo" || prev.low === "no"))) ? pickVerb(chooseVerb(vC)) : pickLex(lexC[0]); }
      else pickLex(lexC[0]);
    } else if (lexC.length) {
      const nounish = lexC.find(l => l.pos === "noun" || l.pos === "adjective");
      pickLex(lexC.length > 1 && prev && prev.pos === "article" && nounish ? nounish : lexC[0]);
    } else if (vC.length) {
      pickVerb(chooseVerb(vC));
    } else if (/^\d+$/.test(raw)) { t.kind = "lex"; t.pos = "number"; t.en = raw; }
    else if (custom[low] || custom[s]) { t.kind = "custom"; t.pos = "word you taught me"; t.en = custom[low] || custom[s]; }
    T.push(t); i++;
  }
  // names: capitalised words in the middle, or right after "me llamo"
  T.forEach((t, i) => { if (t.kind === "unknown" && ((i > 0 && /^[A-ZÁÉÍÓÚÑ]/.test(t.raw)) || (i > 1 && T[i - 1].v && T[i - 1].v.inf === "llamar" && REFL.has(T[i - 2].low || "")))) { t.kind = "lex"; t.pos = "name"; t.en = t.raw + " (a name)"; } });
  // pronoun + verb readings: gustar-type verbs, "me toca"
  T.forEach((t, i) => {
    const n = T[i + 1];
    if (t.kind === "lex" && t.pos === "pronoun" && n && n.v && /^(gustar|encantar|importar|doler|faltar|parecer|molestar|interesar|fascinar|provocar|antojar)$/.test(n.v.inf)) t.en = { me: "to me", te: "to you", le: "to him / her", nos: "to us", les: "to them" }[t.low] || t.en;
    if (t.kind === "lex" && t.pos === "pronoun" && n && n.v && n.v.inf === "tocar" && n.v.person === 2 && T[i + 2] && T[i + 2].v && T[i + 2].v.tense === "infinitive") {
      t.en = { me: "I", te: "you", le: "he / she", nos: "we", les: "they" }[t.low] || t.en; n.en = "have to (it falls to)"; n.note = "In Colombia «me toca + verb» is a very common, easygoing way to say I have to.";
      n.co = true;
    }
    if (t.kind === "verb" && t.v.tense === "infinitive" && !t.clitic && i > 0 && T[i - 1].pos === "pronoun" && /^(me|te|se|nos)$/.test(T[i - 1].low) && false) t.en = t.en;
  });
  T.isQ = !!isQ;
  return T;
}

/* ---------- lessons ---------- */
const FEEL = new Set(["hambre", "sed", "frio", "calor", "sueno", "sueño", "miedo", "prisa", "razon", "suerte", "ganas", "verguenza", "pena"]);
const H = {
  anyV: (T, f) => T.some((t, i) => t.v && f(t.v, i)),
  isInf: (T, i) => !!(T[i] && T[i].v && T[i].v.tense === "infinitive"),
  has: (T, f) => T.some((t, i) => f(t, i)),
  FEEL, REFL
};
const PATS = PMAKE(H);
const rep = r => (r || []).map(x => Array.isArray(x) ? { es: x[0], en: x[1], why: x[2] || "" } : { es: x.split("|")[0], en: x.split("|")[1] || "", why: x.split("|")[2] || "" });

/* ---------- phrasebook ---------- */
const PBM = new Map();
D.phrasebook.forEach(e => e[0].split("|").forEach(k => { k = P(k); if (k && !PBM.has(k)) PBM.set(k, e); }));
const GEN_TIPS = [
  "Every phrase you understand is one more brick. You're building something real.",
  "Don't aim for perfect. Aim for understood, then keep talking.",
  "Say it out loud three times today. Your mouth needs practice as much as your brain does.",
  "Mistakes are how native speakers know you're brave enough to try.",
  "Patterns beat memorising: learn the shape once and you can build hundreds of sentences.",
  "Understanding even half of a sentence is real progress. Keep going.",
  "Colombians are famously patient and warm with learners. Try the phrase, they'll help."
];
function hashStr(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }

/* ---------- analyze (sync) ---------- */
function analyzeSync(text) {
  text = String(text || "").trim();
  const ws = words(text);
  const isQ0 = /\?/.test(text);
  const T = tag(ws, isQ0);
  const key = P(text);
  const pb = PBM.get(key);
  const qStart = T[0] && T[0].pos === "question word";
  const isQ = isQ0 || qStart;
  T.isQ = isQ;
  const bd = T.map(t => {
    const base = { co: !!t.co, note: t.note || "" };
    if (t.kind === "verb") {
      const x = t.v, tn = TENSE[x.tense];
      if (t.clitic) return Object.assign(base, { es: t.canon, role: tn + " of " + x.inf + " with «" + t.clitic.replace("+", "» + «") + "» attached", en: t.en });
      let role = x.person == null ? tn + " of " + x.inf : tn + ", " + PL[x.person] + " form of " + x.inf;
      if (x.vos) role += " (vos)";
      if (x.cmd && x.tense === "imperative" && x.person === 1) role = "command, " + (x.vos ? "vos" : "tú") + " form of " + x.inf;
      if (x.cmd && x.tense === "imperative" && (x.person === 2 || x.person === 5) && !x.neg) role = "command, " + (x.person === 2 ? "usted" : "ustedes") + " form of " + x.inf;
      if (x.cmd && x.neg) role = "negative command of " + x.inf;
      return Object.assign(base, { es: t.canon, role, en: t.en });
    }
    if (t.kind === "custom") return Object.assign(base, { es: t.raw, role: "a word you taught me", en: t.en });
    if (t.kind === "unknown") return Object.assign(base, { es: t.raw, role: "not in my dictionary yet", en: "?", unknown: true });
    let role = t.pos;
    if (t.pos === "noun") role = "noun" + (t.g === "f" ? " (feminine)" : t.g === "m" ? " (masculine)" : "") + (t.plural ? ", plural" : "");
    if (t.pos === "adjective") role = "adjective (describes a noun)" + (t.plural ? ", plural" : "");
    if (t.pos === "slang") role = "Colombian slang";
    if (t.pos === "verb-form") role = "set verb form";
    if (t.pos === "greeting") role = "everyday expression";
    return Object.assign(base, { es: t.canon, role, en: t.en });
  });
  const unknown = T.filter(t => t.kind === "unknown").length;
  let es = T.map(t => t.canon).join(" ");
  es = cap(es); if (isQ) es = "¿" + es + "?";
  // pattern
  let matched = PATS.filter(p => p.test(T));
  { const ci = matched.findIndex(m => m.id === "cmd"); if (ci > 0) matched = [matched[ci]].concat(matched.filter((m, k) => k !== ci)); }
  let p = matched[0];
  let examples = p.examples, replies = p.replies, name = p.name;
  if (PATS.dynamic && p.dynamic) { const d = PATS.dynamic(p, T); if (d) { name = d.name || name; if (d.examples) examples = d.examples; if (d.replies) replies = d.replies; } }
  if (!replies) replies = [["Entiendo.", "I understand.", ""], ["¿Puedes repetir?", "Can you repeat that?", ""]];
  if (!examples) examples = [];
  const also = matched.slice(1).filter(m => m.id !== "fallback" && m.id !== "interjection").slice(0, 2).map(m => m.name);
  // vocab
  const vocab = []; const seen = new Set();
  T.forEach(t => {
    let item = null;
    if (t.kind === "verb" && t.v.inf !== "ser" && t.v.inf !== "estar" && t.v.inf !== "haber") item = { es: t.v.inf, en: "to " + VINF.get(t.v.inf).en.base };
    else if (t.kind === "lex" && (t.pos === "noun" || t.pos === "adjective" || t.pos === "adverb" || t.pos === "slang") && t.s !== "no" && t.s !== "muy") item = { es: (t.g === "f" ? "la " : t.g === "m" ? "el " : "") + t.canon, en: t.en };
    else if (t.kind === "custom") item = { es: t.raw, en: t.en };
    if (item && !seen.has(item.es)) { seen.add(item.es); vocab.push(item); }
  });
  // register & region notes
  const notes = [];
  const hasUsted = T.some(t => t.s === "usted" || t.s === "ustedes");
  const hasVos = T.some(t => t.s === "vos" || (t.v && t.v.vos));
  const hasTu = T.some(t => (t.s === "tu" && t.pos === "pronoun") || (t.v && t.v.person === 1 && t.v.tense === "present" && !t.v.vos));
  const hasSum = T.some(t => t.s === "sumerce");
  let register = hasUsted ? "Formal («usted»): polite, for strangers or elders" : hasVos ? "Informal («vos»): friends and family in parts of Colombia" : hasTu ? "Informal («tú»): friends, family, partner" : "Neutral: works in most situations";
  if (hasUsted) notes.push({ title: "usted in Colombia", text: "Colombians use «usted» far more than most Spanish speakers, even with friends, family and partners. It often signals warmth and respect, not distance." });
  if (hasVos) notes.push({ title: "vos", text: "«Vos» replaces «tú» in much of Colombia (Medellín, Cali, the coffee region) and in Argentina. «Vos tenés» = «tú tienes». You'll understand it; you don't have to use it." });
  if (hasSum) notes.push({ title: "sumercé", text: "«Sumercé» is a warm, respectful «you» from the Boyacá and Bogotá highlands. It can be said to anyone, even a child." });
  T.forEach(t => { if (t.note && notes.length < 4 && !notes.some(n => n.text === t.note)) notes.push({ title: t.canon, text: t.note }); });
  const region = (T.some(t => t.co) || (pb && /Colombia/i.test(pb[2] + pb[3]))) ? "Colombian Spanish" : null;
  // conjugation table for the main verb
  let main = T.find(t => t.kind === "verb" && !["ser", "estar", "haber", "ir"].includes(t.v.inf) && t.v.tense !== "infinitive") || T.find(t => t.kind === "verb" && !["ser", "estar", "haber"].includes(t.v.inf)) || T.find(t => t.kind === "verb");
  let conj = null;
  if (main && VCONJ.has(main.v.inf)) {
    const c = VCONJ.get(main.v.inf), used = ["present", "preterite", "imperfect", "future", "conditional", "subjunctive"].includes(main.v.tense) ? main.v.tense : (main.v.tense === "imperative" ? "present" : "present");
    conj = { inf: main.v.inf, en: VINF.get(main.v.inf).en.base, used, tenses: { present: c.present, preterite: c.preterite, imperfect: c.imperfect, future: c.future, conditional: c.conditional, subjunctive: c.subjunctive }, gerund: c.gerund, participle: c.participle, command: c.command, vos: c.vos, labels: PL, who: main.v.person };
  }
  const short = t => ["preposition", "conjunction", "article", "pronoun", "possessive", "demonstrative", "adverb"].includes(t.pos) && t.kind === "lex" ? String(t.en).split(" / ")[0] : t.en;
  const literal = T.map(short).filter(x => x && x !== "?").join(" ") || "";
  const lessonOk = p.id !== "fallback";
  const lesson = { id: p.id, name, formula: p.formula, idea: p.idea, steps: p.steps || [], watch: p.watch || "", drill: p.drill || null, when: p.when, tip: p.tip, examples: examples.map(x => ({ es: x[0], en: x[1] })) };
  const base = {
    es: pb ? pb[1] : es, en: pb ? pb[2] : "", enSource: pb ? "phrasebook" : "pending", literal, register, region,
    breakdown: bd, pattern: pb && !lessonOk ? "Everyday phrase" : name, formula: lessonOk ? p.formula : "", explain: pb ? pb[3] : p.idea, note: pb ? pb[3] : "",
    lesson, examples: lesson.examples, vocab: vocab.slice(0, 8), when: pb ? "A very common phrase you'll hear all the time." : p.when,
    replies: rep(pb ? pb[4] : replies), tip: (!pb && p.tip && hashStr(text) % 2 === 0) ? p.tip : GEN_TIPS[hashStr(text) % GEN_TIPS.length],
    also, notes, conj, unsure: unknown > 0, unknownCount: unknown, phrase: !!pb
  };
  if (pb && !lessonOk) { base.lesson = null; base.examples = []; base.formula = ""; }
  return base;
}

/* ---------- translation (free, optional) ---------- */
async function translateOnline(text) {
  if (typeof fetch !== "function") return null;
  const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null; const timer = setTimeout(() => ctrl && ctrl.abort(), 7000);
  try {
    const r = await fetch("https://api.mymemory.translated.net/get?langpair=es|en&q=" + encodeURIComponent(text.slice(0, 450)), ctrl ? { signal: ctrl.signal } : {});
    if (!r.ok) return null; const j = await r.json();
    const t = j && j.responseData && j.responseData.translatedText;
    if (!t || /MYMEMORY WARNING|INVALID|QUERY LENGTH|PLEASE SELECT/i.test(t) || (j.responseStatus && Number(j.responseStatus) !== 200)) return null;
    return t.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n)).replace(/&quot;/g, "\"").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").trim();
  } catch (e) { return null; } finally { clearTimeout(timer); }
}
async function analyze(text, opts) {
  const a = analyzeSync(text);
  if (a.enSource === "pending") {
    const t = !(opts && opts.offline) ? await translateOnline(a.es.replace(/[¿¡]/g, "")) : null;
    if (t) { a.en = t; a.enSource = "online"; } else { a.en = a.literal; a.enSource = "wordbyword"; }
  }
  return a;
}
function stats() { return { words: LEX.size, verbs: VINF.size, forms: VIDX.size, phrases: new Set([...PBM.values()]).size, lessons: PATS.length - 1 }; }

const lessons = () => PATS.filter(p => p.id !== "fallback" && p.id !== "interjection" && p.id !== "qword").map(p => ({ id: p.id, name: p.name, formula: p.formula, idea: p.idea, steps: p.steps || [], watch: p.watch || "", drill: p.drill || null, when: p.when, tip: p.tip, examples: (p.examples || []).map(x => ({ es: x[0], en: x[1] })), replies: rep(p.replies) }));
const phrasebook = () => D.phrasebook.map(e => ({ es: e[1], en: e[2], note: e[3], co: /Colombia|parce|chévere|tinto/i.test(e[1] + " " + e[2] + " " + e[3]), replies: rep(e[4]) }));
const vocab = () => {
  const out = [];
  LEX.forEach(e => { if (!["noun", "adjective", "adverb", "greeting", "slang"].includes(e.pos) || e.es.split(" ").length > 3) return; out.push({ es: e.es, en: e.en, pos: e.pos, g: e.g || "", co: !!e.co }); });
  VINF.forEach(v => out.push({ es: v.inf, en: "to " + v.en.base, pos: "verb", g: "", co: false }));
  return out;
};
const Tutor = { vocab, analyze, analyzeSync, addWord, loadCustom, custom, norm: P, stats, lessons, phrasebook, conjugation: inf => VCONJ.get(inf) || null };
root.Tutor = Tutor;
if (typeof module !== "undefined" && module.exports) module.exports = Tutor;
})(typeof window !== "undefined" ? window : globalThis);
