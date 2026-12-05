/* Hablemos tutor engine: no AI, no API key. A built-in Spanish dictionary, verb conjugator and
   grammar-pattern detector. The only network call is an optional free translation lookup (MyMemory). */
(function (root) {
"use strict";

/* ---------- helpers ---------- */
const S = s => String(s || "").toLowerCase().replace(/ñ/g, "\u0001").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\u0001/g, "ñ");
const P = s => S(s).replace(/ñ/g, "n").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;

/* ---------- lexicon ---------- */
const LEX = new Map(), LEXS = new Map(), MW = new Map();
function add(pos, str) {
  str.split(";").forEach(p => {
    p = p.trim(); if (!p) return;
    const eq = p.indexOf("="); const es = p.slice(0, eq).trim(); const rest = p.slice(eq + 1).split("|");
    const e = { es, pos, en: rest[0].trim(), g: (rest[1] || "").trim() };
    if (!LEX.has(es)) LEX.set(es, e);
    const k = S(es);
    if (!LEXS.has(k)) LEXS.set(k, []);
    LEXS.get(k).push(e);
    if (es.indexOf(" ") > 0) MW.set(k, e);
  });
}
add("pronoun", "yo=I;tú=you (informal);usted=you (formal);él=he;ella=she;nosotros=we;nosotras=we;vosotros=you all;ellos=they;ellas=they;ustedes=you all;me=me / myself;te=you / yourself;se=himself / herself / themselves;nos=us / ourselves;lo=it / him;la=it / her;los=them;las=them;le=to him / to her;les=to them;mí=me;ti=you;conmigo=with me;contigo=with you");
add("possessive", "mi=my;mis=my;tu=your;tus=your;su=his / her / their;sus=his / her / their;nuestro=our;nuestra=our;nuestros=our;nuestras=our");
add("demonstrative", "este=this;esta=this;estos=these;estas=these;esto=this;ese=that;esa=that;esos=those;esas=those;eso=that;aquí=here;allí=there;ahí=there;allá=over there;acá=here");
add("article", "el=the|m;la=the|f;los=the|m;las=the|f;un=a / one|m;una=a / one|f;unos=some|m;unas=some|f;del=of the;al=to the");
add("preposition", "a=to / at;de=of / from;en=in / on / at;con=with;sin=without;para=for / in order to;por=for / because of / by;desde=from / since;hasta=until / up to;hacia=toward;sobre=about / on;entre=between;contra=against;durante=during;según=according to;cerca de=near;lejos de=far from;después de=after;antes de=before;delante de=in front of;detrás de=behind;debajo de=under;encima de=on top of");
add("conjunction", "y=and;e=and;o=or;u=or;pero=but;porque=because;que=that / than;si=if;cuando=when;como=like / as;aunque=although;también=also;tampoco=neither / not either;ni=nor;mientras=while;sino=but rather;pues=well / since");
add("question word", "qué=what;quién=who;quiénes=who (plural);dónde=where;adónde=where to;cuándo=when;cómo=how;cuál=which;cuáles=which (plural);cuánto=how much;cuánta=how much;cuántos=how many;cuántas=how many;por qué=why");
add("adverb", "muy=very;más=more;menos=less;mucho=a lot / much;mucha=a lot of;muchos=many;muchas=many;poco=a little;poca=little;pocos=few;bien=well;mal=badly;hoy=today;ayer=yesterday;mañana=tomorrow;ahora=now;después=after / later;antes=before;siempre=always;nunca=never;jamás=never;a veces=sometimes;ya=already / now;todavía=still / yet;aún=still / yet;casi=almost;solo=only / alone;sólo=only;tan=so;tanto=so much;pronto=soon;tarde=late;temprano=early;cerca=near;lejos=far;rápido=fast;despacio=slowly;juntos=together;juntas=together;además=besides;entonces=then;luego=later / then;otra vez=again;demasiado=too much;ahorita=right now;aquí mismo=right here;mejor=better;peor=worse;allí=there;no=no / not;sí=yes;claro=of course;vale=OK;ojalá=hopefully;quizás=maybe;quizá=maybe;tal vez=maybe;de nada=you're welcome;por supuesto=of course;de acuerdo=agreed / OK");
add("greeting", "hola=hello;adiós=goodbye;chao=bye;gracias=thank you;muchas gracias=thank you very much;por favor=please;perdón=sorry / excuse me;disculpa=excuse me;lo siento=I'm sorry;buenos días=good morning;buenas tardes=good afternoon;buenas noches=good evening / good night;bienvenido=welcome;bienvenida=welcome;bueno=well / good;genial=great;salud=cheers;felicidades=congratulations;mucho gusto=nice to meet you;encantado=pleased to meet you;encantada=pleased to meet you;hasta luego=see you later;hasta mañana=see you tomorrow;nos vemos=see you;buen provecho=enjoy your meal");
add("number", "uno=one;una=one;dos=two;tres=three;cuatro=four;cinco=five;seis=six;siete=seven;ocho=eight;nueve=nine;diez=ten;once=eleven;doce=twelve;trece=thirteen;catorce=fourteen;quince=fifteen;veinte=twenty;treinta=thirty;cuarenta=forty;cincuenta=fifty;cien=one hundred;ciento=one hundred;mil=one thousand;primero=first;segundo=second");
add("noun", "casa=house|f;agua=water|f;comida=food|f;cena=dinner|f;desayuno=breakfast|m;almuerzo=lunch|m;café=coffee|m;cerveza=beer|f;vino=wine|m;pan=bread|m;leche=milk|f;trabajo=work / job|m;escuela=school|f;amigo=friend|m;amiga=friend|f;familia=family|f;madre=mother|f;padre=father|m;mamá=mom|f;papá=dad|m;hermano=brother|m;hermana=sister|f;hijo=son|m;hija=daughter|f;novio=boyfriend|m;novia=girlfriend|f;esposo=husband|m;esposa=wife|f;prometido=fiancé|m;prometida=fiancée|f;día=day|m;noche=night|f;mañana=morning|f;tarde=afternoon|f;semana=week|f;mes=month|m;año=year|m;tiempo=time / weather|m;vez=time (occasion)|f;hora=hour / time|f;cosa=thing|f;persona=person|f;gente=people|f;hombre=man|m;mujer=woman|f;niño=boy / child|m;niña=girl|f;nombre=name|m;vida=life|f;mundo=world|m;ciudad=city|f;país=country|m;calle=street|f;coche=car|m;carro=car|m;tren=train|m;avión=airplane|m;playa=beach|f;restaurante=restaurant|m;tienda=store|f;dinero=money|m;precio=price|m;libro=book|m;película=movie|f;música=music|f;canción=song|f;perro=dog|m;gato=cat|m;teléfono=phone|m;fiesta=party|f;viaje=trip|m;problema=problem|m;pregunta=question|f;idea=idea|f;palabra=word|f;español=Spanish|m;inglés=English|m;idioma=language|m;hambre=hunger|f;sed=thirst|f;frío=cold|m;calor=heat|m;sueño=sleepiness / dream|m;miedo=fear|m;prisa=hurry|f;razón=reason / being right|f;suerte=luck|f;ganas=desire / urge|f;vergüenza=embarrassment|f;amor=love|m;corazón=heart|m;ojos=eyes|m;mano=hand|f;cabeza=head|f;baño=bathroom|m;cuenta=bill / check|f;mesa=table|f;cama=bed|f;ropa=clothes|f;zapatos=shoes|m;sol=sun|m;lluvia=rain|f;pollo=chicken|m;arroz=rice|m;carne=meat|f;pescado=fish|m;fruta=fruit|f;ensalada=salad|f;sopa=soup|f;postre=dessert|m;jugo=juice|m;té=tea|m;huevo=egg|m;queso=cheese|m;momento=moment|m;rato=while / moment|m;plan=plan|m;nada=nothing|;algo=something|;todo=everything|;nadie=nobody|;alguien=someone|;lugar=place|m;parque=park|m;clase=class|f;tarea=homework / task|f;jefe=boss|m;médico=doctor|m;hospital=hospital|m;aeropuerto=airport|m;hotel=hotel|m;boda=wedding|f;anillo=ring|m;futuro=future|m;sorpresa=surprise|f;verdad=truth|f;bebida=drink|f;hoja=leaf / sheet|f");
add("adjective", "bueno=good;buena=good;malo=bad;mala=bad;grande=big;pequeño=small;pequeña=small;nuevo=new;nueva=new;viejo=old;vieja=old;bonito=pretty;bonita=pretty;lindo=cute / pretty;linda=cute / pretty;guapo=handsome;guapa=beautiful;feliz=happy;contento=happy;contenta=happy;triste=sad;cansado=tired;cansada=tired;enfermo=sick;enferma=sick;listo=ready / smart;lista=ready / smart;ocupado=busy;ocupada=busy;libre=free;fácil=easy;difícil=hard;importante=important;mismo=same;misma=same;otro=other / another;otra=other / another;cada=each;caliente=hot;frío=cold;fría=cold;rico=delicious / rich;rica=delicious / rich;largo=long;corto=short;alto=tall;bajo=short / low;lleno=full;vacío=empty;cerrado=closed;abierto=open;seguro=sure / safe;segura=sure / safe;preocupado=worried;preocupada=worried;enojado=angry;enojada=angry;nervioso=nervous;nerviosa=nervous;tranquilo=calm;tranquila=calm;divertido=fun;divertida=fun;perfecto=perfect;perfecta=perfect;increíble=incredible;hermoso=beautiful;hermosa=beautiful;español=Spanish;inglés=English;mucho=a lot");
add("noun", "cumpleaños=birthday|m;pizza=pizza|f;hamburguesa=hamburger|f;sándwich=sandwich|m;galleta=cookie|f;chocolate=chocolate|m;helado=ice cream|m;manzana=apple|f;naranja=orange|f;tomate=tomato|m;papa=potato|f;verdura=vegetable|f;ayuda=help|f;tía=aunt|f;tío=uncle|m;abuela=grandmother|f;abuelo=grandfather|m;vacaciones=vacation|f;regalo=gift|m;beso=kiss|m;abrazo=hug|m;sonrisa=smile|f");

/* ---------- verbs ---------- */
const PL = ["yo", "tú", "él / ella / usted", "nosotros", "vosotros", "ellos / ustedes"];
const PE = ["I", "you", "he/she", "we", "you all", "they"];
const IRR = {
  ser: { p: "soy eres es somos sois son", t: "fui fuiste fue fuimos fuisteis fueron", i: "era eras era éramos erais eran", g: "siendo", pp: "sido" },
  estar: { p: "estoy estás está estamos estáis están", t: "estuve estuviste estuvo estuvimos estuvisteis estuvieron" },
  ir: { p: "voy vas va vamos vais van", t: "fui fuiste fue fuimos fuisteis fueron", i: "iba ibas iba íbamos ibais iban", g: "yendo" },
  tener: { p: "tengo tienes tiene tenemos tenéis tienen", t: "tuve tuviste tuvo tuvimos tuvisteis tuvieron", f: "tendr" },
  hacer: { p: "hago haces hace hacemos hacéis hacen", t: "hice hiciste hizo hicimos hicisteis hicieron", f: "har", pp: "hecho" },
  querer: { p: "quiero quieres quiere queremos queréis quieren", t: "quise quisiste quiso quisimos quisisteis quisieron", f: "querr" },
  poder: { p: "puedo puedes puede podemos podéis pueden", t: "pude pudiste pudo pudimos pudisteis pudieron", f: "podr", g: "pudiendo" },
  decir: { p: "digo dices dice decimos decís dicen", t: "dije dijiste dijo dijimos dijisteis dijeron", f: "dir", g: "diciendo", pp: "dicho" },
  ver: { p: "veo ves ve vemos veis ven", t: "vi viste vio vimos visteis vieron", i: "veía veías veía veíamos veíais veían", pp: "visto" },
  dar: { p: "doy das da damos dais dan", t: "di diste dio dimos disteis dieron" },
  saber: { p: "sé sabes sabe sabemos sabéis saben", t: "supe supiste supo supimos supisteis supieron", f: "sabr" },
  conocer: { p: "conozco _ _ _ _ _" },
  venir: { p: "vengo vienes viene venimos venís vienen", t: "vine viniste vino vinimos vinisteis vinieron", f: "vendr", g: "viniendo" },
  poner: { p: "pongo pones pone ponemos ponéis ponen", t: "puse pusiste puso pusimos pusisteis pusieron", f: "pondr", pp: "puesto" },
  salir: { p: "salgo _ _ _ _ _", f: "saldr" },
  traer: { p: "traigo _ _ _ _ _", t: "traje trajiste trajo trajimos trajisteis trajeron", g: "trayendo" },
  oír: { p: "oigo oyes oye oímos oís oyen", t: "oí oíste oyó oímos oísteis oyeron", g: "oyendo" },
  leer: { t: "leí leíste leyó leímos leísteis leyeron", g: "leyendo" },
  creer: { t: "creí creíste creyó creímos creísteis creyeron", g: "creyendo" },
  seguir: { p: "sigo sigues sigue seguimos seguís siguen" },
  caer: { p: "caigo _ _ _ _ _", t: "caí caíste cayó caímos caísteis cayeron", g: "cayendo" },
  deber: {}, valer: { p: "valgo _ _ _ _ _", f: "valdr" },
  costar: {}, parecer: { p: "parezco _ _ _ _ _" }, nacer: { p: "nazco _ _ _ _ _" }, conducir: {},
  morir: { pp: "muerto" }, escribir: { pp: "escrito" }, abrir: { pp: "abierto" }, volver: { pp: "vuelto" }
};
/* [infinitive, english spec "base|past|gerund|participle|3rd-person|future|imperfect", stem change] */
const VERBS = [
  ["ser", "be|was/were|being|been|is|will be|used to be"], ["estar", "be|was/were|being|been|is|will be|was"], ["ir", "go|went|going|gone|goes"],
  ["tener", "have|had|having|had|has"], ["hacer", "do/make|did/made|doing/making|done/made|does/makes"], ["querer", "want", "e>ie"],
  ["poder", "can|could|being able to|been able to|can|will be able to|could", "o>ue"], ["decir", "say/tell|said/told|saying/telling|said/told|says/tells"],
  ["ver", "see|saw|seeing|seen"], ["dar", "give|gave|giving|given"], ["saber", "know|knew|knowing|known"], ["conocer", "know (a person or place)|got to know|knowing|known"],
  ["venir", "come|came|coming|come"], ["poner", "put|put|putting|put"], ["salir", "leave/go out|left/went out|leaving/going out|left/gone out|leaves/goes out"],
  ["traer", "bring|brought|bringing|brought"], ["oír", "hear|heard|hearing|heard"], ["hablar", "speak|spoke|speaking|spoken"], ["comer", "eat|ate|eating|eaten"],
  ["vivir", "live"], ["trabajar", "work"], ["estudiar", "study|studied|studying|studied|studies"], ["aprender", "learn|learned"], ["necesitar", "need"],
  ["gustar", "be pleasing to|was pleasing to|being pleasing to|been pleasing to|is pleasing to"], ["llamar", "call"], ["ayudar", "help"], ["entender", "understand|understood|understanding|understood", "e>ie"],
  ["comprender", "understand|understood|understanding|understood"], ["pensar", "think|thought|thinking|thought", "e>ie"], ["creer", "believe"], ["sentir", "feel|felt|feeling|felt", "e>ie"],
  ["mirar", "look at|looked at|looking at|looked at|looks at"], ["escuchar", "listen to|listened to|listening to|listened to|listens to"], ["comprar", "buy|bought|buying|bought"],
  ["beber", "drink|drank|drinking|drunk"], ["cocinar", "cook"], ["bailar", "dance"], ["cantar", "sing|sang|singing|sung"], ["viajar", "travel|traveled|traveling|traveled"],
  ["caminar", "walk"], ["correr", "run|ran|running|run"], ["dormir", "sleep|slept|sleeping|slept", "o>ue"], ["despertar", "wake up|woke up|waking up|woken up|wakes up", "e>ie"],
  ["levantar", "get up|got up|getting up|gotten up|gets up"], ["llegar", "arrive"], ["esperar", "wait/hope|waited/hoped|waiting/hoping|waited/hoped|waits/hopes"],
  ["buscar", "look for|looked for|looking for|looked for|looks for"], ["encontrar", "find|found|finding|found", "o>ue"], ["pedir", "ask for|asked for|asking for|asked for|asks for", "e>i"],
  ["preguntar", "ask"], ["responder", "answer"], ["contestar", "answer"], ["repetir", "repeat", "e>i"], ["leer", "read|read|reading|read"], ["escribir", "write|wrote|writing|written"],
  ["abrir", "open"], ["cerrar", "close", "e>ie"], ["llevar", "carry/wear/take|carried/wore/took|carrying/wearing/taking|carried/worn/taken|carries/wears/takes"],
  ["usar", "use"], ["tomar", "take/drink|took/drank|taking/drinking|taken/drunk|takes/drinks"], ["jugar", "play|played", "u>ue"], ["amar", "love"],
  ["abrazar", "hug|hugged|hugging|hugged"], ["besar", "kiss|kissed|kissing|kissed|kisses"], ["extrañar", "miss"], ["olvidar", "forget|forgot|forgetting|forgotten"],
  ["recordar", "remember", "o>ue"], ["empezar", "start/begin|started/began|starting/beginning|started/begun|starts/begins", "e>ie"], ["terminar", "finish"],
  ["volver", "return|returned|returning|returned", "o>ue"], ["seguir", "follow/continue|followed/continued|following/continuing|followed/continued|follows/continues", "e>i"],
  ["parar", "stop|stopped|stopping|stopped"], ["preferir", "prefer|preferred|preferring|preferred", "e>ie"], ["desear", "wish"], ["deber", "must/should|had to|having to|had to|must|will have to|had to"],
  ["acabar", "finish|finished"], ["importar", "matter"], ["parecer", "seem"], ["compartir", "share"], ["cambiar", "change"], ["pagar", "pay|paid|paying|paid"],
  ["costar", "cost|cost|costing|cost", "o>ue"], ["vender", "sell|sold|selling|sold"], ["recibir", "receive"], ["pasar", "pass/happen|passed/happened|passing/happening|passed/happened|passes/happens"],
  ["quedar", "stay/remain|stayed/remained|staying/remaining|stayed/remained|stays/remains"], ["entrar", "enter"], ["subir", "go up"], ["bajar", "go down"], ["ganar", "win/earn|won/earned|winning/earning|won/earned"],
  ["perder", "lose|lost|losing|lost", "e>ie"], ["morir", "die", "o>ue"], ["nacer", "be born|was born|being born|been born|is born"], ["llorar", "cry|cried|crying|cried|cries"],
  ["descansar", "rest"], ["cenar", "have dinner"], ["desayunar", "have breakfast"], ["almorzar", "have lunch", "o>ue"], ["visitar", "visit"], ["tocar", "touch/play|touched/played|touching/playing|touched/played"],
  ["limpiar", "clean"], ["caer", "fall|fell|falling|fallen"], ["sentar", "sit|sat|sitting|sat", "e>ie"], ["acostar", "lay down|laid down|laying down|laid down", "o>ue"],
  ["divertir", "amuse|amused", "e>ie"], ["comenzar", "start/begin|started/began|starting/beginning|started/begun|starts/begins", "e>ie"], ["contar", "tell/count|told/counted|telling/counting|told/counted|tells/counts", "o>ue"],
  ["conducir", "drive|drove|driving|driven"], ["valer", "be worth|was worth|being worth|been worth|is worth"], ["llover", "rain"], ["mostrar", "show|showed|showing|shown", "o>ue"],
  ["sonreír", "smile"], ["reír", "laugh"], ["cuidar", "take care of|took care of|taking care of|taken care of|takes care of"], ["invitar", "invite"], ["preparar", "prepare"], ["practicar", "practice"],
  ["enseñar", "teach|taught|teaching|taught"], ["hablar", "speak|spoke|speaking|spoken"]
];
const VIDX = new Map(), VIDXS = new Map(), VINF = new Map();
const PRON_E = { "be": ["am", "are", "is", "are", "are", "are"] };

function parseEn(spec) {
  const f = spec.split("|"); const b = f[0];
  const head = b.indexOf(" ") > 0 ? b.slice(0, b.indexOf(" ")) : b, tail = b.indexOf(" ") > 0 ? b.slice(b.indexOf(" ")) : "";
  const reg3 = h => /(s|sh|ch|x|z|o)$/.test(h) ? h + "es" : /[^aeiou]y$/.test(h) ? h.slice(0, -1) + "ies" : h + "s";
  const regP = h => /e$/.test(h) ? h + "d" : /[^aeiou]y$/.test(h) ? h.slice(0, -1) + "ied" : h + "ed";
  const regG = h => /[^e]e$/.test(h) ? h.slice(0, -1) + "ing" : h + "ing";
  const past = f[1] || regP(head) + tail;
  return { base: b, past, ger: f[2] || regG(head) + tail, pp: f[3] || past, s3: f[4] || reg3(head) + tail, fut: f[5] || "will " + b, imp: f[6] || "used to " + b };
}
function build(inf, enSpec, sc) {
  sc = sc || ""; const irr = IRR[inf] || {};
  const sn = S(inf), type = sn.slice(-2), stem = inf.slice(0, -2);
  const sp = x => x ? x.split(" ").map(y => y === "_" ? null : y) : null;
  const chg = st => { if (!sc) return st; const [a, b] = sc.split(">"); const i = st.lastIndexOf(a); return i < 0 ? st : st.slice(0, i) + b + st.slice(i + 1); };
  const st2 = st => { if (!sc) return st; const a = sc.split(">")[0]; const i = st.lastIndexOf(a); return i < 0 ? st : st.slice(0, i) + (a === "e" ? "i" : "u") + st.slice(i + 1); };
  const E = { ar: ["o", "as", "a", "amos", "áis", "an"], er: ["o", "es", "e", "emos", "éis", "en"], ir: ["o", "es", "e", "imos", "ís", "en"] }[type];
  const out = [];
  let pres = E.map((e, i) => ((i < 3 || i === 5) ? chg(stem) : stem) + e);
  let pret = type === "ar" ? ["é", "aste", "ó", "amos", "asteis", "aron"].map(e => stem + e) : ["í", "iste", "ió", "imos", "isteis", "ieron"].map(e => stem + e);
  if (type === "ar") { if (/c$/.test(stem)) pret[0] = stem.slice(0, -1) + "qué"; else if (/g$/.test(stem)) pret[0] = stem + "ué"; else if (/z$/.test(stem)) pret[0] = stem.slice(0, -1) + "cé"; }
  if (type === "ir" && sc) { pret[2] = st2(stem) + "ió"; pret[5] = st2(stem) + "ieron"; }
  let imp = type === "ar" ? ["aba", "abas", "aba", "ábamos", "abais", "aban"].map(e => stem + e) : ["ía", "ías", "ía", "íamos", "íais", "ían"].map(e => stem + e);
  const fb = irr.f || inf.replace("ír", "ir");
  let fut = ["é", "ás", "á", "emos", "éis", "án"].map(e => fb + e);
  let ger = irr.g || (type === "ar" ? stem + "ando" : (type === "ir" && sc ? st2(stem) : stem) + "iendo");
  let pp = irr.pp || (type === "ar" ? stem + "ado" : (/[aeiou]$/.test(stem) ? stem + "ído" : stem + "ido"));
  [["p", pres], ["t", pret], ["i", imp]].forEach(([k, arr]) => { const o = sp(irr[k]); if (o) o.forEach((x, i) => { if (x) arr[i] = x; }); });
  pres.forEach((f, i) => out.push([f, "present", i])); pret.forEach((f, i) => out.push([f, "preterite", i]));
  imp.forEach((f, i) => out.push([f, "imperfect", i])); fut.forEach((f, i) => out.push([f, "future", i]));
  out.push([ger, "gerund", null], [pp, "participle", null], [inf, "infinitive", null]);
  const en = parseEn(enSpec);
  VINF.set(inf, { inf, en });
  out.forEach(([form, tense, person]) => {
    const rec = { inf, tense, person, form };
    [[VIDX, form], [VIDXS, S(form)]].forEach(([m, k]) => { if (!m.has(k)) m.set(k, []); if (!m.get(k).some(r => r.inf === inf && r.tense === tense && r.person === person)) m.get(k).push(rec); });
  });
}
VERBS.forEach(v => { if (!VINF.has(v[0])) build(v[0], v[1], v[2]); });
// a few useful standalone forms
add("verb-form", "hay=there is / there are;llueve=it rains;había=there was / there were;habrá=there will be");

function glossVerb(v) {
  const e = VINF.get(v.inf).en, p = v.person;
  const be = (v.inf === "ser" || v.inf === "estar");
  switch (v.tense) {
    case "present":
      if (v.inf === "gustar") return p === 5 ? "are pleasing to" : p === 2 ? "is pleasing to" : PE[p] + " " + e.base;
      return PE[p] + " " + (be ? PRON_E.be[p] : p === 2 ? e.s3 : e.base);
    case "preterite": return PE[p] + " " + (be ? (p === 0 || p === 2 ? "was" : "were") : e.past);
    case "imperfect": return PE[p] + " " + (be ? (p === 0 || p === 2 ? "was" : "were") : e.imp);
    case "future": return PE[p] + " " + e.fut;
    case "gerund": return e.ger;
    case "participle": return e.pp;
    default: return "to " + e.base;
  }
}
const TENSE = { present: "present tense", preterite: "past tense (preterite)", imperfect: "past tense (imperfect)", future: "future tense", gerund: "-ing form (gerund)", participle: "past participle", infinitive: "basic form (infinitive)" };

/* ---------- custom words the learner teaches ---------- */
const custom = {};
function addWord(es, en) { const k = String(es || "").toLowerCase().trim(); if (k && en) custom[k] = String(en).trim(); }
function loadCustom(obj) { Object.keys(obj || {}).forEach(k => addWord(k, obj[k])); }

/* ---------- tokenize + tag ---------- */
const REFL = new Set(["me", "te", "se", "nos"]);
const DET = new Set(["article", "possessive", "demonstrative"]);
const QSET = new Set(["como", "que", "donde", "cuando", "quien", "cual", "cuanto", "cuanta", "cuantos", "cuantas", "adonde", "quienes", "cuales"]);
function words(text) { return String(text || "").replace(/[¿?¡!.,;:"“”()\[\]]/g, " ").split(/\s+/).filter(Boolean); }

function tag(ws) {
  const T = [];
  for (let i = 0; i < ws.length;) {
    let hit = null, len = 1;
    for (const n of [3, 2]) { if (i + n <= ws.length) { const k = S(ws.slice(i, i + n).join(" ")); if (MW.has(k)) { hit = MW.get(k); len = n; break; } } }
    if (hit) { T.push({ raw: ws.slice(i, i + len).join(" "), canon: hit.es, kind: "lex", pos: hit.pos, en: hit.en, g: hit.g, s: S(hit.es) }); i += len; continue; }
    const raw = ws[i], low = raw.toLowerCase(), s = S(raw);
    const exL = LEX.get(low), exV = VIDX.get(low);
    let lexC = exL ? [exL] : (exV ? [] : (LEXS.get(s) || [])), vC = exV ? exV : (exL || lexC.length ? [] : (VIDXS.get(s) || []));
    const prev = T[T.length - 1], next = ws[i + 1] ? S(ws[i + 1]) : "";
    const t = { raw, low, s, kind: "unknown", pos: "unknown", en: "?", canon: raw };
    const pickLex = l => { t.kind = "lex"; t.pos = l.pos; t.en = l.en; t.g = l.g; t.canon = l.es; };
    const pickVerb = v => { t.kind = "verb"; t.pos = "verb"; t.v = v; t.canon = v.form; t.en = glossVerb(v); };
    // special: unaccented question words at the start
    if (i === 0 && QSET.has(s)) {
      const nextIsVerb = next && (VIDX.has(ws[i + 1].toLowerCase()) || VIDXS.has(next));
      const always = ["donde", "quien", "cual", "cuanto", "cuanta", "cuantos", "cuantas", "adonde", "quienes", "cuales"].includes(s);
      if (always || nextIsVerb) { const q = LEXS.get(s) && LEXS.get(s).find(x => x.pos === "question word"); if (q) { pickLex(q); T.push(t); i++; continue; } }
    }
    if ((s === "estas" || s === "esta") && !exV && (!next || !(LEXS.get(next) || []).some(l => l.pos === "noun" || l.pos === "adjective"))) {
      const vv = (VIDXS.get(s) || []).find(x => x.inf === "estar"); if (vv) { pickVerb(vv); T.push(t); i++; continue; }
    }
    // la / los / las: article unless a verb follows
    if (exL && exL.pos === "pronoun" && /^(la|los|las)$/.test(low)) {
      const nv = ws[i + 1] && (VIDX.has(ws[i + 1].toLowerCase()) || VIDXS.has(S(ws[i + 1])));
      if (!nv) { const art = (LEXS.get(s) || []).find(l => l.pos === "article"); if (art) lexC = [art]; }
    }
    // noun reading after an article ("la mañana", "por la tarde")
    if (exL && prev && DET.has(prev.pos) && exL.pos !== "noun" && exL.pos !== "adjective") { const alt = (LEXS.get(s) || []).find(l => l.pos === "noun"); if (alt) { lexC = [alt]; vC = []; } }
    // attached pronoun: ayudarme, decirte, comprarlo
    if (!lexC.length && !vC.length) {
      const m = s.match(/^(.+?(?:ar|er|ir))(me|te|se|lo|la|le|nos|los|las|les)$/);
      const inf = m && (VIDXS.get(m[1]) || []).find(x => x.tense === "infinitive");
      if (inf) { pickVerb(inf); t.canon = raw; t.clitic = m[2]; t.en = "to " + VINF.get(inf.inf).en.base + " + " + ({ me: "me", te: "you", se: "himself/herself/them", lo: "it / him", la: "it / her", le: "him / her", nos: "us", los: "them", las: "them", les: "them" })[m[2]]; T.push(t); i++; continue; }
    }
    // plural of a known noun or adjective: años, amigos, casas
    if (!lexC.length && !vC.length && /s$/.test(s)) {
      const sing = [s.slice(0, -1), /es$/.test(s) ? s.slice(0, -2) : null].filter(Boolean);
      let alt = null; for (const k of sing) { alt = (LEXS.get(k) || []).find(l => l.pos === "noun" || l.pos === "adjective"); if (alt) break; }
      if (alt) { t.kind = "lex"; t.pos = alt.pos; t.g = alt.g; t.en = alt.pos === "noun" ? alt.en.split(" / ").map(x => x + "s").join(" / ") : alt.en; t.canon = raw; t.plural = true; T.push(t); i++; continue; }
    }
    if (lexC.length && vC.length) {
      const nounish = lexC.find(l => l.pos === "noun" || l.pos === "adjective");
      if (nounish) { (prev && (DET.has(prev.pos) || prev.pos === "preposition" || prev.pos === "adjective")) ? pickLex(nounish) : pickVerb(vC[0]); }
      else if (low === "como") { (i === 0 || (prev && (prev.low === "yo" || prev.low === "no"))) ? pickVerb(vC[0]) : pickLex(lexC[0]); }
      else pickLex(lexC[0]);
    } else if (lexC.length) {
      const nounish = lexC.find(l => l.pos === "noun" || l.pos === "adjective");
      pickLex(lexC.length > 1 && prev && prev.pos === "article" && nounish ? nounish : lexC[0]);
    } else if (vC.length) {
      let v = vC[0];
      if (vC.length > 1 && next === "a") { const goes = vC.find(x => x.inf === "ir"); if (goes) v = goes; }
      if (vC.length > 1) { const pref = vC.find(x => x.tense === "infinitive"); if (prev && /^(a|de|que|para|sin|al|antes de|después de|por)$/.test(prev.low || prev.s || "")) v = pref || v; }
      pickVerb(v);
    } else if (/^\d+$/.test(raw)) { t.kind = "lex"; t.pos = "number"; t.en = raw; }
    else if (custom[low] || custom[s]) { t.kind = "custom"; t.pos = "word you taught me"; t.en = custom[low] || custom[s]; }
    T.push(t); i++;
  }
  // names: capitalised words in the middle, or right after "me llamo"
  T.forEach((t, i) => { if (t.kind === "unknown" && ((i > 0 && /^[A-ZÁÉÍÓÚÑ]/.test(t.raw)) || (i > 1 && T[i - 1].v && T[i - 1].v.inf === "llamar" && REFL.has(T[i - 2].low || "")))) { t.kind = "lex"; t.pos = "name"; t.en = t.raw + " (a name)"; } });
  // gustar: the pronoun before it means "to me / to you ..."
  T.forEach((t, i) => { const n = T[i + 1]; if (t.kind === "lex" && t.pos === "pronoun" && n && n.v && n.v.inf === "gustar") t.en = { me: "to me", te: "to you", le: "to him / her", nos: "to us", les: "to them" }[t.low] || t.en; });
  return T;
}

/* ---------- patterns ---------- */
const FEEL = new Set(["hambre", "sed", "frio", "calor", "sueno", "sueño", "miedo", "prisa", "razon", "suerte", "ganas", "verguenza"]);
const MODAL = new Set(["necesitar", "deber", "preferir", "desear"]);
const v = (T, i) => T[i] && T[i].v, isInf = (T, i) => T[i] && T[i].v && T[i].v.tense === "infinitive";
const anyV = (T, f) => T.some((t, i) => t.v && f(t.v, i));
const ex = (...a) => a;
const QI = { "qué": ["what", "¿Qué haces?", "What are you doing?", "¿Qué quieres comer?", "What do you want to eat?"], "cómo": ["how", "¿Cómo estás?", "How are you?", "¿Cómo se dice «water»?", "How do you say «water»?"], "dónde": ["where", "¿Dónde está el baño?", "Where is the bathroom?", "¿Dónde vives?", "Where do you live?"], "cuándo": ["when", "¿Cuándo llegas?", "When do you arrive?", "¿Cuándo es la fiesta?", "When is the party?"], "quién": ["who", "¿Quién es ella?", "Who is she?", "¿Quién habla?", "Who is speaking?"], "cuál": ["which", "¿Cuál prefieres?", "Which one do you prefer?", "¿Cuál es tu nombre?", "What is your name?"], "cuánto": ["how much", "¿Cuánto cuesta?", "How much does it cost?", "¿Cuántos años tienes?", "How old are you?"], "por qué": ["why", "¿Por qué estás triste?", "Why are you sad?", "¿Por qué no?", "Why not?"] };
const QR = {
  "qué": [["Nada especial.", "Nothing special.", "A relaxed, easy answer"], ["No sé. ¿Y tú?", "I don't know. And you?", "«¿Y tú?» bounces the question back"]],
  "cómo": [["Estoy bien, gracias.", "I'm well, thank you.", "estoy = I am (estar, for how you feel)"], ["Muy bien, ¿y tú?", "Very well, and you?", "Short and friendly"]],
  "dónde": [["En casa.", "At home.", "en = in / at"], ["No sé. ¿Y tú?", "I don't know. And you?", "A safe answer when you're unsure"]],
  "cuándo": [["Mañana.", "Tomorrow.", "One word is a full answer"], ["Hoy.", "Today.", ""]],
  "quién": [["Es mi amigo.", "He's my friend.", "mi = my, amiga for a female friend"], ["No sé quién es.", "I don't know who it is.", "no sé = I don't know"]],
  "cuál": [["Este.", "This one.", "este (m.) / esta (f.)"], ["Me gusta ese.", "I like that one.", "me gusta = I like"]],
  "cuánto": [["Mucho.", "A lot.", ""], ["Poco.", "A little.", ""]],
  "por qué": [["Porque estoy cansada.", "Because I'm tired.", "porque = because; cansada (f.) / cansado (m.)"], ["Porque sí.", "Just because.", "A very common answer"]]
};
const QUN = ["Más despacio, por favor.", "Slower, please.", "A great phrase when you need a moment"];

const PATS = [
  { id: "ir_a", name: "ir a + infinitive (going to…)", formula: "voy / vas / va / vamos / van + a + verb", test: T => anyV(T, (x, i) => x.inf === "ir" && x.tense === "present" && T[i + 1] && T[i + 1].s === "a" && isInf(T, i + 2)),
    explain: "This is how everyday Spanish talks about plans. Take the verb «ir» (to go), change it for who is going, add «a», then the next verb stays in its basic form. It never changes.", examples: ex(["Voy a comer.", "I'm going to eat."], ["Vamos a bailar.", "We're going to dance."]),
    when: "Any time you talk about plans or what's about to happen.", replies: [["¡Qué buen plan!", "What a good plan!", "qué + adjective = how…!"], ["¿A qué hora?", "At what time?", "A natural follow-up question"], ["Yo también voy a ir.", "I'm going to go too.", "Same pattern, your turn"]], tip: "Once you know «voy a + verb», you can talk about the future with every verb you ever learn." },
  { id: "ir_place", name: "ir a + place (going to…)", formula: "voy / vas / va / vamos / van + a + place", test: T => anyV(T, (x, i) => x.inf === "ir" && x.tense === "present" && T[i + 1] && T[i + 1].s === "a" && T[i + 2] && !isInf(T, i + 2)),
    explain: "«Ir» (to go) is followed by «a» and the destination. «A» works like to. With «el» it merges into «al»: voy al parque.", examples: ex(["Voy a casa.", "I'm going home."], ["Vamos a la playa.", "We're going to the beach."]),
    when: "Saying where you're heading.", replies: [["¡Qué bien!", "How nice!", ""], ["¿Puedo ir contigo?", "Can I come with you?", "contigo = with you"], ["¿A qué hora?", "At what time?", ""]], tip: "«Ir» is irregular, but it's so common you'll learn it by heart quickly." },
  { id: "tener_que", name: "tener que + infinitive (have to…)", formula: "tengo / tienes / tiene + que + verb", test: T => anyV(T, (x, i) => x.inf === "tener" && T[i + 1] && T[i + 1].s === "que" && isInf(T, i + 2)),
    explain: "«Tener que» means have to or must. Change «tener» for the person, keep «que», then use the basic form of the action.", examples: ex(["Tengo que trabajar.", "I have to work."], ["Tienes que descansar.", "You have to rest."]),
    when: "Obligations, chores and gentle reminders.", replies: [["Yo también tengo que trabajar.", "I have to work too.", "yo también = me too"], ["Entiendo.", "I understand.", ""], ["¿Te ayudo?", "Shall I help you?", "te = you (object)"]], tip: "Remember the little word «que». «Tengo trabajar» sounds wrong; «tengo que trabajar» sounds right." },
  { id: "querer_inf", name: "querer + infinitive (want to…)", formula: "quiero / quieres / quiere + verb", test: T => anyV(T, (x, i) => x.inf === "querer" && isInf(T, i + 1)),
    explain: "«Querer» (to want) is followed directly by a verb in its basic form. Notice «quiero», «quieres»: the e turns into ie in most forms, and it doesn't in «queremos».", examples: ex(["Quiero comer.", "I want to eat."], ["¿Quieres venir?", "Do you want to come?"]),
    when: "Saying what you want or inviting someone.", replies: [["Sí, quiero.", "Yes, I want to.", "Short and clear"], ["No, gracias.", "No, thank you.", "Polite decline"], ["Yo también quiero.", "I want to too.", ""]], tip: "«Quiero + verb» is one of the most useful starters you can have." },
  { id: "poder_inf", name: "poder + infinitive (can / able to…)", formula: "puedo / puedes / puede + verb", test: T => anyV(T, (x, i) => x.inf === "poder" && isInf(T, i + 1)),
    explain: "«Poder» (to be able to) works like «querer»: change it for the person, then add the next verb in its basic form. «Puedes + verb?» is the standard way to make a polite request.", examples: ex(["¿Puedes ayudarme?", "Can you help me?"], ["Puedo hablar un poco.", "I can speak a little."]),
    when: "Requests, permission and ability.", replies: [["Sí, claro.", "Yes, of course.", ""], ["No puedo ahora.", "I can't right now.", "no + verb makes it negative"], ["Un momento, por favor.", "One moment, please.", ""]], tip: "Add «por favor» to any request and it instantly sounds friendly." },
  { id: "modal_inf", name: "necesitar / deber / preferir + infinitive", formula: "necesito / debo / prefiero + verb", test: T => anyV(T, (x, i) => MODAL.has(x.inf) && isInf(T, i + 1)),
    explain: "Some verbs open the door to a second verb. The first one changes for the person and the second one stays in the basic form.", examples: ex(["Necesito descansar.", "I need to rest."], ["Prefiero caminar.", "I prefer to walk."]),
    when: "Needs, preferences and advice.", replies: [["Yo también.", "Me too.", "Two words that work everywhere"], ["Claro, entiendo.", "Of course, I understand.", ""], ["¿Por qué?", "Why?", ""]], tip: "Two verbs in a row is normal in Spanish. The second one always stays unchanged." },
  { id: "estar_ger", name: "estar + -ando / -iendo (doing right now)", formula: "estoy / estás / está + verb stem + ando (-ar) or iendo (-er / -ir)", test: T => anyV(T, (x, i) => x.inf === "estar" && T[i + 1] && T[i + 1].v && T[i + 1].v.tense === "gerund"),
    explain: "To say what is happening right now, use «estar» plus the -ing form. Take off -ar and add -ando, or take off -er/-ir and add -iendo.", examples: ex(["Estoy cocinando.", "I'm cooking."], ["Estamos comiendo.", "We're eating."]),
    when: "Describing what's going on at this very moment.", replies: [["Estoy descansando.", "I'm resting.", "Same pattern for your answer"], ["No estoy haciendo nada.", "I'm not doing anything.", "no goes before estar"], ["¿Y tú?", "And you?", ""]], tip: "-ando for -ar verbs, -iendo for the rest. Just two endings to learn." },
  { id: "gustar", name: "gustar (liking things)", formula: "me / te / le + gusta (one thing) · gustan (many things)", test: T => anyV(T, v => v.inf === "gustar"),
    explain: "Spanish doesn't say I like it, it says it pleases me. The thing you like is the subject, so «gusta» is used for one thing or an action and «gustan» for several things.", examples: ex(["Me gusta el café.", "I like coffee."], ["Me gustan los gatos.", "I like cats."], ["¿Te gusta bailar?", "Do you like to dance?"]),
    when: "Likes and dislikes, tastes, opinions.", replies: [["¡A mí también!", "Me too!", "a mí también = me too (for likes)"], ["Me gusta mucho.", "I like it a lot.", "mucho = a lot"], ["No me gusta.", "I don't like it.", "no goes before me"]], tip: "Just ask yourself: one thing or many? That decides «gusta» or «gustan»." },
  { id: "llamarse", name: "me llamo… (my name is…)", formula: "me llamo / te llamas / se llama + name", test: T => T.some((t, i) => t.low && REFL.has(t.low) && T[i + 1] && T[i + 1].v && T[i + 1].v.inf === "llamar"),
    explain: "Literally this means I call myself. «Me» is a reflexive pronoun: the action comes back to the person doing it. It changes with the person: me llamo, te llamas, se llama.", examples: ex(["Me llamo Ana.", "My name is Ana."], ["¿Cómo te llamas?", "What's your name?"]),
    when: "Introductions.", replies: [["Mucho gusto.", "Nice to meet you.", ""], ["Encantada.", "Pleased to meet you.", "Encantado if you're male"], ["Me llamo ___.", "My name is ___.", "Add your name"]], tip: "Reflexive verbs like this one show up for daily routines too: me levanto, me despierto." },
  { id: "tener_age", name: "tener + number + años (age)", formula: "tengo / tienes / tiene + number + años", test: T => anyV(T, (x, i) => x.inf === "tener" && T[i + 1] && (T[i + 1].pos === "number") && T[i + 2] && /^a[nñ]os$/.test(T[i + 2].s)),
    explain: "In Spanish you have years, you don't be years. So age uses «tener», not «ser».", examples: ex(["Tengo treinta años.", "I'm thirty years old."], ["¿Cuántos años tienes?", "How old are you?"]),
    when: "Talking about age.", replies: [["Tengo ___ años.", "I'm ___ years old.", "Fill in the number"], ["¿Y tú?", "And you?", ""]], tip: "Say it aloud with your own number a few times." },
  { id: "tener_feel", name: "tener + feeling (hungry, thirsty, cold…)", formula: "tengo / tienes / tiene + hambre · sed · frío · calor · sueño · miedo · prisa", test: T => anyV(T, (x, i) => x.inf === "tener" && ((T[i + 1] && FEEL.has(T[i + 1].s)) || (T[i + 2] && FEEL.has(T[i + 2].s)))),
    explain: "English says I am hungry. Spanish says I have hunger. Use «tener» with the noun for the feeling.", examples: ex(["Tengo hambre.", "I'm hungry."], ["Tienes razón.", "You're right."], ["Tenemos prisa.", "We're in a hurry."]),
    when: "Hunger, thirst, temperature, tiredness, fear and being right.", replies: [["Yo también tengo hambre.", "I'm hungry too.", ""], ["Vamos a comer.", "Let's eat.", "vamos a = let's"], ["¿Quieres algo?", "Do you want something?", ""]], tip: "To make it stronger use «mucho/mucha»: tengo mucha hambre." },
  { id: "hay", name: "hay (there is / there are)", formula: "hay + thing(s)", test: T => T.some(t => t.low === "hay" || t.low === "había"),
    explain: "«Hay» covers both there is and there are. It never changes for singular or plural.", examples: ex(["Hay una mesa.", "There is a table."], ["¿Hay leche?", "Is there milk?"]),
    when: "Saying that something exists or is available.", replies: [["Sí, hay.", "Yes, there is.", ""], ["No hay.", "There isn't any.", ""], ["No sé.", "I don't know.", ""]], tip: "One word for two English phrases. Easy win." },
  { id: "qword", name: "Question words (¿qué? ¿cómo? ¿dónde?…)", formula: "¿ + question word + verb + …?", test: T => T.some(t => t.pos === "question word"),
    explain: "Spanish questions start with a question word, and the verb usually comes right after it. Written questions have an upside-down mark at the start and a normal one at the end.", examples: null, when: "Asking for information.", replies: null, tip: "Learn the eight question words and you can ask about almost anything." },
  { id: "estar", name: "estar: how and where something is", formula: "estoy / estás / está / estamos / están", test: T => anyV(T, v => v.inf === "estar" && v.tense === "present"),
    explain: "«Estar» is for feelings, conditions and locations: things that can change. Compare «ser», which is for identity and lasting traits.", examples: ex(["Estoy cansada.", "I'm tired."], ["El baño está allí.", "The bathroom is there."]),
    when: "Feelings, health and where things are.", replies: [["Entiendo.", "I understand.", ""], ["¿De verdad?", "Really?", ""], ["¡Qué bueno!", "How good!", "qué + adjective = how…!"]], tip: "Ask yourself: is it temporary, or where it is? Then use «estar»." },
  { id: "ser", name: "ser: who or what something is", formula: "soy / eres / es / somos / son", test: T => anyV(T, v => v.inf === "ser" && v.tense === "present"),
    explain: "«Ser» is for identity, nationality, jobs, descriptions and time. Think of it as what something is by nature. For feelings and locations use «estar».", examples: ex(["Soy de Canadá.", "I'm from Canada."], ["Ella es alta.", "She's tall."]),
    when: "Introductions, descriptions, origin and time.", replies: [["Es verdad.", "It's true.", ""], ["¿De verdad?", "Really?", ""], ["Entiendo.", "I understand.", ""]], tip: "«Ser» and «estar» both mean to be. Don't try to translate them; learn which job each one does." },
  { id: "preterite", name: "Past tense (preterite)", formula: "-ar: -é -aste -ó -amos -aron · -er/-ir: -í -iste -ió -imos -ieron", test: T => anyV(T, v => v.tense === "preterite"),
    explain: "The preterite talks about finished actions in the past: something that happened and was done. Each person has its own ending.", examples: ex(["Hablé con ella.", "I spoke with her."], ["Comimos pizza.", "We ate pizza."]),
    when: "Telling what happened.", replies: [["¿De verdad?", "Really?", ""], ["¡Qué bien!", "How nice!", ""], ["Cuéntame más.", "Tell me more.", "cuéntame = tell me"]], tip: "Start by recognising the endings. Producing them comes later." },
  { id: "imperfect", name: "Past tense (imperfect)", formula: "-ar: -aba -abas -aba -ábamos · -er/-ir: -ía -ías -ía -íamos", test: T => anyV(T, v => v.tense === "imperfect"),
    explain: "The imperfect describes how things used to be or what was going on: habits, descriptions and background in the past.", examples: ex(["Vivía en Madrid.", "I used to live in Madrid."], ["Era muy tarde.", "It was very late."]),
    when: "Memories, habits and scene-setting.", replies: [["¡Qué interesante!", "How interesting!", ""], ["¿De verdad?", "Really?", ""]], tip: "Only three verbs are irregular here: ser, ir and ver." },
  { id: "future", name: "Future tense", formula: "infinitive + é · ás · á · emos · án", test: T => anyV(T, v => v.tense === "future"),
    explain: "The simple future adds endings to the whole basic verb. It's a bit more formal than «ir a + verb» and shows up in promises and predictions.", examples: ex(["Hablaré mañana.", "I will speak tomorrow."], ["Comeremos juntos.", "We will eat together."]),
    when: "Promises, predictions and more formal plans.", replies: [["¡Perfecto!", "Perfect!", ""], ["Hasta mañana.", "See you tomorrow.", ""]], tip: "In spoken Spanish «voy a + verb» is more common." },
  { id: "present", name: "Present tense: the ending shows who", formula: "-ar: -o -as -a -amos -an · -er: -o -es -e -emos -en · -ir: -o -es -e -imos -en", test: T => anyV(T, v => v.tense === "present"),
    explain: "In Spanish the ending of a verb already tells you who is doing it, so «yo», «tú» and the others are often left out. «Hablo» means I speak, «hablas» means you speak.", examples: ex(["Hablo un poco de español.", "I speak a little Spanish."], ["Ella come mucho.", "She eats a lot."]),
    when: "Everyday statements and habits.", replies: [["Entiendo.", "I understand.", ""], ["¿De verdad?", "Really?", ""], ["Cuéntame más.", "Tell me more.", "cuéntame = tell me"]], tip: "Learn the six endings once. They work for thousands of verbs." },
  { id: "nounphrase", name: "Article + noun + adjective", formula: "el / un + masculine noun · la / una + feminine noun · adjective after, matching", test: T => T.some((t, i) => t.pos === "article" && T[i + 1] && T[i + 1].pos === "noun"),
    explain: "Every noun is masculine or feminine. «El» and «un» go with masculine nouns and «la» and «una» with feminine ones. Adjectives usually come after the noun and match it.", examples: ex(["la casa bonita", "the pretty house"], ["el perro grande", "the big dog"]),
    when: "Naming and describing things.", replies: [["¡Qué bonito!", "How pretty!", ""], ["Me gusta.", "I like it.", ""], ["¿Dónde está?", "Where is it?", ""]], tip: "Learn each noun with its article: «la casa», not just «casa»." },
  { id: "fallback", name: "Building blocks", formula: "word + word + word", test: () => true,
    explain: "This phrase doesn't use a verb pattern I know yet. Look at the colour-coded pieces and the meaning of each word. Add a meaning for any word I don't know and I'll remember it.", examples: null, when: "Short phrases and everyday expressions.", replies: [["Entiendo.", "I understand.", ""], ["¿Puedes repetir?", "Can you repeat that?", "puedes + verb = can you…?"]], tip: "Every new word you teach me is a word you'll recognise next time." }
];

/* ---------- phrasebook ---------- */
const PB = [
  ["hola", "¡Hola!", "Hello! / Hi!", "The everyday greeting. It works at any time of day, with anyone.", ["¡Hola! ¿Cómo estás?|Hi! How are you?|Greet back, then ask a question", "¡Hola! Me alegro de verte.|Hi! Good to see you.|A warm extra touch"]],
  ["buenos dias", "¡Buenos días!", "Good morning!", "Literally good days. Used until around midday.", ["¡Buenos días! ¿Dormiste bien?|Good morning! Did you sleep well?|dormiste = you slept (past tense)", "Buenos días, mi amor.|Good morning, my love.|mi amor = my love"]],
  ["buenas tardes", "¡Buenas tardes!", "Good afternoon!", "Used from midday until it gets dark.", ["¡Buenas tardes! ¿Qué tal?|Good afternoon! How's it going?|A friendly question to add", "Buenas tardes.|Good afternoon.|Keep it simple"]],
  ["buenas noches", "¡Buenas noches!", "Good evening / Good night!", "Used both as a hello in the evening and as goodnight when going to bed.", ["Buenas noches, que descanses.|Good night, rest well.|que descanses = may you rest", "Buenas noches, mi amor.|Good night, my love.|"]],
  ["como estas|como esta|como estas tu|que tal|como te va|como andas|como te sientes", "¿Cómo estás?", "How are you?", "«Estar» is for how someone feels right now. For a stranger or someone older say «¿Cómo está usted?».", ["Estoy bien, gracias. ¿Y tú?|I'm well, thanks. And you?|The classic: answer, then ask back", "Muy bien, ¿y tú?|Very well, and you?|Short and simple", "Estoy un poco cansada.|I'm a little tired.|cansada (f.) / cansado (m.)"]],
  ["como te llamas|como se llama|cual es tu nombre", "¿Cómo te llamas?", "What's your name?", "Literally how do you call yourself? A reflexive verb: llamarse.", ["Me llamo ___.|My name is ___.|Add your name", "Mucho gusto.|Nice to meet you.|Say it after the introduction"]],
  ["mucho gusto|encantado|encantada|un placer|es un placer", "Mucho gusto.", "Nice to meet you.", "Said when meeting someone. Women say «encantada», men say «encantado».", ["Igualmente.|Likewise.|A great all-purpose reply", "El gusto es mío.|The pleasure is mine.|A warm reply"]],
  ["gracias|muchas gracias|muchisimas gracias|mil gracias", "¡Gracias!", "Thank you!", "Add «muchas» to say thanks a lot.", ["De nada.|You're welcome.|literally of nothing", "Con mucho gusto.|With pleasure.|"]],
  ["de nada|no hay de que", "De nada.", "You're welcome.", "Literally it's nothing.", ["Gracias a ti.|Thanks to you.|Returning the kindness", "Un placer.|My pleasure.|"]],
  ["por favor", "Por favor.", "Please.", "Add it to any request to sound polite.", ["Claro.|Of course.|", "Con gusto.|Gladly.|"]],
  ["perdon|disculpa|disculpe|lo siento|perdona", "Perdón. / Lo siento.", "Sorry / Excuse me.", "«Perdón» and «disculpa» are for bumping into someone or getting attention. «Lo siento» means I'm sorry (I feel regret).", ["No pasa nada.|It's no problem.|literally nothing is happening", "No te preocupes.|Don't worry.|", "Está bien.|It's okay.|"]],
  ["de donde eres|de donde es|de donde vienes", "¿De dónde eres?", "Where are you from?", "«Ser de» is used for origin: where you're from.", ["Soy de ___.|I'm from ___.|ser de + place", "Soy de Canadá.|I'm from Canada.|Swap in your own country"]],
  ["cuantos anos tienes|cuantos anos tiene|que edad tienes", "¿Cuántos años tienes?", "How old are you?", "Spanish says how many years do you have? Age uses «tener», not «ser».", ["Tengo ___ años.|I'm ___ years old.|tener + number + años"]],
  ["te quiero", "Te quiero.", "I love you (warm, everyday).", "«Querer» means want, and also love. «Te quiero» is for partners, family and close friends. «Te amo» is stronger.", ["Yo también te quiero.|I love you too.|yo también = me too", "Te quiero mucho.|I love you a lot.|mucho = a lot"]],
  ["te quiero mucho|te quiero muchisimo", "Te quiero mucho.", "I love you a lot.", "Adding «mucho» (a lot) makes it warmer. «Mucho» goes after the verb.", ["Yo también te quiero mucho.|I love you a lot too.|", "Te quiero más.|I love you more.|más = more"]],
  ["te amo", "I love you (deep, romantic).", "A stronger and more serious way to say I love you.", ["Yo también te amo.|I love you too.|", "Te amo con todo mi corazón.|I love you with all my heart.|corazón = heart"]],
  ["te extrano|te echo de menos|te extrano mucho", "Te extraño.", "I miss you.", "«Extrañar» is to miss. In Spain you'll hear «te echo de menos».", ["Yo también te extraño.|I miss you too.|", "Nos vemos pronto.|We'll see each other soon.|nos vemos = we see each other"]],
  ["feliz cumpleanos", "¡Feliz cumpleaños!", "Happy birthday!", "Literally happy years-completed.", ["¡Gracias!|Thank you!|", "¡Gracias, qué lindo!|Thanks, how lovely!|"]],
  ["felicidades|enhorabuena", "¡Felicidades!", "Congratulations!", "Said at birthdays, weddings and good news.", ["¡Gracias!|Thank you!|", "Muchas gracias.|Thank you very much.|"]],
  ["buen provecho|que aproveche", "¡Buen provecho!", "Enjoy your meal!", "Said before or while people eat.", ["Gracias, igualmente.|Thanks, you too.|", "¡Gracias! ¡Qué rico!|Thanks! How delicious!|"]],
  ["salud", "¡Salud!", "Cheers! / Bless you!", "Used when toasting and when someone sneezes.", ["¡Salud!|Cheers!|", "¡Por nosotros!|To us!|por = to / for"]],
  ["no entiendo|no comprendo", "No entiendo.", "I don't understand.", "A very useful phrase, and a brave one. Say it freely.", ["Más despacio, por favor.|Slower, please.|", "¿Puedes repetir?|Can you repeat?|puedes = you can"]],
  ["no se", "No sé.", "I don't know.", "With the accent «sé» means I know. Without it «se» is a different word.", ["Yo tampoco.|Me neither.|", "No importa.|It doesn't matter.|"]],
  ["puedes repetir|puede repetir|repite por favor|puedes repetirlo|otra vez", "¿Puedes repetir?", "Can you repeat that?", "«Puedes + verb» makes a request.", ["Claro, otra vez.|Sure, again.|", "Sí, con gusto.|Yes, gladly.|"]],
  ["mas despacio|mas despacio por favor|habla mas despacio", "Más despacio, por favor.", "Slower, please.", "Perfect for when it's going too fast. Use it as often as you like.", ["Claro, más despacio.|Sure, slower.|", "Perdón. ¿Mejor así?|Sorry. Better like this?|"]],
  ["como se dice|como se dice en espanol|como se dice en ingles", "¿Cómo se dice…?", "How do you say…?", "«Se dice» means it is said. «Se» can make a general, impersonal sentence.", ["Se dice ___.|You say ___.|se dice = it's said", "No sé cómo se dice.|I don't know how to say it.|"]],
  ["que significa|que quiere decir|que significa eso", "¿Qué significa?", "What does it mean?", "Handy whenever you meet a new word.", ["Significa ___.|It means ___.|", "Quiere decir ___.|It means ___.|"]],
  ["adios|chao|chau", "¡Adiós!", "Goodbye!", "A little more final than «hasta luego».", ["¡Adiós! Cuídate.|Goodbye! Take care.|cuídate = take care", "Hasta pronto.|See you soon.|"]],
  ["hasta luego|hasta pronto|nos vemos|hasta manana|hasta la vista", "¡Hasta luego!", "See you later!", "A friendly goodbye. «Hasta mañana» means see you tomorrow.", ["Hasta luego.|See you later.|", "Que tengas un buen día.|Have a nice day.|", "Cuídate.|Take care.|"]],
  ["cuanto cuesta|cuanto es|cuanto vale|cuanto cuesta esto", "¿Cuánto cuesta?", "How much does it cost?", "Use it at markets, shops and restaurants.", ["¿Puedo pagar con tarjeta?|Can I pay by card?|puedo = I can", "Es muy caro.|It's very expensive.|"]],
  ["la cuenta por favor|la cuenta", "La cuenta, por favor.", "The check, please.", "What you say at the end of a meal.", ["Aquí tiene.|Here you are.|"]],
  ["donde esta el bano|donde esta el bano por favor|donde esta el servicio", "¿Dónde está el baño?", "Where is the bathroom?", "«Estar» is used for location.", ["Está allí.|It's over there.|allí = there", "Está a la derecha.|It's on the right.|", "Está a la izquierda.|It's on the left.|"]],
  ["que haces|que estas haciendo|que haces hoy|que haces ahora", "¿Qué haces?", "What are you doing?", "«¿Qué haces?» is the simple form and «¿Qué estás haciendo?» asks about right now.", ["Estoy cocinando.|I'm cooking.|estar + -ando", "No estoy haciendo nada.|I'm not doing anything.|", "Estoy descansando.|I'm resting.|"]],
  ["que quieres hacer|que quieres hacer hoy", "¿Qué quieres hacer?", "What do you want to do?", "«Querer + verb» = want to.", ["Quiero descansar.|I want to rest.|querer + infinitive", "No sé. ¿Tú qué quieres?|I don't know. What do you want?|"]],
  ["tienes hambre|tienes sed", "¿Tienes hambre?", "Are you hungry? / Are you thirsty?", "In Spanish you have hunger and thirst.", ["Sí, tengo hambre.|Yes, I'm hungry.|", "No, gracias.|No, thank you.|", "Un poco.|A little.|"]],
  ["que bueno|que bien|que bonito|que lindo|que rico|que padre|que genial|que bueno es", "¡Qué bueno!", "How great!", "«Qué + adjective» = how…! A great reaction phrase.", ["¡Gracias!|Thank you!|", "¿Verdad?|Right?|"]],
  ["vamos", "¡Vamos!", "Let's go! / We're going.", "«Vamos» means both we go and let's go.", ["¡Vamos!|Let's go!|", "Un momento, por favor.|One moment, please.|"]],
  ["ya voy", "Ya voy.", "I'm coming.", "Literally I'm already going.", ["Vale, te espero.|OK, I'll wait for you.|te espero = I wait for you"]],
  ["claro|por supuesto|desde luego", "¡Claro!", "Of course!", "A friendly and confident yes.", ["Gracias.|Thank you.|", "¡Perfecto!|Perfect!|"]],
  ["vale|esta bien|de acuerdo|ok", "Vale.", "OK / Alright.", "«Vale» is very common in Spain. In Latin America «está bien» or «de acuerdo» is more usual.", ["Vale, gracias.|OK, thanks.|", "Perfecto.|Perfect.|"]],
  ["dulces suenos|que descanses|que duermas bien", "Dulces sueños.", "Sweet dreams. / Rest well.", "Said at bedtime.", ["Igualmente.|You too.|", "Te quiero. Buenas noches.|I love you. Good night.|"]],
  ["como dormiste|dormiste bien|como dormiste anoche", "¿Cómo dormiste?", "How did you sleep?", "«Dormiste» is the past tense (preterite) of dormir for tú.", ["Dormí muy bien.|I slept very well.|dormí = I slept", "Dormí poco.|I slept little.|poco = little"]],
  ["que hora es|me dice la hora", "¿Qué hora es?", "What time is it?", "The answer starts with «son las…» or «es la una».", ["Son las tres.|It's three o'clock.|son las + hour", "Es la una.|It's one o'clock.|es la una (only for one)"]],
  ["como fue tu dia|que tal tu dia|como te fue|como te fue hoy", "¿Cómo fue tu día?", "How was your day?", "«Fue» is the past of «ser»: was.", ["Fue muy bueno.|It was very good.|fue = it was", "Fue largo, pero bien.|It was long, but good.|", "Estuvo tranquilo.|It was calm.|estuvo = it was (estar)"]],
  ["que pasa|que paso|que onda|que hay", "¿Qué pasa?", "What's up? / What's happening?", "Casual and friendly.", ["Nada, todo bien.|Nothing, all good.|", "Aquí, descansando.|Here, resting.|"]],
  ["estas bien|esta bien usted", "¿Estás bien?", "Are you okay?", "«Estás» comes from «estar», for conditions.", ["Sí, estoy bien.|Yes, I'm fine.|", "Estoy cansada, pero bien.|I'm tired, but fine.|"]]
];
const PBM = new Map();
PB.forEach(e => e[0].split("|").forEach(k => PBM.set(k, e)));

const GEN_TIPS = ["Every phrase you understand is one more brick. You're building something real.", "Don't aim for perfect. Aim for understood, then keep talking.", "Say it out loud three times today. Your mouth needs practice as much as your brain does.", "Mistakes are how native speakers know you're brave enough to try.", "Patterns beat memorising: learn the shape once and you can build hundreds of sentences.", "Understanding even half of a sentence is real progress. Keep going."];
function hashStr(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
const rep = r => r.map(x => Array.isArray(x) ? { es: x[0], en: x[1], why: x[2] || "" } : { es: x.split("|")[0], en: x.split("|")[1] || "", why: x.split("|")[2] || "" });

/* ---------- analyze (sync) ---------- */
function analyzeSync(text) {
  text = String(text || "").trim();
  const ws = words(text); const T = tag(ws);
  const key = P(text);
  const pb = PBM.get(key);
  const qStart = T[0] && T[0].pos === "question word";
  const isQ = /\?/.test(text) || qStart;
  const bd = T.map(t => {
    if (t.kind === "verb") { const x = t.v, tn = TENSE[x.tense]; if (t.clitic) return { es: t.canon, role: tn + " of " + x.inf + " with «" + t.clitic + "» attached", en: t.en }; return { es: t.canon, role: x.person == null ? tn + " of " + x.inf : tn + ", " + PL[x.person] + " form of " + x.inf, en: t.en }; }
    if (t.kind === "custom") return { es: t.raw, role: "a word you taught me", en: t.en };
    if (t.kind === "unknown") return { es: t.raw, role: "not in my dictionary yet", en: "?", unknown: true };
    let role = t.pos; if (t.pos === "noun") role = "noun" + (t.g === "f" ? " (feminine)" : t.g === "m" ? " (masculine)" : ""); if (t.pos === "adjective") role = "adjective (describes a noun)";
    return { es: t.canon, role, en: t.en };
  });
  const unknown = T.filter(t => t.kind === "unknown").length;
  // spanish, canonical
  let es = T.map(t => t.canon).join(" ");
  es = cap(es); if (isQ) es = "¿" + es + "?";
  // pattern
  const matched = PATS.filter(p => p.test(T));
  let p = matched[0];
  const qw = T.find(t => t.pos === "question word");
  let examples = p.examples, replies = p.replies, name = p.name;
  if (p.id === "qword" && qw) {
    const q = QI[qw.canon] || QI[(qw.canon || "").toLowerCase()];
    if (q) { examples = [[q[1], q[2]], [q[3], q[4]]]; name = "¿" + cap(qw.canon) + "…? (asking " + q[0] + ")"; }
    replies = (QR[qw.canon] || []).concat([QUN]);
  }
  if (!replies) replies = [["Entiendo.", "I understand.", ""], ["¿Puedes repetir?", "Can you repeat that?", ""]];
  if (!examples) examples = [];
  const also = matched.slice(1).filter(m => m.id !== "fallback").slice(0, 2).map(m => m.name);
  // vocab
  const vocab = []; const seen = new Set();
  T.forEach(t => {
    let item = null;
    if (t.kind === "verb" && t.v.inf !== "ser" && t.v.inf !== "estar") item = { es: t.v.inf, en: "to " + VINF.get(t.v.inf).en.base };
    else if (t.kind === "lex" && (t.pos === "noun" || t.pos === "adjective" || t.pos === "adverb") && t.s !== "no" && t.s !== "muy") item = { es: (t.g === "f" ? "la " : t.g === "m" ? "el " : "") + t.canon, en: t.en };
    else if (t.kind === "custom") item = { es: t.raw, en: t.en };
    if (item && !seen.has(item.es)) { seen.add(item.es); vocab.push(item); }
  });
  const hasUsted = T.some(t => t.s === "usted" || t.s === "ustedes");
  const hasTu = T.some(t => t.s === "tu" && t.pos === "pronoun" || (t.v && t.v.person === 1 && t.v.tense === "present"));
  const register = hasUsted ? "Formal («usted»): polite, for strangers or elders" : hasTu ? "Informal («tú»): friends, family, partner" : "Neutral: works in most situations";
  const literal = T.map(t => t.en).join(" ");
  const base = {
    es: pb ? pb[1] : es, en: pb ? pb[2] : "", enSource: pb ? "phrasebook" : "pending", literal, register, breakdown: bd,
    pattern: pb ? "Everyday phrase" : name, patternNorm: "", formula: pb ? "" : p.formula,
    explain: pb ? pb[3] : p.explain, examples: pb ? [] : examples.map(x => ({ es: x[0], en: x[1] })), vocab: vocab.slice(0, 6),
    when: pb ? "A very common phrase you'll hear all the time." : p.when,
    replies: rep(pb ? pb[4] : replies), tip: (!pb && p.tip && hashStr(text) % 2 === 0) ? p.tip : GEN_TIPS[hashStr(text) % GEN_TIPS.length],
    also: pb ? [] : also, unsure: unknown > 0, unknownCount: unknown
  };
  if (pb) { base.pattern = (matched[0] && matched[0].id !== "fallback") ? matched[0].name : "Everyday phrase"; base.formula = (matched[0] && matched[0].id !== "fallback") ? matched[0].formula : ""; base.examples = (matched[0] && matched[0].id !== "fallback" && matched[0].examples && matched[0].id !== "qword") ? matched[0].examples.map(x => ({ es: x[0], en: x[1] })) : []; base.also = []; if (matched[0] && matched[0].id === "qword") { base.pattern = "Everyday phrase"; base.formula = ""; } base.explain = pb[3]; }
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

const Tutor = { analyze, analyzeSync, addWord, loadCustom, custom, norm: P };
root.Tutor = Tutor;
if (typeof module !== "undefined" && module.exports) module.exports = Tutor;
})(typeof window !== "undefined" ? window : globalThis);
