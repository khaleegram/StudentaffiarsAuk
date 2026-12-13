#!/usr/bin/env python3
"""Builds public/quran-data/pages.json: which verses sit on each of the 604 Madinah Mushaf pages.

Reads only the per-surah files already in public/quran-data (page and juz START markers come from Tanzil's metadata).
Output: [[juz, [[surah, firstVerse, lastVerse], ...]], ...]  one entry per page, page 1 first.
Run:  python3 -I scripts/build-quran-pages.py
"""
import json
import pathlib

root = pathlib.Path(__file__).resolve().parent.parent / 'public' / 'quran-data'
pages = {}
page, juz = 1, 1
for n in range(1, 115):
    d = json.loads((root / f'{n}.json').read_text(encoding='utf8'))
    for a in range(1, len(d['a']) + 1):
        page = d['p'].get(str(a), page)
        juz = d['j'].get(str(a), juz)
        entry = pages.setdefault(page, [juz, []])
        segs = entry[1]
        if segs and segs[-1][0] == n and segs[-1][2] == a - 1:
            segs[-1][2] = a
        else:
            segs.append([n, a, a])

assert sorted(pages) == list(range(1, 605)), 'expected exactly 604 pages'
total = sum(s[2] - s[1] + 1 for p in pages.values() for s in p[1])
assert total == 6236, total
out = [pages[i] for i in range(1, 605)]
(root / 'pages.json').write_text(json.dumps(out, separators=(',', ':')), encoding='utf8')
print('pages.json written:', len(out), 'pages,', total, 'verses')
