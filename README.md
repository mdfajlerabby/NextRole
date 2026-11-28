# NextRole: ATS-friendly resume builder (mobile first)
Run locally: open `index.html` (everything works except the AI buttons).

## Turn on the free AI (Google Gemini)
1. Create a free key at https://aistudio.google.com (API keys). No card needed.
2. Push this folder to GitHub, then import the repo in Netlify (free plan). GitHub Pages alone cannot run the AI function.
3. In Netlify: Site settings > Environment variables > add `GEMINI_API_KEY`. Redeploy.
4. If AI says "not available": open AI Studio, copy a current model name, add it as `GEMINI_MODEL`, redeploy.
Free limits are small and change often; check them in AI Studio. Paid option: set `ANTHROPIC_API_KEY` instead.
Test locally with `netlify dev`.

`js/sample.js` holds the demo CV shown in template previews. Edit or replace it.
