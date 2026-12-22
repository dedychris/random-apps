#!/usr/bin/env python3
"""Gabungkan titik ward (hasil pipeline/uniq.py) dengan nama dan penjelasannya. Hasil: ../docs/dota2/data/wards.js"""
import json
from pathlib import Path
HERE = Path(__file__).resolve().parent
CLIFF = 'Lawan juga hafal titik ini. Pasang waktu tim mau main di sini dalam satu atau dua menit ke depan, jangan buat jaga enam menit.'
T = {  # id: (nama, kenapa, tips)
'o0': ('Cliff triangle Radiant', 'Titik paling tinggi di sekitar triangle Radiant, jadi hampir nggak ada yang nutupin. Kelihatan outpost, watcher, dan jalur masuk ke camp ancient.', CLIFF),
'o1': ('Cliff jungle utama Radiant', 'Dari atas sini kelihatan dua camp dan jalur orang jalan di jungle Radiant. Ward paling umum buat cari atau jaga carry yang lagi farm.', CLIFF),
'o2': ('Cliff jungle utama Dire', 'Kembarannya cliff jungle Radiant. Dua camp kelihatan, plus jalur dari mid ke jungle.', CLIFF),
'o3': ('Cliff triangle Dire', 'Kelihatan camp ancient Dire, outpost, dan jalan masuk triangle. Hampir semua area jangkauannya kebuka.', CLIFF),
'o4': ('Rune bawah, pinggir river', 'Kelihatan titik power rune bawah dan orang yang lewat river ke arah mid.', 'Ward awal yang aman: jarang ketahuan dan mid langsung kebantu waktu rune menit 6.'),
'o5': ('Rune bawah, dari sisi jungle Radiant', 'Rune bawah tetap kelihatan, tapi ward-nya nempel ke jungle Radiant. Bagus buat lihat orang keluar dari pit Roshan bawah.', 'Radiant paling sering pakai ini setelah lane selesai.'),
'o6': ('Pinggir bawah, dekat Twin Gate', 'Kelihatan siapa yang keluar masuk Twin Gate bawah dan jalur flank ke lane bawah.', 'Setelah menit 8, ini cara murah buat tahu ada yang mau muncul dari gate.'),
'o7': ('Rune bawah dan tower mid Dire', 'Kelihatan rune bawah sekaligus tower tier 1 mid Dire.', 'Pilihan bagus buat menit 0 kalau mid lu butuh lihat gank dari sisi bawah.'),
'o8': ('Mulut triangle Dire, sisi river', 'Kelihatan satu camp medium, watcher, dan rune bawah dari pinggir high ground.', 'Setelah menit 25, ward Radiant di sini cepat banget hilang. Dire jauh lebih aman pakainya.'),
'o9': ('Rune atas, sisi mid Dire', 'Kelihatan rune atas dan sebagian river di depan mid.', 'Dipakai Dire di hampir satu dari lima game, dan jarang ketahuan di awal.'),
'o10': ('Depan pit Roshan atas', 'Kelihatan pit Roshan atas dan rune atas sekaligus.', 'Pit atas dipakai Roshan sampai menit 15 dan tiap siang sesudahnya. Cocok dipasang semenit sebelum mau ngambil.'),
'o11': ('Secret Shop Radiant', 'Kelihatan secret shop di belakang tower atas Radiant dan jalur orang yang mau motong lane.', 'Buat Dire ini ward gank. Buat Radiant ini pengaman offlaner lawan yang suka nyelinap.'),
'o12': ('High ground stream bawah', 'Lihat pergerakan antara pit Roshan bawah, stream, dan lane bawah.', 'Paling jarang ketahuan di antara ward bawah. Radiant pakai ini banyak di menit 8 sampai 25.'),
'o13': ('Pinggir atas, dekat Twin Gate', 'Kelihatan Twin Gate atas dan satu camp kecil di sebelahnya.', 'Berguna waktu lawan suka mindahin support lewat gate.'),
'o14': ('Rune bawah, dari sisi Dire', 'Kelihatan rune bawah dari pinggir high ground Dire.', 'Sudut pandangnya sempit, tapi aman buat Dire sampai midgame.'),
'o15': ('Rune atas, sisi mid Radiant', 'Kelihatan rune atas dan river di depannya.', 'Kembaran ward rune bawah. Dua-duanya sering dipasang di menit 0.'),
'o16': ('Rune atas, high ground Dire', 'Dire bisa lihat rune atas dan orang yang masuk ke arah Roshan atas.', 'Tahan lama: di menit 8 sampai 25 cuma sekitar satu dari lima yang hilang.'),
'o17': ('Rune atas, di dalam river', 'Kelihatan rune atas dari dasar river.', 'Posisinya rendah, jadi jangkauannya kurang dari separuh. Nilainya di rune, bukan di jungle.'),
'o18': ('Pinggir lane bawah', 'Lihat rotasi ke lane bawah dari sisi luar.', 'Jarang dicek lawan. Pas buat jaga carry Radiant atau cari dia sebagai Dire.'),
'o19': ('Pit Roshan bawah', 'Kelihatan mulut pit Roshan bawah.', 'Pit bawah dipakai tiap malam mulai menit 15. Pasang sebelum malam mulai.'),
'o20': ('Tepi jungle Radiant dekat mid', 'Lihat orang yang keluar masuk jungle Radiant dari mid.', 'Dire pakai ini buat lihat rotasi, Radiant jarang karena mereka sudah ada di situ.'),
'o21': ('Bounty Radiant dan Roshan bawah', 'Kelihatan bounty rune Radiant, watcher, dan pit Roshan bawah sekaligus.', 'Satu ward buat tiga hal. Lawan makin rajin nyarinya setelah menit 25.'),
'o22': ('Depan tower mid Radiant', 'Kelihatan tower mid Radiant dan area last hit di river.', 'Ward lane mid paling populer buat Radiant, tapi hampir separuhnya ketahuan di awal.'),
'o23': ('Tangga jungle Radiant ke river', 'Lihat jalan dari river ke jungle Radiant.', 'Di late game, ward Radiant di sini jarang bertahan dua menit.'),
'o24': ('Outpost Radiant dan rune atas', 'Kelihatan outpost, watcher, satu camp medium, dan rune atas.', 'Ward bertahan yang enak buat Radiant. Buat Dire risikonya dua kali lebih besar.'),
'o25': ('Tepi jungle Dire dekat mid', 'Kelihatan rune atas dan jalan dari mid ke jungle Dire.', 'Radiant pakai ini waktu mau masuk jungle Dire bareng-bareng.'),
'o26': ('Pinggir lane atas', 'Lihat rotasi ke lane atas dan camp kecil di pinggir map.', 'Jarang ketahuan di semua fase.'),
'o27': ('Tower mid Radiant dan rune atas', 'Kelihatan tower mid Radiant dan rune atas.', 'Lebih berguna di 8 menit pertama, setelah itu jarang dipakai.'),
'o28': ('Depan tower mid Dire', 'Kelihatan tower mid Dire dan area last hit mid.', 'Kembaran ward mid Radiant. Dire yang paling sering pakai.'),
'o29': ('Sisi atas lane mid', 'Lihat lane mid dan tower mid Dire dari samping.', 'Khusus fase lane. Setelah menit 8 hampir nggak dipakai.'),
'o30': ('Bounty rune Radiant', 'Kelihatan bounty rune, watcher, dan satu camp di jungle Radiant.', 'Ward gank yang bagus buat Dire karena support Radiant datang ke sini tiap 4 menit.'),
'o31': ('Belakang camp medium Dire', 'Lihat jalan antara lane atas dan jungle Dire.', 'Kalau lu Radiant dan ketinggalan, ini cukup buat tahu carry Dire farm di mana.'),
'o32': ('Stream atas', 'Lihat pergerakan di stream antara lane atas dan pit Roshan.', 'Dire pakai ini banyak di menit 8 sampai 25.'),
'o34': ('Dalam jungle Radiant', 'Kelihatan dua camp, bounty rune, dan watcher.', 'Di late game separuh lebih ketahuan kalau dipasang Radiant.'),
'o35': ('Secret Shop Dire', 'Kelihatan secret shop di belakang tower bawah Dire.', 'Kebalikan dari ward Secret Shop Radiant.'),
'o38': ('Bounty rune Dire', 'Kelihatan bounty rune, watcher, dan dua camp di jungle Dire.', 'Dire di menit 0 hampir nggak pernah kehilangan ward ini.'),
# titik khas lane di menit 0-8
'l0': ('Depan pit Roshan bawah', 'Kelihatan pit Roshan bawah dan power rune bawah dari dasar river.', 'Posisinya rendah, jadi nggak bisa ngintip ke jungle. Pakainya buat lihat orang nyebrang.'),
'l1': ('Lane bawah, dekat Lotus Pool', 'Kelihatan Lotus Pool dan orang yang muter ke lane bawah dari sisi luar.', 'Hampir cuma Radiant yang masang di sini, buat jaga carry mereka.'),
'l2': ('Jungle Radiant, bounty dan camp medium', 'Kelihatan bounty rune Radiant, watcher, dan satu camp medium di samping lane bawah.', 'Radiant biasanya masang ini sebelum menit 1, barengan ngambil bounty.'),
'l4': ('Antara Secret Shop Radiant dan Roshan atas', 'Kelihatan secret shop dan pit Roshan atas, jadi ketahuan siapa yang jalan dari river ke lane atas.', 'Ward Radiant di sini jarang banget ketahuan di awal.'),
'l5': ('River bawah, belakang large camp', 'Lihat jalan dari river ke lane bawah.', 'Large camp di sebelahnya nggak kelihatan karena posisinya lebih tinggi.'),
'l6': ('Dasar river, dekat lane bawah', 'Lihat orang yang nyebrang river ke lane bawah.', 'Dire hampir nggak pernah kehilangan ward ini di awal.'),
'l7': ('Depan tower bawah Radiant', 'Kelihatan tower tier 1 bawah Radiant dan sebagian large camp di samping lane.', 'Hampir separuh ward Dire di sini ketahuan. Jangan masang waktu lawan lihat lu.'),
'l8': ('Belakang tower bawah Radiant', 'Lihat orang yang mau muter ke belakang carry Radiant.', 'Dire lebih banyak pakai ini setelah menit 8.'),
'l9': ('Jungle Dire, bounty dan dua camp', 'Kelihatan bounty rune Dire, watcher, dan dua camp medium di samping lane atas.', 'Ward awal paling pas buat tahu support Dire lagi stack atau nggak. Di fase lane, Dire selalu masang ini sebelum menit 1.'),
'l10': ('Depan tower bawah Dire', 'Kelihatan tower tier 1 bawah Dire dan Lotus Pool.', 'Radiant sering masang ini sebelum creep pertama ketemu.'),
'l11': ('Lane atas, samping Secret Shop Radiant', 'Lihat orang yang keluar dari jungle Radiant ke lane atas.', 'Large camp di sebelahnya ketutup high ground, jadi jangan berharap lihat stack dari sini.'),
'l12': ('Tikungan lane bawah', 'Kelihatan tower tier 1 bawah Radiant dan Lotus Pool.', 'Dire biasanya masang sebelum creep ketemu, tapi 39% ketahuan.'),
'l13': ('Outpost dan Secret Shop Radiant', 'Kelihatan outpost, secret shop, dan watcher di jungle atas Radiant.', 'Dire makin sering pakai ini setelah menit 8, dan separuh lebih ketahuan.'),
's0': ('Deward cliff jungle Radiant', 'Radius sentry di sini nutup cliff yang paling sering diisi observer lawan.', 'Cek titik ini tiap mau farm atau lewat jungle Radiant.'),
's1': ('Deward cliff jungle Dire', 'Sama, buat cliff di jungle Dire.', 'Kalau dia mati dan nggak kelihatan siapa-siapa, tebakan pertama: ada ward di cliff ini.'),
's2': ('Mulut triangle Dire', 'Nutup watcher dan ward pinggir high ground di depan triangle Dire.', 'Sentry nomor satu buat Dire di midgame, dipasang di separuh match pro.'),
's3': ('Deward cliff triangle Radiant', 'Nutup cliff di atas triangle Radiant.', 'Pasang sebelum carry masuk camp ancient.'),
's4': ('Jungle Dire dekat Roshan atas', 'Nutup jalan antara jungle Dire dan pit Roshan atas.', 'Dipakai dua tim di lebih dari 40% match pro pada menit 8 sampai 25.'),
's5': ('Deward cliff triangle Dire', 'Nutup cliff di atas triangle Dire.', 'Penting setelah menit 25, waktu semua orang rebutan area ini.'),
's6': ('Bounty Dire dan Roshan atas', 'Nutup area dekat watcher Dire sampai arah pit Roshan atas.', 'Pasang sebelum ngambil Roshan siang hari.'),
's7': ('Pit Roshan bawah dan jungle Radiant', 'Nutup ward yang ngintip pit Roshan bawah.', 'Pasang sebelum ngambil Roshan malam hari.'),
's8': ('Outpost Radiant', 'Nutup outpost dan mulut triangle Radiant.', 'Sentry nomor satu buat Radiant di midgame.'),
's9': ('Stream bawah', 'Nutup jalur dari Twin Gate bawah ke lane.', 'Sekalian bikin hero invisible susah nyebrang ke sini.'),
's10': ('Block small camp Radiant', 'Sentry di kotak camp bikin creep nggak muncul, jadi support Radiant nggak bisa pull. Radiant sendiri pasang di sini buat cari block lawan.', 'Block buatan Dire hampir selalu ketahuan dalam satu setengah menit. Tetap berguna karena lawan keluar uang dan waktu.'),
's11': ('Jungle Radiant dekat Roshan bawah', 'Nutup jalan dari jungle Radiant ke pit Roshan bawah.', 'Ditaruh dua tim hampir sama seringnya.'),
's12': ('Stream atas', 'Nutup jalur dari Twin Gate atas ke lane.', 'Pasangannya sentry stream bawah.'),
's13': ('Block small camp Radiant, sisi luar', 'Versi yang lebih sering dipakai Dire buat ngunci small camp Radiant dari pull.', '96% hilang, separuhnya dalam satu menit. Jadi pasang pas mau dipakai: tepat sebelum pergantian menit, waktu creep neutral spawn.'),
's14': ('Block large camp Dire', 'Bikin large camp dekat lane atas nggak spawn, jadi Dire susah pull tersambung.', 'Bertahan lebih lama daripada block small camp.'),
's15': ('Block small camp Dire', 'Radiant pasang ini supaya support Dire nggak bisa pull di lane atas.', '95% hilang, separuhnya dalam satu menit. Lawan yang jago langsung ngecek.'),
's16': ('Cari block di small camp Dire', 'Dire pasang ini buat bongkar block Radiant di small camp sendiri.', 'Kalau camp lu nggak spawn di menit 1, langsung pasang sentry di sini.'),
's17': ('Sekitar ancient Dire', 'Nutup jalan masuk ke camp ancient dan cliff di atasnya.', 'Makin sering dipakai setelah menit 25.'),
's18': ('Large camp Radiant', 'Radius sentry nutup large camp Radiant di lane bawah. Dipasang buat block, atau buat nyari block lawan.', 'Tiga dari empat hilang kalau dipasang Radiant di awal.'),
's19': ('Twin Gate bawah', 'Nutup area gate dan ward yang ngintip gate.', 'Pasang kalau lawan punya hero invisible yang suka lewat gate.'),
's20': ('Block small camp Dire, sisi river', 'Pilihan kedua Radiant buat ngunci pull Dire.', 'Ganti-ganti posisi block supaya lawan harus nebak.'),
's21': ('Tengah river mid', 'Nutup observer yang dipasang di depan lane mid.', 'Pasang kalau mid lu keganggu ward di awal.'),
's22': ('Rune bawah', 'Nutup ward di sekitar rune bawah.', 'Dipasang support yang nemenin mid ngambil rune.'),
's23': ('Rune atas', 'Nutup ward di sekitar rune atas.', 'Pasangannya sentry rune bawah.'),
}
MOVE = {'s10': (3840, -4992)}            # titik rata-rata jatuh di pohon, digeser ke tanah terdekat
MID = 'o4 o5 o7 o9 o14 o15 o16 o17 o20 o22 o23 o25 o27 o28 o29 l0'.split()   # ward mid dan power rune
out = []
for w in json.load(open(HERE / 'extra' / 'ward_spots.json')):
    if w['id'] not in T: continue
    n, why, tip = T[w['id']]; x, y = MOVE.get(w['id'], (w['x'], w['y']))
    out.append(dict(id=w['id'], t=w['t'], x=x, y=y, n=n, why=why, tip=tip, use=w['use'], a='mid' if w['id'] in MID else 'top' if y > x else 'bot'))
(HERE.parent / 'docs/dota2/data/wards.js').write_text('window.WARDS=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(out), 'titik')
