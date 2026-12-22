#!/usr/bin/env python3
"""Gabungkan gambar hero, item, dan skill jadi beberapa sprite, supaya situsnya cuma puluhan file dan nggak hotlink.

Pakai: python3 build_img.py /path/ke/folder-cache     (jalanin setelah build_data.py; gambar yang belum ada diunduh dari CDN Valve)
Hasil: ../docs/dota2/img/{heroes,items,ab-0..7}.webp. Urutan petak = urutan HEROES, ITEMS, dan nomor `i` di data skill.
"""
import json, re, sys, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image, ImageDraw
CACHE = Path(sys.argv[1]); WEB = Path(__file__).resolve().parent.parent / 'docs' / 'dota2'
CDN = 'https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/'
js = lambda p: json.loads(re.sub(r'^.*?=(?=[\[{])', '', (WEB / 'data' / p).read_text(), count=1).rstrip(';\n'))

def tile(kind, key):
    p = CACHE / kind / f'{key}.png'
    if not p.exists():
        p.parent.mkdir(parents=True, exist_ok=True)
        url = CDN + {'h': 'heroes', 'i': 'items', 'a': 'abilities'}[kind] + f'/{key}.png'
        try: p.write_bytes(urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=30).read())
        except urllib.error.HTTPError: return None           # sebagian innate memang nggak punya ikon
    return Image.open(p).convert('RGB')

def sheet(kind, keys, cols, w, h, out, q):
    with ThreadPoolExecutor(8) as ex: T = list(ex.map(lambda k: tile(kind, k), keys))
    im = Image.new('RGB', (cols * w, -(-len(keys) // cols) * h), '#1f272b'); d = ImageDraw.Draw(im)
    for n, t in enumerate(T):
        x, y = n % cols * w, n // cols * h
        if t: im.paste(t.resize((w, h), Image.LANCZOS), (x, y))
        else: d.polygon([(x + w / 2, y + h * .25), (x + w * .72, y + h / 2), (x + w / 2, y + h * .75), (x + w * .28, y + h / 2)], outline='#eebd4d', width=4)
    im.save(WEB / 'img' / out, quality=q, method=6); print(out, len(keys), 'petak,', sum(t is None for t in T), 'tanpa ikon', (WEB / 'img' / out).stat().st_size // 1024, 'KB')

H, I = js('heroes.js'), js('items.js')
jobs = [('h', [x['k'] for x in H], 16, 256, 144, 'heroes.webp', 80), ('i', [x['k'] for x in I], 16, 88, 64, 'items.webp', 82)]
for g in range(8):
    D = js(f'h/{g}.js'); jobs.append(('a', [k for _, k in sorted((a['i'], a['k']) for d in D.values() for a in d['ab'] if 'i' in a)], 12, 112, 112, f'ab-{g}.webp', 80))
for j in jobs: sheet(*j)
