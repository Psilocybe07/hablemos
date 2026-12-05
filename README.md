# Hablemos

A Spanish-learning web app. Someone speaks Spanish, the app writes it down, translates it, shows how the phrase is built, teaches the grammar pattern, suggests what to say back, and tells you when you've heard a phrase (or a pattern) before.

**No AI service, no API key, no credits.** Everything runs in the browser from two static files:

- `index.html`: the app
- `tutor.js`: the built-in dictionary, verb conjugator, grammar-pattern detector, phrasebook and reply suggestions

## Publish on GitHub Pages
1. Keep `index.html` and `tutor.js` together in the repo root.
2. Repo Settings, then Pages, then deploy from the `main` branch (root).
3. Open `https://YOURNAME.github.io/REPO/`.

(If you still have the old `worker/` folder from the first version, delete it. It isn't used.)

## How it works
- **Listening and speaking:** the browser's built-in Spanish speech recognition and voice. It works in Chrome, Edge and Safari, but not Firefox. Typing always works.
- **Explanations:** about 120 verbs (with conjugations), several hundred common words, around 40 everyday phrases and 20 grammar patterns. If a word isn't known, tap **teach me** and give it a meaning. The app remembers it from then on.
- **English translation:** known everyday phrases are translated from the built-in phrasebook. Other phrases use the free MyMemory translation service. If there is no internet, the app shows a word-by-word reading instead. This is the only network call, and only the phrase text is sent.
- **Saved phrases** live in the browser on that device. Use Back up / Restore on the My phrases tab to keep a copy or move to another device.

## Growing it
All the content is plain data in `tutor.js`: `add(...)` lines for words, the `VERBS` list, the `PB` phrasebook and the `PATS` patterns. Add to them and reload.
