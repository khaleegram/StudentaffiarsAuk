#!/usr/bin/env python3
"""
Builds the Quran data files the app ships with, from Tanzil's Uthmani text and metadata.

  python3 scripts/build-quran-data.py <folder with uthmani.txt and data.xml>

The Arabic text is copied VERBATIM (Tanzil's licence forbids changing it). The only thing done to it is
setting the opening Bismillah of a surah apart from verse 1 for display, as Tanzil's own site does; the
check at the end proves the two parts put back together equal Tanzil's original line, character for character.

Writes:
  public/quran-data/<n>.json          one file per surah (loaded when that surah is opened, cached for offline)
  public/quran-data/COPYRIGHT.txt     Tanzil's copyright and licence notice
  database/data/quran_ayahs.json      [surah, ayah, page, juz, hizb_quarter, est_lines] for every verse (no Arabic)
  database/data/quran_surahs.json     [number, verses, transliterated name, English name]
  resources/js/lib/quranMeta.js       the 114 surahs: names, verse counts
"""
import json, re, sys, os, hashlib
import xml.etree.ElementTree as ET

src = sys.argv[1]
header, verses = [], {}
for line in open(os.path.join(src, 'uthmani.txt'), encoding='utf8'):
    line = line.rstrip('\n')
    if line.startswith('#'):
        header.append(line)
        continue
    if not line.strip():
        continue
    s, a, t = line.split('|', 2)
    verses[(int(s), int(a))] = t

root = ET.parse(os.path.join(src, 'data.xml')).getroot()
suras = [dict(n=int(e.get('index')), ayas=int(e.get('ayas')), ar=e.get('name'), tname=e.get('tname'), ename=e.get('ename'), type=e.get('type')) for e in root.find('suras')]
def starts(tag):
    return [(int(e.get('sura')), int(e.get('aya'))) for e in root.iter(tag)]
pages, juzs, quarters = starts('page'), starts('juz'), starts('quarter')
assert len(suras) == 114 and len(pages) == 604 and len(juzs) == 30 and len(quarters) == 240
BISM = verses[(1, 1)]   # Tanzil's own Bismillah (verse 1 of Al-Fatiha), used only to recognise it
assert len(verses) == 6236 and sum(s['ayas'] for s in suras) == 6236

order = [(s['n'], a) for s in suras for a in range(1, s['ayas'] + 1)]
idx = {k: i for i, k in enumerate(order)}
def bucket(starts_list):
    out = [0] * len(order); cur = 0
    st = sorted(idx[k] for k in starts_list)
    for i in range(len(order)):
        while cur + 1 < len(st) and st[cur + 1] <= i:
            cur += 1
        out[i] = cur + 1
    return out
page_of, juz_of, quarter_of = bucket(pages), bucket(juzs), bucket(quarters)

# ---- split the opening Bismillah for display, and prove nothing changed ----
# Tanzil puts the Bismillah in front of verse 1 of every surah except Al-Fatiha and At-Tawba. It is the first four
# words. (Tanzil spells it slightly differently in surahs 95 and 97; we keep each exactly as Tanzil has it.)
def split(s, a):
    t = verses[(s, a)]
    if a == 1 and s not in (1, 9):
        words = t.split(' ')
        strip = lambda w: re.sub(r'[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]', '', w)
        assert [strip(w) for w in words[:4]] == [strip(w) for w in BISM.split(' ')], (s, words[:4])
        return ' '.join(words[:4]), ' '.join(words[4:])
    return '', t
for (s, a), t in verses.items():
    b, rest = split(s, a)
    assert (b + ' ' + rest if b else rest) == t, (s, a)

# ---- estimated lines per verse (15-line Madinah Mushaf; each page ends on a verse end) ----
def letters(text):
    return len(re.sub(r'[ؐ-ًؚ-ٰٟۖ-ۭ\s]', '', text))
by_page = {}
for i, k in enumerate(order):
    by_page.setdefault(page_of[i], []).append(i)
est = [0.0] * len(order)
for p, items in by_page.items():
    head = 0
    for i in items:
        s, a = order[i]
        if a == 1 and s != 1:
            head += 1 if s == 9 else 2     # surah title line, plus the Bismillah line
        elif a == 1 and s == 1:
            head += 1
    text_lines = {1: 7, 2: 8}.get(p, 15 - head)
    weights = [letters(split(*order[i])[1]) or 1 for i in items]
    tot = sum(weights)
    for i, w in zip(items, weights):
        est[i] = round(text_lines * w / tot, 3)

# ---- write ----
os.makedirs('public/quran-data', exist_ok=True)
notice = '\n'.join(header) + '\n\nSource: Tanzil Project, https://tanzil.net  (Quran text: Uthmani, unmodified; version as downloaded).\n'
open('public/quran-data/COPYRIGHT.txt', 'w', encoding='utf8').write(notice)
for s in suras:
    n = s['n']
    ayat, pg, jz = [], {}, {}
    bism = ''
    for a in range(1, s['ayas'] + 1):
        b, rest = split(n, a)
        bism = bism or b
        ayat.append(rest)
        i = idx[(n, a)]
        if a == 1 or page_of[i] != page_of[i - 1]:
            pg[a] = page_of[i]
        if a == 1 or juz_of[i] != juz_of[i - 1]:
            jz[a] = juz_of[i]
    doc = {'s': n, 'bism': bism, 'a': ayat, 'p': pg, 'j': jz, '_': 'Quran text: Tanzil Project (tanzil.net), CC BY 3.0, unmodified. See COPYRIGHT.txt'}
    json.dump(doc, open(f'public/quran-data/{n}.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))

rows = [[order[i][0], order[i][1], page_of[i], juz_of[i], quarter_of[i], est[i]] for i in range(len(order))]
json.dump(rows, open('database/data/quran_ayahs.json', 'w'), separators=(',', ':'))
meta = 'export const SURAHS = ' + json.dumps([[s['n'], s['ayas'], s['ar'], s['tname'], s['ename'], s['type']] for s in suras], ensure_ascii=False, separators=(',', ':')) + ';\n'
json.dump([[x['n'], x['ayas'], x['tname'], x['ename']] for x in suras], open('database/data/quran_surahs.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
open('resources/js/lib/quranMeta.js', 'w', encoding='utf8').write('// Generated by scripts/build-quran-data.py from Tanzil metadata (CC BY). [number, verses, Arabic, transliteration, English, type]\n' + meta)

digest = hashlib.sha256('\n'.join(f'{s}|{a}|{verses[(s, a)]}' for (s, a) in order).encode()).hexdigest()
print('verses', len(verses), 'pages', len(pages), 'est total lines', round(sum(est)), 'sha256', digest)
