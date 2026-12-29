# Channel Desk (Turns Out, The Sports Board and What If I Don't?)

Live numbers, every video, charts, the posting schedule and the retrospective notes for all four channels.
Page: https://kaustin923.github.io/turns-out-dashboard/ with tabs `#overview`, `#videos`, `#analytics`, `#soon`, `#notes`, `#links`
(add `/turnsout`, `/obh`, `/kids` or `/hitl` for one channel, e.g. `#videos/obh`). `turnsout.html` and `analytics.html` redirect into it.

- `index.html`, `site.css`, `site.js` (theme), `app.js` (tabs, charts as plain SVG, findings worked out in the page).
- `youtube.json`, `youtube-obh.json` and `youtube-kids.json` on the `live-data` branch: YouTube views and likes, read from YouTube's public feed by `.github/workflows/youtube.yml` every 15 minutes.
- `analytics.json`: every channel's videos with per-platform numbers, followers, the schedule (titles, times, platform, status), growth history and first-hours curves. `data.json`: Turns Out's posts and the retrospective notes. Both written by the Social repo's `tools/dashboard/update.sh` on Kyle's Mac every 15 minutes.
- The page's Refresh button re-reads everything from GitHub. Nothing here needs a server or an AI.
