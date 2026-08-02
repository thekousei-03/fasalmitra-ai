# FasalMitra AI — Web Demo

AI-powered pest & disease detection + crop advisory, running as a real website with a
small backend so the AI diagnosis works outside of any sandbox.

## What's here

```
fasalmitra-project/
├── public/
│   └── index.html     ← the whole frontend (HTML + CSS + JS, one file)
├── server.js           ← Express backend, holds the API key, calls Claude
├── package.json
├── .env.example
└── .gitignore
```

The frontend never talks to Anthropic directly. It calls `POST /api/diagnose` on your
own server, and the server (which holds the real API key) calls Claude and sends back
just the diagnosis JSON. This is the correct pattern for any AI feature you ship
publicly — never put an API key in frontend JavaScript.

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Add your API key**
   ```bash
   cp .env.example .env
   ```
   Open `.env` and paste your real key:
   ```
   ANTHROPIC_API_KEY=sk-ant-...
   ```
   Get a key at [console.anthropic.com](https://console.anthropic.com) if you don't have one.

3. **Run it**
   ```bash
   npm start
   ```
   Then open **http://localhost:3000** in your browser.

## How the demo works

1. Upload a crop leaf photo in the browser
2. The browser sends the image to `/api/diagnose` on your server
3. **If `ANTHROPIC_API_KEY` is set and has credit:** the server calls Claude's vision
   API with the image and a prompt describing the JSON shape we want back (disease
   name, severity, treatment steps, advisory, etc.)
4. **If there's no key, or the API call fails/errors for any reason** (no billing
   credit, rate limit, network issue): the server automatically falls back to
   `mockDiagnosis.js` — a free, local, offline engine that deterministically picks
   from a handful of realistic Indian crop pest/disease profiles based on the image
   data (same photo always returns the same result). Zero cost, no API key needed.

This means the demo works out of the box with **no API key at all** — just run
`npm install && npm start`, no `.env` required. Add a real key later if you want live
AI vision analysis; the response shape is identical either way so the frontend never
needs to change.

Weather-risk and mandi price data shown in the demo are still **static sample data** —
wiring those to the real IMD weather API and Agmarknet price API is future work, as
noted in the Tech Stack section of the site.

## Deploying

Any Node host works (Render, Railway, Fly.io, a VPS, etc.). The steps are the same
everywhere:
- Push this folder to your host
- Set the `ANTHROPIC_API_KEY` environment variable in the host's dashboard (don't commit
  `.env` — it's already git-ignored)
- Start command: `npm start`

## Next steps for the hackathon build

- Replace the general-purpose vision prompt with your trained CNN model's output once
  it's ready (swap out the `/api/diagnose` implementation, keep the same response shape
  so the frontend doesn't need to change)
- Add real IMD weather + Agmarknet API calls
- Add the ESP32/soil-sensor Bluetooth sync described in the Optional Hardware section
- Persist history per farmer (currently stateless — nothing is saved between visits)
