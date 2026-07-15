# No McFlurry For You 🍦

An AI-powered tracker for broken McDonald's ice cream machines across Australia.

Pick a city, hit **Check machines**, and a Claude agent performs a live web search over
[McBroken](https://mcbroken.com) (the real-time machine tracker built by Rashiq Zahid) and any
recent reports, then returns a structured outage report: national broken percentage, per-city
breakdowns, and specific dead-machine locations when the data surfaces them. The soft-serve cone
in the header starts dripping when outages are found.

## How it works

- **Frontend:** React + Vite. All styling is hand-rolled inline tokens ("Soft-Serve Service Report" theme).
- **Backend:** A tiny Express proxy (`server/index.js`) that holds the Anthropic API key server-side
  and forwards requests to the Claude Messages API with the `web_search` tool enabled.
- **AI layer:** Claude is prompted to search McBroken's Australian data, refuse to invent store
  names, report data quality honestly, and reply in strict JSON that maps directly onto the UI.

## Run it locally

```bash
npm install
copy .env.example .env   # then paste your Anthropic API key into .env
npm run dev
```

Open http://localhost:5173. The Vite dev server proxies `/api` calls to the Express server on port 3001.

## Notes & caveats

- Results come from live web search over public McBroken data, not an official McDonald's feed —
  treat them as a strong hint, not a guarantee. Sometimes only city-level percentages are available.
- Unofficial project. Not affiliated with McDonald's. Data credit: [mcbroken.com](https://mcbroken.com).
- Never commit your `.env` — the `.gitignore` already excludes it.
