# NextRole

A free, mobile-first, ATS-friendly resume builder. Built for people who only have a phone and need a professional CV quickly.

## Features
- 6 clean, single-column templates that applicant tracking systems can read
- Template previews that show a real sample CV
- Live preview while you type
- Optional photo, on the left or right side of the header
- Sections hide automatically when left empty
- AI writing help (Google Gemini) for summaries, job descriptions, projects and achievements
- Download as PDF through the browser's "Save as PDF"
- Progress saved on your device
- Plain HTML, CSS and JavaScript with no build step

## Sections supported
Personal info, summary, skills (grouped), work experience, education, projects, certifications and training, achievements, languages, custom section, references.

## Project structure
index.html
css/style.css          App design
css/templates.css      Resume templates
js/app.js              App logic
js/sample.js           Demo CV for template previews
netlify/functions/ai.js  AI proxy (keeps the API key private)

## Run locally
Open `index.html` in a browser. Everything works except the AI buttons.

## Enable the free AI
1. Get a free key from Google AI Studio.
2. Deploy the repo on Netlify.
3. Add the environment variable `GEMINI_API_KEY`, then redeploy.
4. Optional: set `GEMINI_MODEL` if the default model name stops working.

## Tech
HTML5, CSS3, vanilla JavaScript, Netlify Functions, Google Gemini API.

## Author
Md. Fajle Rabby
