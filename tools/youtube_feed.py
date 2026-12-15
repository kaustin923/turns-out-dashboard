#!/usr/bin/env python3
"""youtube_feed.py <out.json> [channel-id]: read a channel's (Turns Out by default; Okay But How is UCLbwaCjAvlOVcYvRpicZuLQ, Do I Have To? UCuUhv997_4jSoWG_B3H9Pdw) public YouTube feed (the newest 15 videos with their view and like
counts) and write it as JSON. Run by .github/workflows/youtube.yml every 15 minutes; no login, no key, no AI."""
import json, re, sys, datetime, urllib.request, xml.etree.ElementTree as ET
CHANNEL = sys.argv[2] if len(sys.argv) > 2 else 'UCtmU7HMr2vINZPzE5QyMZ7A'
FEED = 'https://www.youtube.com/feeds/videos.xml?channel_id=' + CHANNEL
NS = {'a': 'http://www.w3.org/2005/Atom', 'y': 'http://www.youtube.com/xml/schemas/2015', 'm': 'http://search.yahoo.com/mrss/'}
body = urllib.request.urlopen(urllib.request.Request(FEED, headers={'Accept': 'application/atom+xml', 'User-Agent': 'turns-out-dashboard'}), timeout=20).read(512 * 1024)
root = ET.fromstring(body)
if root.findtext('y:channelId', namespaces=NS) not in (CHANNEL, CHANNEL[2:]): raise SystemExit('unexpected channel in the feed')
videos = []
for e in root.findall('a:entry', NS):
    vid = e.findtext('y:videoId', namespaces=NS)
    if not re.fullmatch(r'[\w-]{11}', vid or ''): continue
    st = e.find('m:group/m:community/m:statistics', NS); sr = e.find('m:group/m:community/m:starRating', NS)
    to_int = lambda v: int(v) if v and v.isdigit() else None
    videos.append({'id': vid, 'title': (e.findtext('a:title', namespaces=NS) or '').strip()[:200], 'publishedAt': e.findtext('a:published', namespaces=NS),
                   'views': to_int(st.get('views') if st is not None else None), 'likes': to_int(sr.get('count') if sr is not None else None)})
json.dump({'checkedAt': datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'), 'videos': videos}, open(sys.argv[1], 'w'), indent=1, ensure_ascii=False)
print(len(videos), 'videos')
