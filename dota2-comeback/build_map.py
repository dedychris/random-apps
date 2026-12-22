#!/usr/bin/env python3
"""Render gambar map dan data grid vision dari data terrain leamare/dota-interactive-map (ISC).

Pakai: python3 build_map.py /path/ke/dota-interactive-map
Hasil: ../docs/dota2/img/map-742.webp, map-735.webp, ../docs/dota2/data/map.js
"""
import base64, json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SRC = Path(sys.argv[1])
OUT = Path(__file__).resolve().parent.parent / 'docs' / 'dota2'
N, CELL, ORG = 327, 64, -10464        # grid 327x327, 64 unit per sel
S = 6                                  # piksel per sel pada gambar akhir
CROP = 9500                            # setengah lebar area yang ditampilkan

def layers(ver):
    im = np.asarray(Image.open(SRC / f'assets/img/map_data_{ver}.png').convert('RGB')).astype(int)
    L = [im[:, i * N:(i + 1) * N] for i in range(5)]
    elev = L[0][:, :, 0]
    tree = (L[1][:, :, 1] == 0) & (L[1][:, :, 2] == 0)
    return dict(elev=elev, tree=tree, treeElev=L[1][:, :, 0],
                nav=L[2][:, :, 0] == 0, fow=L[3][:, :, 0] == 0, noward=L[4][:, :, 0] == 0)

def data(ver):
    return json.load(open(SRC / f'assets/data/{ver}/mapdata.json'))['data']

def px(x, y):
    """koordinat dunia -> piksel gambar penuh (y ke bawah)"""
    return ((x - ORG) / CELL + .5) * S, (N - 1 - (y - ORG) / CELL + .5) * S

def blur(a, r):
    lo, hi = float(a.min()), float(a.max()) + 1e-6
    im = Image.fromarray(((a - lo) / (hi - lo) * 65535).astype(np.uint16).astype(np.int32), 'I').convert('F')
    # PIL tidak bisa GaussianBlur mode F, jadi pakai konvolusi separable
    k = np.exp(-np.arange(-3 * r, 3 * r + 1) ** 2 / (2 * r * r)); k /= k.sum()
    b = np.asarray(im) / 65535 * (hi - lo) + lo
    b = np.apply_along_axis(lambda m: np.convolve(np.pad(m, 3 * r, 'edge'), k, 'valid'), 0, b)
    return np.apply_along_axis(lambda m: np.convolve(np.pad(m, 3 * r, 'edge'), k, 'valid'), 1, b)

def up(a, mode=Image.BILINEAR):
    return np.asarray(Image.fromarray(a.astype(np.float32), 'F').resize((N * S, N * S), mode))

def playable(g, d):
    """sel yang bisa dicapai jalan kaki dari tengah map (pohon dianggap bisa ditebang), lalu dilebarkan sedikit"""
    walk = ~g['nav'] | g['tree']
    sx, sy, r = N // 2, N // 2, 4            # mulai dari tengah mid lane
    seen = np.zeros_like(walk)
    seen[sy - r:sy + r, sx - r:sx + r] = walk[sy - r:sy + r, sx - r:sx + r]
    while True:
        n = seen.copy()
        n[1:] |= seen[:-1]; n[:-1] |= seen[1:]; n[:, 1:] |= seen[:, :-1]; n[:, :-1] |= seen[:, 1:]
        n &= walk
        if (n == seen).all(): break
        seen = n
    for _ in range(3):
        n = seen.copy()
        n[1:] |= seen[:-1]; n[:-1] |= seen[1:]; n[:, 1:] |= seen[:, :-1]; n[:, :-1] |= seen[:, 1:]
        seen = n
    return seen

def lane_paths(ver):
    p = SRC / f'assets/data/{ver}/path_corner.json'
    return [f['geometry']['coordinates'] for f in json.load(open(p))['features']]

def mix(a, b, t):
    return a + (b - a) * t[..., None]

def render(ver, out, size):
    g = layers(ver); d = data(ver)
    void = g['elev'] >= 250
    e = np.where(void, 0, g['elev'] / 20.0)
    E = up(np.minimum(e, 9), Image.NEAREST)
    Es = blur(E, 3)
    yy, xx = np.mgrid[0:N * S, 0:N * S]
    ry = N * S - yy                                                      # side: 0 Radiant, 1 Dire
    side = np.clip(((xx + ry) / (2 * N * S) - .5) * 9 + .5, 0, 1)
    rad, dire = np.array([98, 112, 66.]), np.array([104, 82, 74.])
    rgb = mix(np.broadcast_to(rad, (*side.shape, 3)), np.broadcast_to(dire, (*side.shape, 3)), side)
    rng = np.random.default_rng(7)
    noise = blur(up(rng.random((N, N)), Image.BICUBIC), 2) - .5
    rgb = rgb * (1 + noise[..., None] * .16)
    # makin tinggi makin terang
    rgb = rgb * (0.62 + 0.115 * np.clip(Es, 0, 7))[..., None]
    # jalur lane
    lane = Image.new('L', (N * S, N * S), 0); dr = ImageDraw.Draw(lane)
    for c in lane_paths(ver):
        dr.line([px(*p[:2]) for p in c], fill=255, width=int(7.5 * S), joint='curve')
    lane = np.asarray(lane.filter(ImageFilter.GaussianBlur(S * 1.6))) / 255.
    rgb = mix(rgb, np.broadcast_to(np.array([150, 128, 92.]), rgb.shape) * (0.62 + 0.09 * np.clip(Es, 0, 7))[..., None], lane * .62)
    # air = lantai river (level 1) dan stream dari data riverflow
    wm = Image.fromarray(((E < 1.5) * 255).astype(np.uint8))
    rf = SRC / f'assets/data/{ver}/riverflow.json'
    if rf.exists():
        wd = ImageDraw.Draw(wm)
        for f in json.load(open(rf))['features']:
            if f['geometry']['type'] == 'Polygon':
                wd.polygon([px(*c[:2]) for c in f['geometry']['coordinates'][0]], fill=235)
    water = blur(np.asarray(wm) / 255., 5)
    w = np.clip((water - .35) * 3, 0, 1)
    rgb = mix(rgb, np.broadcast_to(np.array([34, 82, 100.]), rgb.shape) * (1 + noise[..., None] * .12), w * .92)
    # hillshade, cahaya dari kiri atas
    gy, gx = np.gradient(Es)
    rgb = rgb * np.clip(1 + (gx + gy) * 1.5, .38, 1.55)[..., None]
    # area di luar map dan area tidak bisa dilewati
    nav = blur(up(g['nav'].astype(float), Image.NEAREST), 2)
    rgb = rgb * (1 - .30 * np.clip(nav, 0, 1))[..., None]
    out_ = blur(up((~playable(g, d)).astype(float), Image.NEAREST), 5)
    rgb = mix(rgb, np.broadcast_to(np.array([16, 20, 24.]), rgb.shape), np.clip(out_ * 1.25, 0, 1) * .93)
    im = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8))
    # pohon
    dr = ImageDraw.Draw(im, 'RGBA')
    trees = sorted(d['ent_dota_tree'], key=lambda t: -t['y'])
    for t in trees:
        x, y = px(t['x'], t['y']); r = S * 1.12
        dr.ellipse([x - r + 3, y - r + 4, x + r + 3, y + r + 4], fill=(8, 12, 10, 90))
    for i, t in enumerate(trees):
        x, y = px(t['x'], t['y']); r = S * (1.0 + .16 * ((i * 37) % 7) / 7)
        s = np.clip((t['x'] + t['y']) / 5000 + .5, 0, 1)
        a, b = np.array([38, 66, 34]), np.array([72, 42, 34])
        c = (a + (b - a) * s) * (.9 + .25 * ((i * 53) % 9) / 9)
        dr.ellipse([x - r, y - r, x + r, y + r], fill=(*map(int, c), 255))
        h = c * 1.45
        dr.ellipse([x - r * .62, y - r * .68, x + r * .22, y + r * .16], fill=(*map(int, np.clip(h, 0, 255)), 215))
    x0, y0 = px(-CROP, CROP); x1, y1 = px(CROP, -CROP)
    im = im.crop(tuple(int(round(v)) for v in (x0, y0, x1, y1))).resize((size, size), Image.LANCZOS)
    im.save(out, quality=82, method=6)
    print(out, im.size, out.stat().st_size)

def grid_js():
    g = layers('742'); d = data('742')
    e = g['elev']
    lv = np.where(e >= 250, 15, np.minimum(np.round(e / 20), 14)).astype(np.uint8)
    b = lv | (g['nav'].astype(np.uint8) << 4) | (g['fow'].astype(np.uint8) << 5) | (g['noward'].astype(np.uint8) << 6)
    ty, tx = np.nonzero(g['tree'])
    trees = [[int(x), int(N - 1 - y), int(round(g['treeElev'][y, x] / 20))] for y, x in zip(ty, tx)]
    pick = lambda k: [[round(o['x']), round(o['y'])] for o in d[k]]
    obj = dict(
        rosh=pick('npc_dota_roshan_spawner'), torm=pick('npc_dota_miniboss_spawner'),
        lotus=pick('npc_dota_lotus_pool'), wisdom=pick('npc_dota_xp_fountain'),
        gate=pick('npc_dota_unit_twin_gate'), outpost=pick('npc_dota_watch_tower'),
        watcher=pick('npc_dota_lantern'), power=pick('dota_item_rune_spawner_powerup'),
        bounty=pick('dota_item_rune_spawner_bounty'), shop=pick('ent_dota_shop'),
        fort=pick('npc_dota_fort'), fountain=pick('ent_dota_fountain'),
        rax=pick('npc_dota_barracks'),
        tower=[[round(o['x']), round(o['y']), int(o['subType'][-1])] for o in d['npc_dota_tower']],
        camp=[[round(o['x']), round(o['y']), o['neutralType'], o['pullType'], o['upgrades'].get('maximumCount', 0),
               o['triggerName']] for o in d['npc_dota_neutral_spawner']],
        box=[[[round(p['x']), round(p['y'])] for p in o['points']] for o in d['trigger_multiple']])
    js = dict(n=N, cell=CELL, org=ORG, crop=CROP, grid=base64.b64encode(np.flipud(b).tobytes()).decode(), trees=trees, obj=obj)
    p = OUT / 'data/map.js'
    p.write_text('window.MAP=' + json.dumps(js, separators=(',', ':')) + ';\n'); print(p, p.stat().st_size, len(trees))

if __name__ == '__main__':
    grid_js()
    render('742', OUT / 'img/map-742.webp', 1800)
    render('735', OUT / 'img/map-735.webp', 1200)
