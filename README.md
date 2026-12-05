# Hablemos

Hear Spanish, understand it, and learn what to say back. Built for a learner of **Colombian Spanish**.
No server, no AI, no API key, no credits. It is plain files that GitHub Pages can host.

## Files
- `index.html` the app (put all files in the same folder)
- `tutor.js` the engine: reads a phrase, conjugates verbs, finds the grammar pattern
- `games.js` the Play tab: five games plus XP, levels, streak and daily goal
- `patterns.js` the grammar lessons (idea, steps, watch-outs, examples, drills)
- `manifest.webmanifest`, `icon.svg`, `sw.js` make it installable on a phone and usable offline
- `data.js` words, verbs, Colombian slang and expressions, everyday phrasebook

## Put it online (GitHub Pages)
1. Commit and push these files to the repo.
2. On GitHub: Settings → Pages → Deploy from a branch → `main` / root.
3. Open the link GitHub shows. On a phone, use "Add to Home Screen" (Share menu on iPhone, ⋮ menu on Android) and it opens like an app, even offline.

If the repo still has a `worker` folder from an earlier version, delete it. It is not used.

## Using it
- Tap the mic (Chrome, Edge or Safari) or type a phrase, then **Explain it**.
- Pick the voice accent (Colombia by default) at the top right.
- **Explore** has every grammar lesson and a searchable phrasebook with a Colombian filter.
- **Play** has five games (Say it to pass, Sudoku en español, Parejas, Arma la frase, ¿Qué dijo?). Words you miss come back more often.
- **My phrases** remembers what you have heard and tells you when you hear it again.
- Back up / Restore saves your phrases as a file.

## Adding more Spanish
Everything lives in plain data. Edit `data.js`, save, refresh:
- `words`: `"spanish=english|m"` entries by part of speech
- `colombia`: Colombian words with a note
- `verbs`: infinitive, English forms, stem change (e.g. `e>ie`)
- `irregular`: irregular forms
- `phrasebook`: whole phrases, notes and replies

Grammar lessons are in `patterns.js`.

The only online call is a free translation lookup (MyMemory) for phrases not in the phrasebook; offline it falls back to a word-by-word reading.
