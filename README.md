# Hablemos on GitHub Pages

Two parts: `index.html` (the app, hosted free on GitHub Pages) and `worker/` (a tiny Cloudflare Worker that holds your Anthropic API key and writes the lessons).

## 1. Get an API key
1. Create a key at https://console.anthropic.com.
2. In the console, set a monthly spend limit (for example $5) so a leaked URL can never cost much.

## 2. Deploy the worker (free Cloudflare account)
```bash
cd worker
npm install -g wrangler
wrangler login
# edit wrangler.toml: set ALLOWED_ORIGIN to https://YOURNAME.github.io
wrangler secret put ANTHROPIC_API_KEY     # paste the key when asked
wrangler deploy
```
Wrangler prints a URL like `https://hablemos-tutor.YOURNAME.workers.dev`.

## 3. Point the app at the worker
Open `index.html`, find `const WORKER_URL=""`, and paste that URL between the quotes.

## 4. Publish on GitHub Pages
1. Put `index.html` in a repo (the `worker/` folder can live there too; Pages ignores it).
2. Repo Settings, then Pages, then deploy from the `main` branch (root).
3. Open `https://YOURNAME.github.io/REPO/`. Use the same account name you put in `ALLOWED_ORIGIN`.

## Notes
- **Browsers:** voice capture and speech use the browser's built-in Spanish speech tools. They work in Chrome, Edge and Safari. Firefox has no speech recognition (typing still works).
- **Saved phrases** live in the browser on that device. Use Back up / Restore on the My phrases tab to move them or keep a copy.
- **Origin check:** it stops other websites from using your worker in a browser, but it isn't a hard lock, since non-browser tools can fake the header. The spend limit in step 1 is your real safety net.
