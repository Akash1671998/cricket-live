# Cricket Live

React + Vite app for live scores, results and fixtures, backed by the Cricbuzz endpoints on [API.SH](https://api.sh).

## Setup

1. Get a key at <https://api.sh> — the free tier gives **1,000 credits per month**.
2. Put it in `.env`:

   ```
   VITE_APISH_KEY=ash_live_xxxxxxxxxxxx
   ```

3. Install and run:

   ```
   npm install
   npm run dev
   ```

   Opens on <http://localhost:5180>.

## What it does

- **Live / Recent / Upcoming** tabs — every match Cricbuzz lists, grouped by series.
- Filter by **All / International / League / Domestic / Women**.
- Search by team, series or venue.
- Click a match for the full **scorecard**: both innings, batting and bowling tables, extras, toss, player of the match, and a live mini-score (striker, bowler, CRR/RRR, recent overs, last wicket).
- Opt-in auto-refresh (off by default) on the Live tab only.

## Credits

Each API call costs 1 credit, so 1,000/month runs out fast if you poll. Three things keep usage down:

- Auto-refresh is **off by default**; pick 1m / 5m / 15m yourself.
- Polling pauses while the browser tab is hidden.
- Responses are cached in `sessionStorage` — 30s for live data, 10 minutes for recent/upcoming. Switching tabs back and forth is free; **Refresh** forces a real call.

The header shows credits remaining, read from the `x-credits-remaining` response header.

## The API key and the browser

In `npm run dev` the key never reaches the browser. Requests go to `/apish/...`, and the Vite dev server (`vite.config.js`) proxies them to `https://api.api.sh` and attaches `x-api-key` server-side.

A production `npm run build` is a static bundle with no server, so `src/api/client.js` falls back to calling `https://api.api.sh` directly with the key inlined — **anyone can read it in devtools**. Before deploying, either:

- put the same proxy in front of the static files (Netlify/Vercel rewrite, nginx, Cloudflare Worker) and point `DIRECT_BASE` at it, or
- add a small backend that holds the key.

## Endpoints used

| Call | Endpoint |
| --- | --- |
| Match lists | `GET /cricbuzz/v1/matches?status=live\|recent\|upcoming&type=…` |
| Match info | `GET /cricbuzz/v1/match?match_id=…` |
| Scorecard | `GET /cricbuzz/v1/scorecard?match_id=…` |

`src/api/cricbuzz.js` also wraps `commentary` and `points-table`, unused by the UI so far. API.SH exposes 22 Cricbuzz endpoints in total — rankings, series, squads, teams, venues, news, player stats — all at `https://api.api.sh/cricbuzz/v1/…`, 1 credit each.

## Layout

```
src/
  api/client.js      fetch wrapper: caching, credit tracking, error messages
  api/cricbuzz.js    one function per endpoint
  hooks/             useMatches (polling), useCredits
  components/        MatchCard, MatchDetail, States
  utils.js           score formatting, grouping, countdowns
  App.jsx            tabs, filters, search, layout
```
