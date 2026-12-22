#!/usr/bin/env python3
"""Buat data hero dan item dari odota/dotaconstants, dibandingkan dengan patch 7.35 (Desember 2023).

Pakai: python3 build_data.py /path/ke/clone/dotaconstants   (clone penuh, bukan --depth 1)
Hasil: ../docs/dota2/data/{heroes,items}.js dan data/h/<0..7>.js
"""
import html, json, re, subprocess, sys
from pathlib import Path

SRC = Path(sys.argv[1])
HERE = Path(__file__).resolve().parent
OUT = HERE.parent / 'docs' / 'dota2' / 'data'
OLD_REV = '3224811'            # commit 26 Des 2023, data patch 7.35
SINCE = '7_36'                 # catatan patch yang ditampilkan mulai versi ini
EXTRA = HERE / 'extra'         # data tambahan (deskripsi yang kosong, statistik), opsional

new = lambda f: json.load(open(SRC / 'build' / f'{f}.json'))
def old(f):
    return json.loads(subprocess.check_output(['git', '-C', str(SRC), 'show', f'{OLD_REV}:build/{f}.json']))
def extra(f, d):
    p = EXTRA / f'{f}.json'
    return json.load(open(p)) if p.exists() else d

def clean(s):
    s = re.sub(r'<br\s*/?>', '\n', s or '')
    s = re.sub(r'<[^>]+>', '', s).replace('\\"', '"').replace('%%', '%')
    return re.sub(r'[ \t]+', ' ', html.unescape(s)).strip()

H, A, HA, AG, IT, PN = (new(x) for x in ('heroes', 'abilities', 'hero_abilities', 'aghs_desc', 'items', 'patchnotes'))
OH, OA, OHA, OAG, OIT = (old(x) for x in ('heroes', 'abilities', 'hero_abilities', 'aghs_desc', 'items'))
DESC = extra('ability_desc', {})
STATS = extra('hero_stats', {})
VALS = extra('desc_values', {})          # angka untuk token %nama% yang tidak diisi di sumber
THIN = extra("thin_builds", {})            # build hero yang jarang dipakai pro, dihitung sejak 7.41

# posisi untuk hero yang sampel pro-nya terlalu sedikit, menurut kebiasaan umum
POS_MANUAL = dict(arc_warden=[1, 2, 4], bane=[5, 4], bex=[2, 5], bloodseeker=[1, 2], broodmother=[2, 3], crystal_maiden=[5], drow_ranger=[1],
    elder_titan=[1, 4], huskar=[2, 3], legion_commander=[3], leshrac=[2], lina=[2, 1], medusa=[1], meepo=[1, 2], pugna=[5, 4], razor=[3, 1],
    shadow_shaman=[5, 4], skywrath_mage=[4, 5], snapfire=[4, 5], spectre=[1], tinker=[2], treant=[5, 4], vengefulspirit=[4, 5], visage=[3, 5],
    skeleton_king=[1, 3], zuus=[2, 4], ogre_magi=[5, 4], silencer=[5, 4], pudge=[4, 2, 3], undying=[5, 3], marci=[2, 4, 3], lycan=[3, 1])

def fill(s, key):
    s = s.replace(' with a NaNs cooldown between uses', '')
    s = re.sub(r'%([a-z_]+)%', lambda m: VALS.get(key, {}).get(m[1], 'X'), s)
    return re.sub(r'(?<![<>\w])=(?=\d)', '', s)

def positions(key, st):
    if key in POS_MANUAL: return POS_MANUAL[key]
    c = {int(p): n for p, n in st.get('pos', {}).items()}; tot = sum(c.values()) or 1
    return [p for p, n in sorted(c.items(), key=lambda x: -x[1]) if n / tot >= .15] or [max(c, key=c.get)]

def tidy(L, least=25):
    """buang komponen yang item jadinya sudah ada di daftar"""
    have = {x[0] for x in L if x[1] >= least}; comp = {c for k in have for c in ls((IT.get(k) or {}).get('components'))}
    drop = (comp - {'blink', 'ultimate_scepter', 'echo_sabre', 'magic_wand', 'phase_boots', 'arcane_boots', 'radiance', 'maelstrom', 'basher', 'invis_sword',
                    'yasha', 'armlet', 'urn_of_shadows', 'mekansm', 'headdress', 'witch_blade', 'specialists_array'}) | {'pers', 'soul_booster', 'oblivion_staff'}
    return [x for x in L if x[1] >= least and x[0] not in drop]

def builds(key, st, pos):
    r = [dict(p=p, n=n, s=742, i=tidy(L)) for p in pos for n, L in [st.get('its', {}).get(str(p), [0, []])[:2]] if n >= 8]
    if not r and key in THIN: r = [dict(p=pos[0], n=THIN[key][0], s=741, i=tidy(THIN[key][1]))]
    return r
NAMEFIX = {'Ring Master': 'Ringmaster'}
AG = {x['hero_name']: x for x in AG}; OAG = {x['hero_name']: x for x in OAG}
ls = lambda v: v if isinstance(v, list) else [] if v in (None, False) else [v]
seq = lambda v: ' / '.join(map(str, ls(v)))

def ability(k, src):
    a = src.get(k) or {}
    beh = ls(a.get('behavior'))
    d = clean(a.get('desc')) or DESC.get(k, '')
    r = dict(k=k, n=a.get('dname'), d=d, b=[x for x in beh if x not in ('Hidden',)], hidden='Hidden' in beh)
    if a.get('is_innate'): r['innate'] = 1
    for s, t in (('mc', 'mc'), ('cd', 'cd'), ('dmg_type', 'dt'), ('bkbpierce', 'bkb'), ('dispellable', 'disp')):
        if a.get(s) and 'undefined' not in seq(a[s]): r[t] = seq(a[s])
    r['a'] = [[clean(x.get('header', '')).rstrip(':').capitalize(), seq(x.get('value'))] for x in a.get('attrib') or []
              if not x.get('generated') and x.get('header') and x.get('value') not in ('', '0', None)]
    return r

def kit(name, src, ha):
    out, seen = [], set()
    for k in ha.get(name, {}).get('abilities', []):
        if k == 'generic_hidden' or k in seen: continue
        seen.add(k); a = ability(k, src)
        if a['n'] and (a['d'] or a.get('innate')): out.append(a)
    return out

def talents(name, src, ha):
    t = {}
    for x in ha.get(name, {}).get('talents', []):
        n = clean((src.get(x['name']) or {}).get('dname'))
        if n: t.setdefault(x['level'], []).append(n)
    return [t.get(i, []) for i in (1, 2, 3, 4)]

def notes(key):
    """catatan patch per versi; facet sudah dihapus di 7.41 jadi barisnya dibuang"""
    res = []
    for ver, v in PN.items():
        if ver < SINCE or key not in v['heroes']: continue
        rows = []
        for sec, lines in v['heroes'][key].items():
            if 'facet' in sec or sec.endswith('_Title'): continue
            info = sec.endswith('_info'); base = sec[:-5] if info else sec
            base = base.replace('hero_innate_', '')
            title = {'general': 'Umum', 'talents': 'Talent'}.get(base) or (A.get(base) or OA.get(base) or {}).get('dname') \
                or base.replace(key + '_', '').replace('_', ' ').title()
            lines = [clean(x) for x in ls(lines)]
            lines = [x for x in lines if x and 'comprehensive Spell Power' not in x and 'comprehensive Pip' not in x]
            if lines: rows.append([title, lines])
        if rows: res.append([ver.replace('_', '.'), rows])
    return res[::-1]

STAT = [('move_speed', 'Move speed'), ('attack_range', 'Attack range'), ('base_armor', 'Armor dasar'),
        ('base_str', 'STR awal'), ('str_gain', 'STR per level'), ('base_agi', 'AGI awal'), ('agi_gain', 'AGI per level'),
        ('base_int', 'INT awal'), ('int_gain', 'INT per level')]

def agh(x):
    if not x: return {}
    r = {}
    for s in ('scepter', 'shard'):
        if x.get(f'has_{s}') and clean(x.get(f'{s}_desc')):
            r[s] = [x.get(f'{s}_skill_name') or '', clean(x[f'{s}_desc'])]
    return r

(OUT / 'h').mkdir(parents=True, exist_ok=True)
index, detail = [], {}
for hid, h in H.items():
    name = h['name']; key = name[14:]; o = OH.get(hid)
    now, was = kit(name, A, HA), kit(name, OA, OHA)
    ag, oag = agh(AG.get(name)), agh(OAG.get(name))
    granted = {v[0] for v in list(ag.values()) + list(oag.values())}
    names = {a['n'] for a in now}; wnames = {a['n'] for a in was}
    core = lambda L: [a for a in L if not a.get('innate') and not a['hidden'] and a['n'] not in granted]
    added = [a['n'] for a in core(now) if a['n'] not in wnames] if o else []
    gone = [a['n'] for a in core(was) if a['n'] not in names]
    stat = [[lab, o[s], h[s]] for s, lab in STAT if o and o[s] != h[s]] if o else []
    if not o: level = 'baru'
    elif len(gone) + len(added) >= 2: level = 'rework'
    elif gone or added or o['primary_attr'] != h['primary_attr']: level = 'beda'
    else: level = 'mirip'
    e = dict(id=int(hid), k=key, n=NAMEFIX.get(h['localized_name'], h['localized_name']), attr=h['primary_attr'],
             atk=h['attack_type'][0], lv=level, al=h.get('aliases', []))
    if o and o['primary_attr'] != h['primary_attr']: e['oa'] = o['primary_attr']
    st = STATS[key]; e['pos'] = positions(key, st); e['b'] = builds(key, st, e['pos'])
    e['st'] = dict(pub=st['pub'], low=st['low'], pro=st['pro'])
    index.append(e)
    for a in now: a['d'] = fill(a['d'], key)
    for g in (ag, oag):
        for v in g.values(): v[1] = fill(v[1], key)
    d = dict(stat=stat, base=dict(ms=h['move_speed'], range=h['attack_range'], armor=h['base_armor'],
             str=[h['base_str'], h['str_gain']], agi=[h['base_agi'], h['agi_gain']], int=[h['base_int'], h['int_gain']]),
             ab=now, tal=talents(name, A, HA), otal=talents(name, OA, OHA) if o else [], agh=ag, oagh=oag,
             added=added, gone=[dict(n=a['n'], d=a['d']) for a in core(was) if a['n'] in gone], notes=notes(key))
    detail[key] = d
index.sort(key=lambda e: e['n'])
CHUNK = 16                                      # detail 16 hero per file; `i` = nomor petak ikon di sprite ab-<file>.webp
for g in range(0, len(index), CHUNK):
    part, n = {e['k']: detail[e['k']] for e in index[g:g + CHUNK]}, 0
    for d in part.values():
        for a in d['ab']:
            if not a['hidden'] or a.get('innate'): a['i'] = n; n += 1
    (OUT / 'h' / f'{g // CHUNK}.js').write_text(f'(window.HERO_D=window.HERO_D||[])[{g // CHUNK}]=' + json.dumps(part, ensure_ascii=False, separators=(',', ':')) + ';\n')
(OUT / 'heroes.js').write_text('window.HEROES=' + json.dumps(index, ensure_ascii=False, separators=(',', ':')) + ';\n')

# ---------- item ----------
REMOVED_NOW = set()
for ver, v in PN.items():                       # status keluar/masuk toko mengikuti catatan patch
    if ver <= '7_33': continue
    for k, lines in v['items'].items():
        first = clean(ls(lines)[0]) if ls(lines) else ''
        if re.match(r'(Item removed from the game|Item Cycled Out|Removed$)', first): REMOVED_NOW.add(k)
        elif re.match(r'(New .*Item|New Tier|Returning|Reworked)', first): REMOVED_NOW.discard(k)

def item_notes(k):
    r = []
    for ver, v in PN.items():
        if ver < SINCE or k not in v['items']: continue
        L = [clean(x) for x in ls(v['items'][k])]
        L = [x for x in L if x and 'comprehensive' not in x]
        if L: r.append([ver.replace('_', '.'), L])
    return r[::-1]

NEUTRAL = {}
for ver, v in PN.items():                       # sistem artifact dimulai di 7.38, item lama yang tidak disebut lagi = keluar
    if ver < '7_38': continue
    for k, lines in v['items'].items():
        for l in map(clean, ls(lines)):
            m = re.match(r'(?:New|Returning(?: as a)?|Reworked into|Now is a)n? Tier (\d) (?:Neutral |Active )?Artifact', l) or re.match(r'Tier changed from \d to (\d)', l)
            if m: NEUTRAL[k] = int(m[1])
SHOP_SKIP = {'trident', 'recipe', 'ultimate_scepter_roshan', 'aghanims_shard_roshan', 'courier', 'flying_courier', 'royale_with_cheese', 'cheese',
             'diffusal_blade_2', 'necronomicon', 'necronomicon_2', 'necronomicon_3', 'pocket_roshan', 'refresher_shard', 'stout_shield', 'tango_single',
             'tome_of_knowledge', 'wraith_pact'}   # drop Roshan, atau sudah hilang sebelum 2023
items = []
for k, i in IT.items():
    if k.startswith('recipe') or not i.get('dname'): continue
    o = OIT.get(k); price = i.get('cost') or 0
    neutral = k in NEUTRAL and not price and not k.startswith('enhancement_')
    if not price and not neutral and k not in ('horn_of_battle', 'ward_observer'): continue
    if k in SHOP_SKIP: continue
    e = dict(k=k, n=i['dname'], c=price, ab=[[a['type'], a['title'], clean(a['description'])] for a in i.get('abilities') or []],
             at=[clean(re.sub(r'\{value\}', seq(a['value']), a['display'])) for a in i.get('attrib') or [] if a.get('display')],
             parts=[IT[p]['dname'] for p in ls(i.get('components')) if p in IT], notes=item_notes(k))
    if neutral: e['t'] = NEUTRAL[k]
    if neutral and (k in REMOVED_NOW or NEUTRAL[k] > 4): continue
    if k in REMOVED_NOW: e['s'] = 'hilang'
    elif not o or (not o.get('cost') and price): e['s'] = 'baru'
    elif price and o['cost'] != price: e['oc'] = o['cost']
    items.append(e)
items.sort(key=lambda e: e['n'])
(OUT / 'items.js').write_text('window.ITEMS=' + json.dumps(items, ensure_ascii=False, separators=(',', ':')) + ';\n')

if __name__ == '__main__':
    from collections import Counter
    print(len(index), Counter(e['lv'] for e in index)); print('rework:', [e['n'] for e in index if e['lv'] == 'rework'])
    print('items', len(items), Counter(e.get('s') for e in items)); print('baru', [(e['n'], e['c'], e.get('t')) for e in items if e.get('s') == 'baru'])
    print('hilang', [e['n'] for e in items if e.get('s') == 'hilang'])
    print('neutral', {t: [e['n'] for e in items if e.get('t') == t and e.get('s') != 'hilang'] for t in range(1, 6)})
    print('kosong', [a['k'] for d in detail.values() for a in d['ab'] if not a['d']])
