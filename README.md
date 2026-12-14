# Turns Out dashboard

Live numbers, schedule and retrospective notes for the Turns Out channel (YouTube, TikTok and Instagram: @turnsoutminute).
Page: https://kaustin923.github.io/turns-out-dashboard/

- `youtube.json` on the `live-data` branch: YouTube views and likes, read from YouTube's public feed by `.github/workflows/youtube.yml` every 15 minutes.
- `data.json`: the plan, every post and its links, TikTok and Instagram numbers, YouTube watch-through, and the notes. Written by the Social repo's `tools/dashboard/update.sh` on Kyle's Mac every 15 minutes.
- The page's Refresh button re-reads both from GitHub. Nothing here needs a server or an AI.
