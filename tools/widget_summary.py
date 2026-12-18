#!/usr/bin/env python3
"""widget_summary.py <out.json> [analytics.json]: boil analytics.json (about 1 MB) down to the few numbers the iPhone widget shows
(totals, today's gain, each channel, the last 7 days, views per platform) and write them as a small JSON file.
Run by .github/workflows/widget.yml whenever the Mac pushes new numbers; no login, no key, no AI.
The sums follow app.js: totals are the newest reading, a day's gain is its last reading against the day before."""
import json, sys, datetime
from zoneinfo import ZoneInfo
PL = ['YouTube', 'TikTok', 'Instagram', 'Facebook']
CHS = [('turnsout', 'Turns Out'), ('obh', 'Okay But How'), ('kids', 'Do I Have To?')]
a = json.load(open(sys.argv[2] if len(sys.argv) > 2 else 'analytics.json'))
daily = [e for e in a.get('daily') or [] if isinstance(e, dict) and e.get('day')]
if not daily: raise SystemExit('no daily readings in analytics.json')

def reading(e, part, c, metric):
    return ((e.get(part) or {}).get(c) or {}).get(metric) or {}

def gain(i, metric, cs):
    """What the channels in cs gained on day i (dayGains in app.js). Followers can go down; a dip in views or likes is a recount."""
    e, prev, by = daily[i], daily[i - 1] if i else None, {}
    for c in cs:
        last, base, first = reading(e, 'last', c, metric), reading(prev, 'last', c, metric) if prev else {}, reading(e, 'first', c, metric)
        for p in PL:
            if last.get(p) is None: continue
            b = base.get(p) if base.get(p) is not None else first.get(p)
            if b is None: continue
            by[p] = by.get(p, 0) + last[p] - b
    return sum(v if metric == 'followers' else max(0, v) for v in by.values())

def total(metric, cs, pls=PL):
    return sum(reading(daily[-1], 'last', c, metric).get(p) or 0 for c in cs for p in pls)

ids, n = [c for c, _ in CHS], len(daily) - 1
today = datetime.datetime.now(ZoneInfo('America/New_York')).strftime('%Y-%m-%d')
fresh = daily[-1]['day'] == today   # the Mac has read today; if not, nothing was gained today yet
up = lambda metric, cs: gain(n, metric, cs) if fresh else 0
at = datetime.datetime.fromisoformat(daily[-1].get('lastT') or a['generatedAt']).astimezone(datetime.timezone.utc)
out = {
    'at': at.strftime('%Y-%m-%dT%H:%M:%SZ'),
    'views': total('views', ids), 'likes': total('likes', ids), 'followers': total('followers', ids),
    'viewsToday': up('views', ids), 'likesToday': up('likes', ids), 'followersToday': up('followers', ids),
    'channels': sorted(({'name': name, 'views': total('views', [c]), 'today': up('views', [c]), 'followers': total('followers', [c])} for c, name in CHS), key=lambda c: -c['views']),
    'days': [{'day': daily[i]['day'], 'gain': gain(i, 'views', ids)} for i in range(max(0, n - 6), n + 1)],
    'platforms': {p.lower(): total('views', ids, [p]) for p in PL},
}
json.dump(out, open(sys.argv[1], 'w'), indent=1, ensure_ascii=False)
print(out['views'], 'views,', out['viewsToday'], 'today')
