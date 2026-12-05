/* Hablemos grammar lessons. Each pattern is a mini-lesson:
   name, formula, idea (the plain-English point), steps (how to build it), watch (the common mistake),
   examples, drill (a try-it exercise), when, replies and a tip.
   The first pattern whose test() passes becomes the main lesson; the next two are listed as "also in this phrase".
   Add or edit lessons here. */
(function (root) {
"use strict";

function make(H) {
  const { anyV, isInf, has, FEEL, REFL } = H;
  const at = (T, i) => T[i] || {};
  const adjAfter = (T, i) => T[i + 1] && (T[i + 1].pos === "adjective" || ((T[i + 1].s === "muy" || T[i + 1].s === "tan" || T[i + 1].s === "mas" || T[i + 1].s === "menos") && T[i + 2] && T[i + 2].pos === "adjective"));
  const LIKE = new Set(["gustar", "encantar", "importar", "doler", "faltar", "parecer", "molestar", "interesar", "fascinar", "provocar", "antojar"]);
  const MODAL = new Set(["necesitar", "deber", "preferir", "desear", "saber", "pensar", "intentar", "decidir", "esperar", "lograr", "prometer", "permitir", "odiar", "amar"]);
  const A_INF = new Set(["empezar", "comenzar", "aprender", "ayudar", "volver", "venir", "enseñar", "invitar", "llegar"]);
  const IND = new Set(["me", "te", "le", "nos", "les"]);
  const REFLV = new Set(["levantar", "despertar", "acostar", "sentar", "duchar", "bañar", "vestir", "llamar", "ir", "quedar", "sentir", "preocupar", "divertir", "cuidar", "acordar", "olvidar", "mudar", "casar", "peinar", "lavar", "poner", "quitar", "dormir", "reunir", "enojar", "cansar", "maquillar", "parecer", "llevar", "portar", "ocupar", "encontrar", "alegrar", "sorprender", "equivocar", "demorar", "tardar", "robar", "fijar", "comer", "tomar", "caer"]);
  const GIVE = new Set(["dar", "decir", "regalar", "mandar", "enviar", "traer", "prestar", "pasar", "escribir", "preguntar", "contar", "ofrecer", "colaborar", "ayudar", "comprar", "llevar", "mostrar", "enseñar", "cobrar", "servir", "vender", "pedir", "explicar", "cocinar", "recomendar", "llamar", "gustar"]);
  const TIME_UNITS = /^(anos|años|meses|dias|semanas|horas|minutos|rato|tiempo)$/;
  const LOC = new Set(["en", "aqui", "alli", "ahi", "alla", "aca", "cerca", "lejos", "a la derecha", "a la izquierda", "al lado de", "enfrente de", "dentro de", "fuera de", "cerca de", "lejos de", "detras de", "delante de", "debajo de", "encima de", "arriba", "abajo", "afuera", "adentro", "junto a"]);

  const P = [];
  const add = p => P.push(p);

  add({ id: "perfect", name: "haber + participle (have done…)", formula: "he / has / ha / hemos / han + verb + -ado / -ido",
    test: T => anyV(T, (x, i) => x.inf === "haber" && x.tense === "present" && T[i + 1] && T[i + 1].v && T[i + 1].v.tense === "participle"),
    idea: "The present perfect says what you have done, usually recently or in a period of time that isn't over. It has two parts: a form of «haber» (the helper) and the past participle.",
    steps: ["Pick «haber» for the person: he, has, ha, hemos, han.", "Turn the action verb into its participle: -ar becomes -ado, -er/-ir becomes -ido.", "Keep the two together. «Nunca he comido eso», not «he nunca comido»."],
    watch: "«Haber» is only the helper. To say you have (own) something you still use «tener». And the participle stays in the -o form here, whatever the subject.",
    examples: [["He comido ya.", "I've already eaten."], ["¿Has visto mi celular?", "Have you seen my phone?"], ["Hemos hablado mucho.", "We've talked a lot."]],
    drill: { q: "Say “I have finished” (terminar).", a: "He terminado." }, when: "Experiences and news: what has happened so far.",
    replies: [["¿De verdad?", "Really?", ""], ["¡Qué bien!", "How nice!", ""], ["Cuéntame más.", "Tell me more.", "cuéntame = tell me"]], tip: "Think have + -ed: he hablado = I have spoken." });

  add({ id: "ir_a", name: "ir a + infinitive (going to…)", formula: "voy / vas / va / vamos / van + a + verb",
    test: T => anyV(T, (x, i) => x.inf === "ir" && x.tense === "present" && T[i + 1] && T[i + 1].s === "a" && isInf(T, i + 2)),
    idea: "This is how everyday Spanish talks about plans. It works like English «going to»: a form of «ir» (to go), the little word «a», then any verb in its basic form.",
    steps: ["Choose «ir» for who is going: voy, vas, va, vamos, van.", "Add the little word «a».", "Add the action in its basic form (the infinitive). It never changes."],
    watch: "Only «ir» changes. Say «voy a comer», not «voy a como». And don't skip the «a».",
    examples: [["Voy a comer.", "I'm going to eat."], ["Vamos a bailar.", "We're going to dance."], ["¿Vas a venir?", "Are you going to come?"]],
    drill: { q: "Say “We're going to dance”.", a: "Vamos a bailar." }, when: "Plans and what's about to happen.",
    replies: [["¡Qué buen plan!", "What a good plan!", "qué + adjective = how…!"], ["¿A qué hora?", "At what time?", "A natural follow-up"], ["Yo también voy a ir.", "I'm going to go too.", "Same pattern, your turn"]],
    tip: "Once you know «voy a + verb», you can talk about the future with every verb you ever learn." });

  add({ id: "ir_place", name: "ir a + place (going to…)", formula: "voy / vas / va / vamos / van + a + place",
    test: T => anyV(T, (x, i) => x.inf === "ir" && x.tense === "present" && T[i + 1] && T[i + 1].s === "a" && T[i + 2] && !isInf(T, i + 2)),
    idea: "«Ir» (to go) is followed by «a» and the destination. «A» works like to.",
    steps: ["Conjugate «ir»: voy, vas, va, vamos, van.", "Add «a». With «el» it merges into «al».", "Add the place."],
    watch: "«A + el» always becomes «al»: «voy al parque», never «a el parque».",
    examples: [["Voy a casa.", "I'm going home."], ["Vamos a la playa.", "We're going to the beach."], ["Voy al banco.", "I'm going to the bank."]],
    drill: { q: "Say “I'm going home”.", a: "Voy a casa." }, when: "Saying where you're heading.",
    replies: [["¡Qué bien!", "How nice!", ""], ["¿Puedo ir contigo?", "Can I come with you?", "contigo = with you"], ["¿A qué hora?", "At what time?", ""]],
    tip: "«Ir» is irregular, but it's so common you'll learn it by heart quickly." });

  add({ id: "acabar_de", name: "acabar de + infinitive (just did…)", formula: "acabo / acabas / acaba / acabamos + de + verb",
    test: T => anyV(T, (x, i) => x.inf === "acabar" && T[i + 1] && T[i + 1].s === "de" && isInf(T, i + 2)),
    idea: "«Acabar de» means to have just done something. It looks like finish-of, but it simply means just.",
    steps: ["Use «acabar» in the present: acabo, acabas, acaba, acabamos, acaban.", "Add «de».", "Add the action in its basic form."],
    watch: "Stay in the present: «acabo de llegar» means I just arrived. Don't use the past tense of «acabar».",
    examples: [["Acabo de llegar.", "I just arrived."], ["Acabamos de comer.", "We just ate."], ["Ella acaba de salir.", "She just left."]],
    drill: { q: "Say “I just ate” (comer).", a: "Acabo de comer." }, when: "News that just happened.",
    replies: [["¿De verdad?", "Really?", ""], ["Qué bien.", "Good.", ""], ["Entonces descansa.", "Then rest.", "descansa = rest (command)"]], tip: "Learn this one as a chunk: «acabo de» = I just." });

  add({ id: "a_inf", name: "verb + a + infinitive (start to, learn to…)", formula: "empezar / aprender / ayudar / volver / venir + a + verb",
    test: T => anyV(T, (x, i) => A_INF.has(x.inf) && T[i + 1] && T[i + 1].s === "a" && isInf(T, i + 2)),
    idea: "Some verbs need the little word «a» before the next verb: empezar a, aprender a, ayudar a, volver a, venir a.",
    steps: ["Conjugate the first verb for the person.", "Add «a».", "Add the second verb in its basic form."],
    watch: "Which verbs take «a» has to be learned, so learn them as pairs: «aprender a», «empezar a».",
    examples: [["Aprendo a hablar español.", "I'm learning to speak Spanish."], ["Vuelvo a llamarte.", "I'll call you again."], ["Empezó a llover.", "It started to rain."]],
    drill: { q: "Say “I'm learning to cook”.", a: "Aprendo a cocinar." }, when: "Starting, learning, repeating and helping.",
    replies: [["¡Qué bien!", "How nice!", ""], ["Yo también quiero aprender.", "I want to learn too.", ""], ["¿Y cómo va?", "And how's it going?", ""]], tip: "«Volver a + verb» is a handy way to say again." });

  add({ id: "tener_que", name: "tener que + infinitive (have to…)", formula: "tengo / tienes / tiene + que + verb",
    test: T => anyV(T, (x, i) => x.inf === "tener" && T[i + 1] && T[i + 1].s === "que" && isInf(T, i + 2)),
    idea: "«Tener que» means have to or must. Change «tener» for the person, keep «que», then use the basic form of the action.",
    steps: ["Conjugate «tener»: tengo, tienes, tiene, tenemos, tienen.", "Add the little word «que».", "Add the action in its basic form."],
    watch: "Don't drop «que»: «tengo trabajar» sounds wrong, «tengo que trabajar» sounds right.",
    examples: [["Tengo que trabajar.", "I have to work."], ["Tienes que descansar.", "You have to rest."], ["Tenemos que irnos.", "We have to leave."]],
    drill: { q: "Say “I have to work”.", a: "Tengo que trabajar." }, when: "Obligations, chores and gentle reminders.",
    replies: [["Yo también tengo que trabajar.", "I have to work too.", "yo también = me too"], ["Entiendo.", "I understand.", ""], ["¿Te ayudo?", "Shall I help you?", "te = you (object)"]],
    tip: "In Colombia «me toca + verb» is a friendly alternative." });

  add({ id: "hay_que", name: "hay que + infinitive (one has to…)", formula: "hay que + verb",
    test: T => has(T, (t, i) => t.low === "hay" && T[i + 1] && T[i + 1].s === "que" && isInf(T, i + 2)),
    idea: "«Hay que» says what has to be done in general, with no particular person: one must, we need to.",
    steps: ["Start with «hay» (it never changes).", "Add «que».", "Add the action in its basic form."],
    watch: "It never takes a subject. If you want a person, use «tener que»: «tengo que».",
    examples: [["Hay que descansar.", "We need to rest."], ["Hay que ser paciente.", "You have to be patient."], ["No hay que preocuparse.", "There's no need to worry."]],
    drill: { q: "Say “We have to be patient” using hay que.", a: "Hay que ser pacientes." }, when: "Rules, advice and general truths.",
    replies: [["Tienes razón.", "You're right.", "tener razón = to be right"], ["Sí, es cierto.", "Yes, it's true.", ""], ["Claro.", "Of course.", ""]], tip: "«Hay que» is a short, useful way to give advice." });

  add({ id: "tener_ganas", name: "tener ganas de + infinitive (feel like…)", formula: "tengo / tienes / tiene + ganas de + verb",
    test: T => anyV(T, (x, i) => x.inf === "tener" && ((T[i + 1] && T[i + 1].s === "ganas") || (T[i + 2] && T[i + 2].s === "ganas"))),
    idea: "«Ganas» are urges. «Tengo ganas de…» is I feel like… or I'm in the mood to…",
    steps: ["Conjugate «tener».", "Add «ganas de» (add «muchas» for stronger).", "Add the action in its basic form, or a noun."],
    watch: "It's «ganas de», not «ganas para». And «ganas» stays plural.",
    examples: [["Tengo ganas de comer.", "I feel like eating."], ["Tengo muchas ganas de verte.", "I really want to see you."], ["No tengo ganas de salir.", "I don't feel like going out."]],
    drill: { q: "Say “I feel like dancing”.", a: "Tengo ganas de bailar." }, when: "Moods and cravings.",
    replies: [["Yo también.", "Me too.", ""], ["Vamos, entonces.", "Let's go, then.", ""], ["¿Qué te provoca?", "What do you feel like? (Colombia)", ""]], tip: "«Muchas ganas de verte» is a lovely thing to say to someone you miss." });

  add({ id: "toca", name: "me toca + infinitive (I have to…) · Colombia", formula: "me / te / le / nos / les + toca + verb",
    test: T => T.some((t, i) => t.v && t.v.inf === "tocar" && t.v.person === 2 && at(T, i - 1).pos === "pronoun" && IND.has(at(T, i - 1).low) && isInf(T, i + 1)),
    idea: "In Colombia «tocar» is a very common way to say you have to do something because the situation requires it. It's softer than «tener que».",
    steps: ["Choose the person pronoun: me, te, le, nos, les.", "Add «toca» (it never changes).", "Add the action in its basic form."],
    watch: "«Toca» doesn't change with the person; the little pronoun does: me toca, te toca, nos toca.",
    examples: [["Me toca madrugar mañana.", "I have to get up early tomorrow."], ["Nos toca esperar.", "We have to wait."], ["¿Te toca trabajar hoy?", "Do you have to work today?"]],
    drill: { q: "Say “We have to wait” the Colombian way.", a: "Nos toca esperar." }, when: "Everyday obligations in Colombian speech.",
    replies: [["Ay, qué pena.", "Oh, I'm sorry.", ""], ["Listo, nos vemos.", "OK, see you.", ""], ["Entiendo.", "I understand.", ""]], tip: "Listen for «me toca». You'll hear it all the time in Colombia." });

  add({ id: "querer_inf", name: "querer + infinitive (want to…)", formula: "quiero / quieres / quiere + verb",
    test: T => anyV(T, (x, i) => x.inf === "querer" && x.tense === "present" && isInf(T, i + 1)),
    idea: "«Querer» (to want) is followed directly by a verb in its basic form. It's one of the most useful sentence-starters you can have.",
    steps: ["Conjugate «querer»: quiero, quieres, quiere, queremos, quieren.", "Add the action in its basic form. No extra little word is needed."],
    watch: "The e becomes ie in most forms, but not in «queremos». And don't add «que»: «quiero comer», not «quiero que comer».",
    examples: [["Quiero comer.", "I want to eat."], ["¿Quieres venir?", "Do you want to come?"], ["Queremos viajar.", "We want to travel."]],
    drill: { q: "Say “I want to rest”.", a: "Quiero descansar." }, when: "Saying what you want, or inviting someone.",
    replies: [["Sí, quiero.", "Yes, I want to.", ""], ["No, gracias.", "No, thank you.", "Polite decline"], ["Yo también quiero.", "I want to too.", ""]], tip: "«Quiero + verb» is a great starter. Use it every day." });

  add({ id: "poder_inf", name: "poder + infinitive (can / able to…)", formula: "puedo / puedes / puede + verb",
    test: T => anyV(T, (x, i) => x.inf === "poder" && x.tense === "present" && isInf(T, i + 1)),
    idea: "«Poder» (to be able to) works like «querer»: change it for the person, then add the next verb in its basic form. «¿Puedes…?» is the standard polite request.",
    steps: ["Conjugate «poder»: puedo, puedes, puede, podemos, pueden.", "Add the action in its basic form."],
    watch: "The o becomes ue in most forms, but not in «podemos». To ask a favor, use «¿Puedes ayudarme?».",
    examples: [["¿Puedes ayudarme?", "Can you help me?"], ["Puedo hablar un poco.", "I can speak a little."], ["¿Podemos hablar?", "Can we talk?"]],
    drill: { q: "Say “Can you help me?”.", a: "¿Puedes ayudarme?" }, when: "Requests, permission and ability.",
    replies: [["Sí, claro.", "Yes, of course.", ""], ["No puedo ahora.", "I can't right now.", "no + verb makes it negative"], ["Un momento, por favor.", "One moment, please.", ""]], tip: "Add «por favor» to any request and it sounds friendly." });

  add({ id: "modal_inf", name: "necesitar / deber / preferir + infinitive", formula: "necesito / debo / prefiero + verb",
    test: T => anyV(T, (x, i) => MODAL.has(x.inf) && x.tense !== "infinitive" && isInf(T, i + 1)),
    idea: "Some verbs open the door to a second verb. The first one changes for the person and the second one stays in the basic form.",
    steps: ["Conjugate the first verb: necesito, debo, prefiero, sé, pienso…", "Add the second verb in its basic form."],
    watch: "Two verbs in a row is normal in Spanish. The second never changes.",
    examples: [["Necesito descansar.", "I need to rest."], ["Prefiero caminar.", "I prefer to walk."], ["Pienso viajar en diciembre.", "I plan to travel in December."]],
    drill: { q: "Say “I need to sleep”.", a: "Necesito dormir." }, when: "Needs, preferences, plans and advice.",
    replies: [["Yo también.", "Me too.", ""], ["Claro, entiendo.", "Of course, I understand.", ""], ["¿Por qué?", "Why?", ""]], tip: "Two verbs in a row: change the first, leave the second." });

  add({ id: "seguir_ger", name: "seguir / llevar + -ando / -iendo", formula: "sigo + -ando / -iendo · llevo + time + -ando",
    test: T => anyV(T, (x, i) => (x.inf === "seguir" || x.inf === "llevar") && T.slice(i + 1, i + 4).some(t => t.v && t.v.tense === "gerund")),
    idea: "«Seguir» + -ing means keep doing something. «Llevar» + a time + -ing says how long you've been doing something.",
    steps: ["Use «seguir» or «llevar» in the present.", "For «llevar», add the time: dos años.", "Add the -ing form of the action (-ando or -iendo)."],
    watch: "In Spanish you say «llevo dos años estudiando», using the present, not a past form.",
    examples: [["Sigo estudiando.", "I'm still studying."], ["Llevo dos meses aprendiendo español.", "I've been learning Spanish for two months."], ["Siguen trabajando.", "They keep working."]],
    drill: { q: "Say “I'm still studying”.", a: "Sigo estudiando." }, when: "Ongoing actions and how long they've lasted.",
    replies: [["¡Qué bien!", "How nice!", ""], ["¿Y cómo va?", "And how's it going?", ""]], tip: "«Llevo + time + -ando» is a very natural way to talk about your progress." });

  add({ id: "estar_ger", name: "estar + -ando / -iendo (doing right now)", formula: "estoy / estás / está + stem + -ando (-ar) or -iendo (-er / -ir)",
    test: T => anyV(T, (x, i) => x.inf === "estar" && T[i + 1] && T[i + 1].v && T[i + 1].v.tense === "gerund"),
    idea: "To say what is happening right now, use «estar» plus the -ing form of the verb.",
    steps: ["Conjugate «estar»: estoy, estás, está, estamos, están.", "Take the action verb and remove -ar, -er or -ir.", "Add -ando for -ar verbs, or -iendo for -er and -ir verbs."],
    watch: "Use it mainly for what's happening now. For habits use the plain present: «trabajo en Bogotá». A few gerunds are irregular: leyendo, durmiendo, diciendo, pidiendo.",
    examples: [["Estoy cocinando.", "I'm cooking."], ["Estamos comiendo.", "We're eating."], ["¿Qué estás haciendo?", "What are you doing?"]],
    drill: { q: "Say “I'm cooking”.", a: "Estoy cocinando." }, when: "What's going on at this very moment.",
    replies: [["Estoy descansando.", "I'm resting.", "Same pattern for your answer"], ["No estoy haciendo nada.", "I'm not doing anything.", "no goes before estar"], ["¿Y tú?", "And you?", ""]], tip: "-ando for -ar verbs, -iendo for the rest. Just two endings to learn." });

  add({ id: "gustar", name: "gustar & friends (it pleases me)", formula: "me / te / le / nos / les + gusta (one thing) · gustan (several things)",
    test: T => T.some((t, i) => t.v && LIKE.has(t.v.inf) && (t.v.person === 2 || t.v.person === 5) && at(T, i - 1).pos === "pronoun" && IND.has(at(T, i - 1).low)),
    idea: "Spanish doesn't say I like it, it says it pleases me. The thing you like is the subject of the sentence, so the verb matches that thing, not you.",
    steps: ["Start with who feels it: me, te, le, nos, les.", "Use «gusta» for one thing or an action, and «gustan» for several things.", "Add the thing you like, usually with its article: el café, los gatos."],
    watch: "The verb agrees with the thing: «me gustan los gatos» (cats are plural). Don't say «yo gusto». The same pattern works for encantar, doler, faltar, importar and, in Colombia, provocar and antojar.",
    examples: [["Me gusta el café.", "I like coffee."], ["Me gustan los gatos.", "I like cats."], ["¿Te gusta bailar?", "Do you like to dance?"], ["¿Te provoca un tinto?", "Do you feel like a coffee? (Colombia)"]],
    drill: { q: "Say “I like coffee”.", a: "Me gusta el café." }, when: "Likes, dislikes, tastes, aches and cravings.",
    replies: [["¡A mí también!", "Me too!", "a mí también = me too (for likes)"], ["Me gusta mucho.", "I like it a lot.", "mucho = a lot"], ["No me gusta.", "I don't like it.", "no goes before me"]], tip: "Ask yourself: one thing or many? That decides «gusta» or «gustan»." });

  add({ id: "llamarse", name: "me llamo… (my name is…)", formula: "me llamo / te llamas / se llama + name",
    test: T => T.some((t, i) => t.low && REFL.has(t.low) && T[i + 1] && T[i + 1].v && T[i + 1].v.inf === "llamar"),
    idea: "Literally this means I call myself. «Me» is a reflexive pronoun: the action comes back to the person doing it.",
    steps: ["Choose the pronoun: me, te, se, nos.", "Conjugate «llamar» for the same person: llamo, llamas, llama.", "Add the name."],
    watch: "Don't say «yo soy llamo». «Me llamo» is a complete way to say my name is.",
    examples: [["Me llamo Ana.", "My name is Ana."], ["¿Cómo te llamas?", "What's your name?"], ["Se llama Carlos.", "His name is Carlos."]],
    drill: { q: "Say “My name is Ana”.", a: "Me llamo Ana." }, when: "Introductions.",
    replies: [["Mucho gusto.", "Nice to meet you.", ""], ["Encantada.", "Pleased to meet you.", "Encantado if you're male"], ["Me llamo ___.", "My name is ___.", "Add your name"]], tip: "Reflexive verbs like this one show up for daily routines too: me levanto, me despierto." });

  add({ id: "io", name: "me / te / le + verb (to me, to you, for him)", formula: "me / te / le / nos / les + verb + thing",
    test: T => T.some((t, i) => t.pos === "pronoun" && IND.has(t.low) && T[i + 1] && T[i + 1].v && T[i + 1].v.tense !== "infinitive" && GIVE.has(T[i + 1].v.inf) && !LIKE.has(T[i + 1].v.inf)),
    idea: "A small pronoun before the verb says who receives the action: me (to me), te (to you), le (to him / her / you formal), nos (to us), les (to them). Spanish uses it all the time with giving, telling, helping and asking.",
    steps: ["Pick who receives it: me, te, le, nos, les.", "Put it right before the verb.", "Conjugate the verb for who is doing it. Then add the thing."],
    watch: "In English you can say «give me coffee» and «give coffee to me». Spanish puts the pronoun in front of the verb either way: «me da café». In Colombia «¿Me regala…?» is a polite way to ask for something.",
    examples: [["Me das un café.", "You give me a coffee."], ["Te digo la verdad.", "I tell you the truth."], ["¿Me colabora con esto?", "Could you help me with this? (Colombia)"], ["Le mando un mensaje.", "I'll send him / her a message."]],
    drill: { q: "Say “Can you give me water?” the polite Colombian way (regalar).", a: "¿Me regala agua?" }, when: "Asking for things, telling and helping.",
    replies: [["Claro, con gusto.", "Sure, gladly.", ""], ["Enseguida.", "Right away.", "Colombian for right away"], ["Un momento, por favor.", "One moment, please.", ""]], tip: "«¿Me regala…?» sounds friendlier than «¿Me da…?» in Colombia." });

  add({ id: "reflexive", name: "reflexive verbs (me levanto, se despierta)", formula: "me / te / se / nos / se + verb",
    test: T => T.some((t, i) => t.pos === "pronoun" && REFL.has(t.low) && T[i + 1] && T[i + 1].v && T[i + 1].v.tense !== "infinitive" && REFLV.has(T[i + 1].v.inf)),
    idea: "Reflexive verbs describe actions you do to yourself: getting up, waking up, sitting down. A small pronoun shows who the action comes back to.",
    steps: ["Pick the pronoun that matches the person: me, te, se, nos, se.", "Conjugate the verb for the same person.", "Put the pronoun right before the verb."],
    watch: "Both parts must agree: «me levanto», not «te levanto». With an infinitive the pronoun attaches: «quiero levantarme».",
    examples: [["Me levanto temprano.", "I get up early."], ["Se despierta a las seis.", "He/She wakes up at six."], ["Nos vamos mañana.", "We're leaving tomorrow."]],
    drill: { q: "Say “I get up early”.", a: "Me levanto temprano." }, when: "Daily routines and feelings.",
    replies: [["Yo también.", "Me too.", ""], ["¡Qué temprano!", "How early!", ""], ["Entiendo.", "I understand.", ""]], tip: "Reflexive verbs are all about yourself: me, te, se." });

  add({ id: "tener_age", name: "tener + number + años (age)", formula: "tengo / tienes / tiene + number + años",
    test: T => anyV(T, (x, i) => x.inf === "tener" && T[i + 1] && T[i + 1].pos === "number" && T[i + 2] && /^a[nñ]os$/.test(T[i + 2].s)),
    idea: "In Spanish you have years, you don't be years. So age uses «tener», not «ser».",
    steps: ["Conjugate «tener»: tengo, tienes, tiene.", "Add the number.", "Add «años»."],
    watch: "Don't say «soy treinta años». It's «tengo treinta años».",
    examples: [["Tengo treinta años.", "I'm thirty years old."], ["¿Cuántos años tienes?", "How old are you?"], ["Mi mamá tiene cincuenta años.", "My mom is fifty."]],
    drill: { q: "Say “I'm thirty years old”.", a: "Tengo treinta años." }, when: "Talking about age.",
    replies: [["Tengo ___ años.", "I'm ___ years old.", "Fill in the number"], ["¿Y tú?", "And you?", ""]], tip: "Say it aloud with your own number a few times." });

  add({ id: "tener_feel", name: "tener + feeling (hungry, thirsty, cold…)", formula: "tengo / tienes / tiene + hambre · sed · frío · calor · sueño · miedo · prisa",
    test: T => anyV(T, (x, i) => x.inf === "tener" && ((T[i + 1] && FEEL.has(T[i + 1].s)) || (T[i + 2] && FEEL.has(T[i + 2].s)))),
    idea: "English says I am hungry. Spanish says I have hunger. Use «tener» with the noun for the feeling.",
    steps: ["Conjugate «tener».", "Add the feeling noun: hambre, sed, frío, calor, sueño, miedo, prisa, razón, suerte.", "To intensify, add «mucho/mucha» before the noun."],
    watch: "Don't use «estar»: «estoy hambre» is wrong. And use mucho/mucha (not «muy»): «tengo mucha hambre».",
    examples: [["Tengo hambre.", "I'm hungry."], ["Tienes razón.", "You're right."], ["Tenemos prisa.", "We're in a hurry."]],
    drill: { q: "Say “I'm very thirsty”.", a: "Tengo mucha sed." }, when: "Hunger, thirst, temperature, tiredness, fear and being right.",
    replies: [["Yo también tengo hambre.", "I'm hungry too.", ""], ["Vamos a comer.", "Let's eat.", "vamos a = let's"], ["¿Quieres algo?", "Do you want something?", ""]], tip: "«Tengo mucha hambre» is stronger than «tengo hambre»." });

  add({ id: "weather", name: "hace + weather (it's hot, cold, sunny…)", formula: "hace + calor · frío · sol · viento · buen / mal tiempo",
    test: T => anyV(T, (x, i) => x.inf === "hacer" && x.tense === "present" && x.person === 2 && (T.slice(i + 1, i + 3).some(y => /^(calor|frio|sol|viento|fresco|buen|mal)$/.test(y.s)))),
    idea: "Weather in Spanish uses «hacer»: it makes cold, it makes heat. Rain and snow use their own verbs: «llueve», «nieva».",
    steps: ["Use «hace» (it never changes).", "Add the weather noun: calor, frío, sol, viento.", "For intensity use «mucho»: hace mucho calor."],
    watch: "Don't use «estar» or «ser» for weather: «es calor» is wrong. «Hace calor».",
    examples: [["Hace calor.", "It's hot."], ["Hace mucho frío en Bogotá.", "It's very cold in Bogotá."], ["Hoy hace sol.", "It's sunny today."]],
    drill: { q: "Say “It's very hot”.", a: "Hace mucho calor." }, when: "Talking about the weather.",
    replies: [["Sí, mucho calor.", "Yes, very hot.", ""], ["Qué rico el sol.", "How nice the sun is.", ""], ["Ponte una chaqueta.", "Put on a jacket.", ""]], tip: "Bogotá is cold and the coast is hot. You'll use both." });

  add({ id: "hace_ago", name: "hace + time (… ago)", formula: "hace + time period (hace dos años = two years ago)",
    test: T => T.some((t, i) => t.v && t.v.inf === "hacer" && t.v.person === 2 && T[i + 1] && (T[i + 1].pos === "number" || /^(un|una)$/.test(T[i + 1].s)) && T[i + 2] && TIME_UNITS.test(T[i + 2].s)),
    idea: "To say how long ago something happened, put «hace» before the time: «hace dos años» means two years ago.",
    steps: ["Start with «hace» (it never changes).", "Add the amount of time.", "Combine with a past action."],
    watch: "«Hace» goes first (or last): «Llegué hace una hora», not «llegué una hora hace».",
    examples: [["Llegué hace una hora.", "I arrived an hour ago."], ["Hace dos años vivía en Medellín.", "Two years ago I lived in Medellín."], ["Nos conocimos hace un mes.", "We met a month ago."]],
    drill: { q: "Say “I arrived two hours ago”.", a: "Llegué hace dos horas." }, when: "Saying when something happened.",
    replies: [["¡Qué rápido pasa el tiempo!", "Time flies!", ""], ["¿De verdad?", "Really?", ""]], tip: "«Hace + time» is a quick way to place things in the past." });

  add({ id: "hay", name: "hay (there is / there are)", formula: "hay + thing(s)",
    test: T => T.some(t => t.low === "hay" || t.low === "había"),
    idea: "«Hay» covers both there is and there are. It never changes between singular and plural.",
    steps: ["Say «hay».", "Add what exists: una mesa, tres libros.", "For no: «no hay»."],
    watch: "Don't say «hay» + «es». «Hay» already means there is. And «había» is there was.",
    examples: [["Hay una mesa.", "There is a table."], ["¿Hay leche?", "Is there milk?"], ["No hay problema.", "There's no problem."]],
    drill: { q: "Say “There are three books”.", a: "Hay tres libros." }, when: "Saying that something exists or is available.",
    replies: [["Sí, hay.", "Yes, there is.", ""], ["No hay.", "There isn't any.", ""], ["No sé.", "I don't know.", ""]], tip: "One word for two English phrases. Easy win." });

  add({ id: "cmd", name: "Commands (imperative)", formula: "tú: habla · usted: hable · negative: no hables",
    test: T => T.some(t => t.v && (t.v.tense === "imperative" || t.v.cmd)),
    idea: "To tell someone to do something, Spanish uses the imperative. For «tú» it looks like the él/ella form: «habla», «come», «escribe». For «usted» and for «no» commands it uses the opposite vowel.",
    steps: ["For tú, take the present tense él/ella form: hablas → habla.", "For usted, use the opposite vowel: -ar verbs end in -e (hable), -er/-ir verbs in -a (coma).", "For «no» commands use tú + opposite vowel: no hables, no comas."],
    watch: "A few are irregular: di, haz, ve, ven, pon, sal, sé, ten. And pronouns attach to the end of positive commands (dime, dámelo, espérame) but go before in negatives (no me digas).",
    examples: [["Mira esto.", "Look at this."], ["Dime la verdad.", "Tell me the truth."], ["No te preocupes.", "Don't worry."], ["Siga no más.", "Come on in. (Colombia)"]],
    drill: { q: "Say “Wait for me” (esperar + me).", a: "Espérame." }, when: "Requests, invitations, instructions and advice.",
    replies: [["Claro.", "Of course.", ""], ["Listo.", "OK.", "listo = OK (Colombia)"], ["Un momento.", "One moment.", ""]], tip: "Add «por favor» to make any command friendly." });

  add({ id: "subj", name: "que + subjunctive (wishes & hopes)", formula: "(espero / quiero / ojalá) que + opposite-vowel form",
    test: T => T.some(t => t.v && t.v.tense === "subjunctive" && !t.v.cmd),
    idea: "The subjunctive is the mood of wishes, hopes and requests that involve someone else. It shows up after «que», «ojalá», «espero que» and «quiero que», and in blessings like «que descanses».",
    steps: ["Spot the trigger: que, ojalá, espero que, quiero que.", "Start from the yo present form (hablo, como).", "Swap the last vowel: -o becomes -e (for -ar verbs) or -a (for -er/-ir verbs), then add the person ending: hables, comas."],
    watch: "Use it when the subject changes: «quiero comer» (I eat) but «quiero que comas» (you eat). If there's one subject, use the infinitive.",
    examples: [["Que descanses.", "Rest well. (may you rest)"], ["Espero que tengas un buen día.", "I hope you have a good day."], ["Quiero que vengas conmigo.", "I want you to come with me."], ["Ojalá llueva.", "I hope it rains."]],
    drill: { q: "Say “I hope you rest” (descansar).", a: "Espero que descanses." }, when: "Blessings, hopes, requests and goodbyes.",
    replies: [["Igualmente.", "You too.", ""], ["Gracias, qué amable.", "Thanks, how kind.", ""], ["Ojalá.", "I hope so.", ""]], tip: "Learn «que descanses», «que te vaya bien» and «que tengas un buen día» as chunks." });

  add({ id: "conditional", name: "Conditional (would…)", formula: "infinitive + ía · ías · ía · íamos · ían",
    test: T => anyV(T, v => v.tense === "conditional"),
    idea: "The conditional says what would happen, and it's the polite way to ask for things: «me gustaría» (I'd like), «podrías» (could you). It's built on the whole infinitive.",
    steps: ["Take the whole infinitive: hablar, comer, vivir.", "Add -ía, -ías, -ía, -íamos, -ían.", "Some verbs have a shorter stem: tendr-, podr-, har-, dir-, vendr-, querr-."],
    watch: "Don't drop any letters from the infinitive (except for the irregular ones above): «hablaría», not «hablería».",
    examples: [["Me gustaría viajar a Cartagena.", "I would like to travel to Cartagena."], ["¿Podrías ayudarme?", "Could you help me?"], ["Comería ahora mismo.", "I would eat right now."]],
    drill: { q: "Say “I would like a coffee” (gustaría).", a: "Me gustaría un café." }, when: "Polite requests, wishes and hypotheticals.",
    replies: [["Claro.", "Of course.", ""], ["Con mucho gusto.", "With pleasure.", ""], ["¿Por qué no?", "Why not?", ""]], tip: "«Me gustaría» and «podrías» make you sound polite instantly." });

  add({ id: "comparison", name: "Comparisons (más… que, tan… como)", formula: "más / menos + adjective + que · tan + adjective + como",
    test: T => T.some((t, i) => (t.s === "mas" || t.s === "menos") && T.slice(i + 1, i + 5).some(x => x.s === "que")) || T.some((t, i) => t.s === "tan" && T.slice(i + 1, i + 4).some(x => x.s === "como")) || T.some((t, i) => (t.s === "mejor" || t.s === "peor") && T.slice(i + 1, i + 4).some(x => x.s === "que")),
    idea: "To compare, use «más» (more) or «menos» (less) before the adjective, then «que» for than. For equal things use «tan… como».",
    steps: ["Choose «más» or «menos» (or «tan» for equal).", "Add the adjective.", "Add «que» (than) or «como» (as), then what you compare."],
    watch: "«Mejor» (better) and «peor» (worse) already mean more good and more bad. Don't say «más mejor».",
    examples: [["Ella es más alta que yo.", "She is taller than me."], ["Esto es tan fácil como parece.", "This is as easy as it looks."], ["Hoy hace más calor que ayer.", "It's hotter today than yesterday."]],
    drill: { q: "Say “He is taller than me”.", a: "Él es más alto que yo." }, when: "Comparing people, places and things.",
    replies: [["Tienes razón.", "You're right.", ""], ["¿De verdad?", "Really?", ""]], tip: "«Más… que» is the pattern to learn first." });

  add({ id: "superlative", name: "el / la más + adjective (the most…)", formula: "el / la / los / las + más + adjective",
    test: T => T.some((t, i) => t.pos === "article" && (T[i + 1] && (T[i + 1].s === "mas" || T[i + 1].s === "menos") && T[i + 2] && T[i + 2].pos === "adjective") || (t.pos === "article" && T[i + 1] && T[i + 1].pos === "noun" && T[i + 2] && (T[i + 2].s === "mas" || T[i + 2].s === "menos") && T[i + 3] && T[i + 3].pos === "adjective")),
    idea: "To say the most or the least, put the article before «más» or «menos» and the adjective after.",
    steps: ["Start with the article: el, la, los, las.", "Add «más» or «menos».", "Add the adjective. If a noun is named, it goes before «más»."],
    watch: "Say «el mejor» for the best, and «la más bonita» for the prettiest.",
    examples: [["Es la ciudad más bonita.", "It's the prettiest city."], ["Es el mejor café.", "It's the best coffee."], ["Eres la persona más amable.", "You're the kindest person."]],
    drill: { q: "Say “It's the best day”.", a: "Es el mejor día." }, when: "Praising and ranking.",
    replies: [["Gracias.", "Thank you.", ""], ["¡Qué amable!", "How kind!", ""]], tip: "Learn «el mejor» and «el peor» first." });

  add({ id: "negation", name: "no + verb (negatives)", formula: "no + verb · no + verb + nada / nunca / nadie",
    test: T => T.some((t, i) => t.s === "no" && T[i + 1] && T[i + 1].v) || T.some((t, i) => t.s === "no" && T[i + 1] && T[i + 1].pos === "pronoun" && T[i + 2] && T[i + 2].v) || T.some(t => /^(nunca|nada|nadie|jamas|tampoco|ninguno|ninguna)$/.test(t.s) && t.pos !== "unknown" && t.s !== "nada") ,
    idea: "To make a sentence negative, put «no» right before the verb. Spanish loves stacking negatives, so «no tengo nada» (I don't have anything) really has two negatives.",
    steps: ["Say «no» directly before the verb (and before any little pronoun).", "Add more negatives if you like: nada, nunca, nadie, tampoco.", "No helper verb is needed. There's no «do not»."],
    watch: "Double negatives are correct: «no hay nadie», «no quiero nada». Don't translate «don't». «No quiero» = I don't want.",
    examples: [["No tengo hambre.", "I'm not hungry."], ["No hay nadie.", "There's nobody."], ["Nunca he ido a Medellín.", "I've never been to Medellín."]],
    drill: { q: "Say “I don't want anything”.", a: "No quiero nada." }, when: "Saying no, refusing and denying.",
    replies: [["Entiendo.", "I understand.", ""], ["Está bien.", "That's fine.", ""], ["¿Por qué no?", "Why not?", ""]], tip: "«No» + verb is all you need to say no." });

  add({ id: "obj_pron", name: "object pronouns (lo, la, le, me, te)", formula: "pronoun + verb · verb + pronoun (infinitive, -ando, commands)",
    test: T => T.some((t, i) => t.pos === "pronoun" && /^(lo|la|los|las|le|les)$/.test(t.low) && T[i + 1] && T[i + 1].v) || T.some(t => t.clitic),
    idea: "Pronouns replace nouns you've already mentioned. They go before the conjugated verb, or attach to the end of an infinitive, an -ing form or a command. «Lo / la» is the thing; «le» is to whom.",
    steps: ["Find the thing: «la cuenta».", "Swap it for «lo / la / los / las» to match gender and number: «la veo».", "Place it before the verb, or attach it to the end: «quiero verla»."],
    watch: "«Le» and «les» turn into «se» before «lo / la»: «se lo digo», not «le lo digo». And when you attach to an infinitive, nothing in the spelling changes: «ayudarme».",
    examples: [["Lo veo mañana.", "I'll see him/it tomorrow."], ["Te lo prometo.", "I promise you."], ["¿Puedes ayudarme?", "Can you help me?"]],
    drill: { q: "Say “I see her” (ver).", a: "La veo." }, when: "Anytime you don't want to repeat a noun.",
    replies: [["Claro.", "Of course.", ""], ["Gracias.", "Thank you.", ""]], tip: "Pronouns are small, but they're everywhere in real Spanish." });

  add({ id: "saber_conocer", name: "saber vs conocer (to know)", formula: "saber = facts and skills · conocer = people and places",
    test: T => anyV(T, v => (v.inf === "saber" || v.inf === "conocer") && v.tense === "present"),
    idea: "Spanish has two verbs for to know. «Saber» is for facts, information and skills. «Conocer» is for being familiar with people, places and things.",
    steps: ["Facts or how-to? Use «saber»: sé, sabes, sabe.", "People or places? Use «conocer»: conozco, conoces, conoce.", "For skills, add an infinitive: «sé bailar»."],
    watch: "«Sé» (I know) has an accent; «se» without it is a different word. And «conozco» is the odd yo form.",
    examples: [["No sé.", "I don't know."], ["Sé bailar salsa.", "I know how to dance salsa."], ["Conozco Cartagena.", "I know Cartagena."], ["¿Conoces a mi hermana?", "Do you know my sister?"]],
    drill: { q: "Say “I know Bogotá”.", a: "Conozco Bogotá." }, when: "Knowledge, skills and familiarity.",
    replies: [["Yo también.", "Me too.", ""], ["No lo sabía.", "I didn't know that.", ""]], tip: "Facts and skills: saber. People and places: conocer." });

  add({ id: "ser_time", name: "ser + time (son las…)", formula: "es la una · son las + number",
    test: T => anyV(T, (x, i) => x.inf === "ser" && x.tense === "present" && T[i + 1] && /^(la|las)$/.test(T[i + 1].s) && T[i + 2] && T[i + 2].pos === "number"),
    idea: "Telling the time uses «ser»: «es la una» for one o'clock, and «son las» for every other hour.",
    steps: ["For one o'clock say «es la una».", "For all others say «son las» + the number: son las tres.", "Add «y media» for half past, «y cuarto» for quarter past."],
    watch: "«Es la una» is singular, but all other hours are plural: «son las dos».",
    examples: [["Es la una.", "It's one o'clock."], ["Son las tres y media.", "It's half past three."], ["Son las ocho.", "It's eight o'clock."]],
    drill: { q: "Say “It's three o'clock”.", a: "Son las tres." }, when: "Telling the time.",
    replies: [["Gracias.", "Thank you.", ""], ["Ya es tarde.", "It's already late.", ""]], tip: "Hour 1 is singular; all others are plural." });

  add({ id: "ser_de", name: "ser de (origin, owner, material)", formula: "soy / eres / es de + place · person · material",
    test: T => anyV(T, (x, i) => x.inf === "ser" && x.tense === "present" && T[i + 1] && T[i + 1].s === "de"),
    idea: "«Ser de» tells where someone is from, who owns something, or what it's made of.",
    steps: ["Conjugate «ser»: soy, eres, es.", "Add «de».", "Add the place, owner or material."],
    watch: "Use «ser de» for origin (not «estar de»). «De + el» becomes «del».",
    examples: [["Soy de Canadá.", "I'm from Canada."], ["Es de mi hermano.", "It's my brother's."], ["Es de madera.", "It's made of wood."]],
    drill: { q: "Say “I'm from Canada”.", a: "Soy de Canadá." }, when: "Origins, ownership and materials.",
    replies: [["¡Qué bien!", "How nice!", ""], ["Yo soy de ___.", "I'm from ___.", ""]], tip: "«Soy de» is one of the first phrases to master." });

  add({ id: "quedar_loc", name: "quedar + place (where it is) · Colombia", formula: "queda + en / cerca de / lejos de / a + place",
    test: T => anyV(T, (x, i) => x.inf === "quedar" && x.tense === "present" && x.person === 2 && ((T[i + 1] && LOC.has(T[i + 1].s)) || T.some(t => t.s === "donde"))),
    idea: "In Colombia «quedar» is the everyday verb for where something is located. It's what you ask and hear when you're finding your way.",
    steps: ["Use «queda» for one place or «quedan» for several.", "Add the location: en, cerca de, lejos de, a dos cuadras.", "To ask: «¿Dónde queda…?»."],
    watch: "It describes fixed locations: «queda cerca». For where a person is right now use «estar».",
    examples: [["El banco queda cerca.", "The bank is nearby."], ["¿Dónde queda el hotel?", "Where is the hotel?"], ["Queda a dos cuadras.", "It's two blocks away."]],
    drill: { q: "Ask “Where is the bank?” (Colombian style).", a: "¿Dónde queda el banco?" }, when: "Directions and locations.",
    replies: [["Queda cerca.", "It's close.", ""], ["Queda a cinco minutos.", "It's five minutes away.", ""], ["No sé, pregunte allá.", "I don't know, ask over there.", ""]], tip: "Learn «¿Dónde queda…?» for finding your way around Colombia." });

  add({ id: "estar_loc", name: "estar + place (where something is)", formula: "estoy / estás / está + en / aquí / allí / cerca …",
    test: T => anyV(T, (x, i) => x.inf === "estar" && x.tense === "present" && T[i + 1] && LOC.has(T[i + 1].s)),
    idea: "«Estar» tells where someone or something is right now.",
    steps: ["Conjugate «estar».", "Add a place word: aquí, allí, en casa, cerca.", "Add «de» after cerca / lejos if there's a reference: cerca de aquí."],
    watch: "Use «estar» for locations, even for things that don't move: «el banco está allí». (In Colombia «queda» is also common.)",
    examples: [["Estoy en casa.", "I'm at home."], ["El baño está allí.", "The bathroom is over there."], ["Está cerca de aquí.", "It's close to here."]],
    drill: { q: "Say “I'm at home”.", a: "Estoy en casa." }, when: "Saying where someone or something is.",
    replies: [["Perfecto.", "Perfect.", ""], ["Ya voy.", "I'm coming.", ""]], tip: "«Estar» + a place word: that's how you tell where." });

  add({ id: "exclam", name: "¡Qué + adjective! (how…!)", formula: "¡Qué + adjective / noun!",
    test: T => !T.isQ && T.length >= 2 && T.length <= 4 && T[0].s === "que" && !T.some(t => t.v) && T[1] && (T[1].pos === "adjective" || T[1].pos === "noun" || T[1].pos === "slang"),
    idea: "To exclaim, Spanish uses «qué» + an adjective or noun: «¡Qué bonito!» means how pretty! It's a great reaction phrase.",
    steps: ["Start with «qué».", "Add the adjective or noun.", "Add «más» or «tan» to intensify."],
    watch: "Don't say «cómo bonito». It's «qué bonito». With a noun, the adjective can follow with «más»: «¡Qué día más bonito!».",
    examples: [["¡Qué bonito!", "How pretty!"], ["¡Qué rico!", "How delicious!"], ["¡Qué chévere!", "How cool! (Colombia)"]],
    drill: { q: "Say “How beautiful!”.", a: "¡Qué hermoso!" }, when: "Reacting to good news, food, views and surprises.",
    replies: [["¡Gracias!", "Thank you!", ""], ["¿Verdad?", "Right?", ""]], tip: "«Qué + adjective» is the easiest way to sound enthusiastic." });

  add({ id: "qword", name: "Question words", formula: "¿ + question word + verb + …?", dynamic: true,
    test: T => T.some(t => t.pos === "question word"),
    idea: "Spanish questions start with a question word, and the verb usually follows right after it. Written questions have an upside-down mark at the start and a normal one at the end, and the question words carry an accent.",
    steps: ["Start with the question word: qué, cómo, dónde, cuándo, quién, cuál, cuánto, por qué.", "Put the verb next: ¿Dónde vives?", "Then the rest. The subject, if you need it, goes after the verb."],
    watch: "The accent matters: «cómo» is a question (how?), «como» is a statement (like/as). The same goes for qué/que, dónde/donde, cuándo/cuando.",
    examples: null, drill: { q: "Ask “Where do you live?”.", a: "¿Dónde vives?" }, when: "Asking for information.", replies: null, tip: "Learn the eight question words and you can ask about almost anything." });

  add({ id: "estar_adj", name: "estar + adjective (how you are)", formula: "estoy / estás / está + adjective that matches the person",
    test: T => anyV(T, (x, i) => x.inf === "estar" && x.tense === "present" && adjAfter(T, i)),
    idea: "«Estar» + adjective describes how someone feels or what condition something is in right now. The adjective must match the person: a woman says «cansada», a man says «cansado».",
    steps: ["Conjugate «estar»: estoy, estás, está, estamos, están.", "Choose the adjective.", "Match it: -o for masculine, -a for feminine, add -s for plural."],
    watch: "The ending must agree: «ella está cansada», «ellos están cansados». And use «estar», not «ser», for temporary feelings.",
    examples: [["Estoy cansada.", "I'm tired. (said by a woman)"], ["Está muy contento.", "He's very happy."], ["Estamos listos.", "We're ready."]],
    drill: { q: "A woman says “I'm tired”.", a: "Estoy cansada." }, when: "Feelings, health and conditions.",
    replies: [["Descansa un rato.", "Rest a while.", ""], ["¿Quieres un tinto?", "Want a coffee?", ""], ["¡Qué pena!", "I'm sorry!", "very Colombian"]], tip: "Adjectives agree: -o for masculine, -a for feminine." });

  add({ id: "ser_adj", name: "ser + adjective (what it's like)", formula: "soy / eres / es + adjective that matches",
    test: T => anyV(T, (x, i) => x.inf === "ser" && x.tense === "present" && adjAfter(T, i)),
    idea: "«Ser» + adjective describes what someone or something is like by nature: tall, kind, big, pretty. The adjective matches the noun in gender and number.",
    steps: ["Conjugate «ser»: soy, eres, es, somos, son.", "Choose the adjective.", "Match it: -o / -a, and add -s for plural."],
    watch: "Adjectives ending in -e or a consonant don't change for gender: «inteligente», «fácil». Only number changes.",
    examples: [["La casa es grande.", "The house is big."], ["Mi hermana es muy amable.", "My sister is very kind."], ["Los gatos son pequeños.", "The cats are small."]],
    drill: { q: "Say “The house is big”.", a: "La casa es grande." }, when: "Describing people and things.",
    replies: [["Es verdad.", "It's true.", ""], ["¿De verdad?", "Really?", ""], ["Entiendo.", "I understand.", ""]], tip: "Adjectives usually go after the noun." });

  add({ id: "estar", name: "estar: how and where something is", formula: "estoy / estás / está / estamos / están",
    test: T => anyV(T, v => v.inf === "estar" && v.tense === "present"),
    idea: "«Estar» is for feelings, conditions and locations: things that can change. Compare «ser», which is for identity and lasting traits.",
    steps: ["Ask: is it about a state or a place right now?", "If yes, use «estar».", "Conjugate it: estoy, estás, está, estamos, están."],
    watch: "«Ser» and «estar» both mean to be. Don't translate them, ask which job each does: ser = what it is, estar = how/where it is.",
    examples: [["Estoy cansada.", "I'm tired."], ["El baño está allí.", "The bathroom is there."], ["¿Cómo estás?", "How are you?"]],
    drill: { q: "Say “How are you?”.", a: "¿Cómo estás?" }, when: "Feelings, health and where things are.",
    replies: [["Entiendo.", "I understand.", ""], ["¿De verdad?", "Really?", ""], ["¡Qué bueno!", "How good!", "qué + adjective = how…!"]], tip: "Is it temporary, or where it is? Then use «estar»." });

  add({ id: "ser", name: "ser: who or what something is", formula: "soy / eres / es / somos / son",
    test: T => anyV(T, v => v.inf === "ser" && v.tense === "present"),
    idea: "«Ser» is for identity, nationality, jobs, descriptions and time. Think of it as what something is by nature. For feelings and locations use «estar».",
    steps: ["Ask: is it about identity, origin, a job or a lasting trait?", "If yes, use «ser».", "Conjugate it: soy, eres, es, somos, son."],
    watch: "«Ser» and «estar» both mean to be. Learn which job each does rather than translating.",
    examples: [["Soy de Canadá.", "I'm from Canada."], ["Ella es alta.", "She's tall."], ["Somos amigos.", "We're friends."]],
    drill: { q: "Say “We're friends”.", a: "Somos amigos." }, when: "Introductions, descriptions, origin and time.",
    replies: [["Es verdad.", "It's true.", ""], ["¿De verdad?", "Really?", ""], ["Entiendo.", "I understand.", ""]], tip: "Ser = what it is. Estar = how it is." });

  add({ id: "preterite", name: "Past tense (preterite)", formula: "-ar: -é -aste -ó -amos -aron · -er/-ir: -í -iste -ió -imos -ieron",
    test: T => anyV(T, v => v.tense === "preterite"),
    idea: "The preterite talks about finished actions in the past: something that happened and is over. Each person has its own ending.",
    steps: ["Remove -ar, -er or -ir from the verb.", "Add the ending for the person: hablé, hablaste, habló… / comí, comiste, comió…", "Watch for irregulars: fui, tuve, hice, dije, estuve."],
    watch: "«Ir» and «ser» share the same past forms: «fui» (I went / I was). Context tells you which one it is. And the accent matters: «habló» (he spoke) vs «hablo» (I speak).",
    examples: [["Hablé con ella.", "I spoke with her."], ["Comimos pizza.", "We ate pizza."], ["Ayer fui al mercado.", "Yesterday I went to the market."]],
    drill: { q: "Say “Yesterday I ate chicken”.", a: "Ayer comí pollo." }, when: "Telling what happened.",
    replies: [["¿De verdad?", "Really?", ""], ["¡Qué bien!", "How nice!", ""], ["Cuéntame más.", "Tell me more.", "cuéntame = tell me"]], tip: "Start by recognising the endings. Producing them comes later." });

  add({ id: "imperfect", name: "Past tense (imperfect)", formula: "-ar: -aba -abas -aba -ábamos · -er/-ir: -ía -ías -ía -íamos",
    test: T => anyV(T, v => v.tense === "imperfect"),
    idea: "The imperfect describes how things used to be or what was going on: habits, descriptions and background in the past.",
    steps: ["Remove -ar, -er or -ir.", "Add -aba (for -ar) or -ía (for -er/-ir) with the person ending.", "Only three verbs are irregular: ser (era), ir (iba), ver (veía)."],
    watch: "Use the imperfect for repeated or ongoing past actions and the preterite for single completed ones: «vivía en Cali» vs «nací en Cali».",
    examples: [["Vivía en Medellín.", "I used to live in Medellín."], ["Era muy tarde.", "It was very late."], ["Siempre íbamos a la playa.", "We always used to go to the beach."]],
    drill: { q: "Say “I used to live in Cali”.", a: "Vivía en Cali." }, when: "Memories, habits and scene-setting.",
    replies: [["¡Qué interesante!", "How interesting!", ""], ["¿De verdad?", "Really?", ""]], tip: "Only three verbs are irregular here: ser, ir and ver." });

  add({ id: "future", name: "Future tense", formula: "infinitive + é · ás · á · emos · án",
    test: T => anyV(T, v => v.tense === "future"),
    idea: "The simple future adds endings to the whole infinitive. It's a bit more formal than «ir a + verb» and shows up in promises and predictions.",
    steps: ["Take the whole infinitive: hablar, comer.", "Add -é, -ás, -á, -emos, -án.", "Irregular stems: tendr-, podr-, har-, dir-, vendr-."],
    watch: "In everyday speech «voy a + verb» is more common. The accent matters: «hablará» (he will speak) vs «hablara».",
    examples: [["Hablaré mañana.", "I will speak tomorrow."], ["Comeremos juntos.", "We will eat together."], ["Tendrás razón.", "You'll be right."]],
    drill: { q: "Say “I will speak tomorrow”.", a: "Hablaré mañana." }, when: "Promises, predictions and more formal plans.",
    replies: [["¡Perfecto!", "Perfect!", ""], ["Hasta mañana.", "See you tomorrow.", ""]], tip: "The endings are the same for all verbs. Just add them to the infinitive." });

  add({ id: "present", name: "Present tense: the ending shows who", formula: "-ar: -o -as -a -amos -an · -er: -o -es -e -emos -en · -ir: -o -es -e -imos -en",
    test: T => anyV(T, v => v.tense === "present"),
    idea: "In Spanish the ending of a verb already tells you who is doing it, so «yo», «tú» and the others are often left out. «Hablo» means I speak, «hablas» means you speak.",
    steps: ["Remove -ar, -er or -ir to get the stem.", "Add the ending for the person.", "Leave out the subject pronoun unless you need emphasis."],
    watch: "Many common verbs change their stem (quiero, puedo, pienso) or have an odd yo form (tengo, hago, voy). Learn them as you meet them.",
    examples: [["Hablo un poco de español.", "I speak a little Spanish."], ["Ella come mucho.", "She eats a lot."], ["Vivimos en Toronto.", "We live in Toronto."]],
    drill: { q: "Say “I speak a little Spanish”.", a: "Hablo un poco de español." }, when: "Everyday statements and habits.",
    replies: [["Entiendo.", "I understand.", ""], ["¿De verdad?", "Really?", ""], ["Cuéntame más.", "Tell me more.", "cuéntame = tell me"]], tip: "Learn the six endings once. They work for thousands of verbs." });

  add({ id: "por_para", name: "por vs para", formula: "para = goal, recipient, deadline · por = reason, through, exchange",
    test: T => T.some(t => t.s === "por" || t.s === "para"),
    idea: "Both can mean for, but they do different jobs. «Para» looks forward to a purpose, destination or recipient. «Por» looks back to a reason, a path or an exchange.",
    steps: ["Ask: is it a goal, recipient, destination or deadline? Use «para».", "Is it a reason, through/along, duration or exchange? Use «por».", "When unsure, remember: para = in order to, por = because of."],
    watch: "«Gracias por» (thanks for) always uses «por». «Este regalo es para ti» always uses «para».",
    examples: [["Este regalo es para ti.", "This gift is for you."], ["Gracias por todo.", "Thanks for everything."], ["Voy para Bogotá.", "I'm heading to Bogotá."], ["Camino por el parque.", "I walk through the park."]],
    drill: { q: "Say “Thanks for your help”.", a: "Gracias por tu ayuda." }, when: "Purposes, reasons, destinations and thanks.",
    replies: [["De nada.", "You're welcome.", ""], ["Con gusto.", "Gladly.", ""]], tip: "Learn «gracias por» and «para ti» first." });

  add({ id: "nounphrase", name: "Article + noun + adjective", formula: "el / un + masculine noun · la / una + feminine noun · adjective after, matching",
    test: T => T.some((t, i) => t.pos === "article" && T[i + 1] && T[i + 1].pos === "noun"),
    idea: "Every noun is masculine or feminine. «El» and «un» go with masculine nouns and «la» and «una» with feminine ones. Adjectives usually come after the noun and match it.",
    steps: ["Pick the article that matches the noun's gender: el / la, un / una.", "For plural, use los / las, unos / unas and add -s to the noun.", "Add the adjective after the noun and make it match."],
    watch: "Learn each noun with its article: «la casa», not just «casa». A few are tricky: «el día», «el mapa», «la mano».",
    examples: [["la casa bonita", "the pretty house"], ["el perro grande", "the big dog"], ["los gatos pequeños", "the small cats"]],
    drill: { q: "Say “the big house”.", a: "La casa grande." }, when: "Naming and describing things.",
    replies: [["¡Qué bonito!", "How pretty!", ""], ["Me gusta.", "I like it.", ""], ["¿Dónde está?", "Where is it?", ""]], tip: "Learn each noun with its article." });

  add({ id: "interjection", name: "Everyday expression", formula: "A ready-made phrase",
    test: T => T.length <= 3 && T.length > 0 && T.every(t => t.pos === "greeting" || t.pos === "slang" || t.pos === "adverb" || t.pos === "unknown"),
    idea: "Many Spanish phrases work as set expressions: you learn them as one block rather than word by word. Greetings, thanks and reactions are all like this.",
    steps: ["Learn the whole phrase as one unit.", "Notice the tone: friendly, polite or casual.", "Use it in the same situations you've heard it."],
    watch: "Don't translate word for word. «De nada» isn't of nothing in practice, it's you're welcome.",
    examples: [["Mucho gusto.", "Nice to meet you."], ["Con permiso.", "Excuse me."], ["Qué pena.", "Sorry! (Colombia)"]],
    drill: { q: "Say “You're welcome”.", a: "De nada." }, when: "Greetings, thanks and reactions.",
    replies: [["Gracias.", "Thank you.", ""], ["Igualmente.", "Likewise.", ""]], tip: "Set phrases are the fastest way to sound natural." });

  add({ id: "fallback", name: "Building blocks", formula: "word + word + word",
    test: () => true,
    idea: "This phrase doesn't use a grammar pattern I know yet. Look at each piece and its meaning. If a word is unknown, add a meaning and I'll remember it.",
    steps: ["Read each colour-coded piece in order.", "Notice the part of speech of each: noun, verb, adjective…", "Tap «teach me» on any unknown word."],
    watch: "Unknown words don't mean the phrase is wrong. It means my dictionary doesn't have them yet.",
    examples: null, drill: null, when: "Short phrases and everyday expressions.",
    replies: [["Entiendo.", "I understand.", ""], ["¿Puedes repetir?", "Can you repeat that?", "puedes + verb = can you…?"]], tip: "Every new word you teach me is a word you'll recognise next time." });

  /* dynamic content for question words */
  const QI = {
    "qué": ["what", "¿Qué haces?", "What are you doing?", "¿Qué quieres comer?", "What do you want to eat?"],
    "cómo": ["how", "¿Cómo estás?", "How are you?", "¿Cómo se dice «water»?", "How do you say «water»?"],
    "dónde": ["where", "¿Dónde está el baño?", "Where is the bathroom?", "¿Dónde vives?", "Where do you live?"],
    "cuándo": ["when", "¿Cuándo llegas?", "When do you arrive?", "¿Cuándo es la fiesta?", "When is the party?"],
    "quién": ["who", "¿Quién es ella?", "Who is she?", "¿Quién habla?", "Who is speaking?"],
    "cuál": ["which", "¿Cuál prefieres?", "Which one do you prefer?", "¿Cuál es tu nombre?", "What is your name?"],
    "cuánto": ["how much", "¿Cuánto cuesta?", "How much does it cost?", "¿Cuántos años tienes?", "How old are you?"],
    "por qué": ["why", "¿Por qué estás triste?", "Why are you sad?", "¿Por qué no?", "Why not?"]
  };
  const QR = {
    "qué": [["Nada especial.", "Nothing special.", "A relaxed, easy answer"], ["No sé. ¿Y tú?", "I don't know. And you?", "«¿Y tú?» bounces the question back"]],
    "cómo": [["Estoy bien, gracias.", "I'm well, thank you.", "estoy = I am (estar, for how you feel)"], ["Muy bien, ¿y tú?", "Very well, and you?", "Short and friendly"]],
    "dónde": [["En casa.", "At home.", "en = in / at"], ["No sé. ¿Y tú?", "I don't know. And you?", "A safe answer when you're unsure"]],
    "cuándo": [["Mañana.", "Tomorrow.", "One word is a full answer"], ["Hoy.", "Today.", ""], ["Ahorita.", "Soon / right now.", "Colombian: tone decides the time"]],
    "quién": [["Es mi amigo.", "He's my friend.", "mi = my, amiga for a female friend"], ["No sé quién es.", "I don't know who it is.", "no sé = I don't know"]],
    "cuál": [["Este.", "This one.", "este (m.) / esta (f.)"], ["Me gusta ese.", "I like that one.", "me gusta = I like"]],
    "cuánto": [["Mucho.", "A lot.", ""], ["Poco.", "A little.", ""]],
    "por qué": [["Porque estoy cansada.", "Because I'm tired.", "porque = because; cansada (f.) / cansado (m.)"], ["Porque sí.", "Just because.", "A very common answer"]]
  };
  const QUN = ["Más despacio, por favor.", "Slower, please.", "A great phrase when you need a moment"];
  const QNAME = { "qué": "what", "cómo": "how", "dónde": "where", "cuándo": "when", "quién": "who", "cuál": "which", "cuánto": "how much", "por qué": "why" };
  P.dynamic = (p, T) => {
    const qw = T.find(t => t.pos === "question word"); if (!qw) return null;
    const k = (qw.canon || "").toLowerCase().replace(/^(a|de|con|para) /, "");
    const key = QI[qw.canon] ? qw.canon : (QI[k] ? k : (/^cuánt/.test(k) ? "cuánto" : /^cuál/.test(k) ? "cuál" : /^quién/.test(k) ? "quién" : null));
    if (!key) return { name: "Question words" };
    const q = QI[key];
    return { name: "¿" + key.charAt(0).toUpperCase() + key.slice(1) + "…? (asking " + q[0] + ")", examples: [[q[1], q[2]], [q[3], q[4]]], replies: (QR[key] || []).concat([QUN]) };
  };
  return P;
}

root.HablemosPatterns = make;
if (typeof module !== "undefined" && module.exports) module.exports = make;
})(typeof window !== "undefined" ? window : globalThis);
