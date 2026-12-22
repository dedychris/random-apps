import os,json,collections,statistics as st
rows=json.load(open('pm.json')); win={m['match_id']:m['radiant_win'] for m in json.load(open('matches.json'))}
H=json.load(open(os.environ.get('DOTACONST', 'dotaconstants')+'/build/heroes.json')); IT=json.load(open(os.environ.get('DOTACONST', 'dotaconstants')+'/build/items.json')); hs={x['id']:x for x in json.load(open('heroStats.json'))}
teams=collections.defaultdict(list)
for r in rows: teams[(r['match_id'],r['player_slot']<128)].append(r)
pos={}
for t,ps in teams.items():
    if len(ps)!=5 or any(p['g10'] is None or p['lane_role'] is None for p in ps): continue
    left=sorted(ps,key=lambda p:-(p['lh10'] or 0)); role={}
    for ln,pp in((2,2),(1,1),(3,3)):
        c=[p for p in left if p['lane_role']==ln and id(p) not in role]
        if c: role[id(c[0])]=pp
    if sorted(role.values())!=[1,2,3]: continue
    rest=[p for p in ps if id(p) not in role]
    rest.sort(key=lambda p:(p['lane_role']!=1, p['g10']))   # support safelane = 5
    role[id(rest[0])]=5; role[id(rest[1])]=4
    for p in ps: pos[(p['match_id'],p['player_slot'])]=role[id(p)]
print(len(pos)/10,'match terklasifikasi')
out={}
BOOT={'power_treads','phase_boots','arcane_boots','tranquil_boots','travel_boots','guardian_greaves','boots_of_bearing'}
SKIP={'magic_stick','ward_dispenser','boots','travel_boots_2'}
for h in H.values():
    rs=[r for r in rows if r['hero_id']==h['id']]; c=collections.Counter(pos.get((r['match_id'],r['player_slot'])) for r in rs); c.pop(None,None)
    s=hs[h['id']]; n=sum(c.values())
    e=dict(pub=[s['pub_pick'],round(100*s['pub_win']/max(1,s['pub_pick']),1)],low=round(100*sum(s[f'{i}_win'] for i in(1,2,3,4))/max(1,sum(s[f'{i}_pick'] for i in(1,2,3,4))),1),pro=len(rs),pos={k:v for k,v in c.most_common()})
    its={}
    for p,k in c.items():
        if k<6 and k<.3*n: continue
        rr=[r for r in rs if pos.get((r['match_id'],r['player_slot']))==p and r['purchase_log']]
        first=collections.defaultdict(list); start=collections.Counter()
        for r in rr:
            seen={}
            for o in r['purchase_log']:
                if o['time']<0: start[o['key']]+=1
                seen.setdefault(o['key'],o['time'])
            for i,t in seen.items(): first[i].append(t)
        L=[]
        for i,t in first.items():
            it=IT.get(i,{}); 
            if i in SKIP or i.startswith('recipe'): continue
            if not(it.get('components') or i in('blink','gem','ghost','aghanims_shard')): continue
            if (it.get('cost') or 0)<400 and i!='aghanims_shard': continue
            if len(t)/len(rr)>=.18: L.append([i,round(100*len(t)/len(rr)),round(st.median(t)/60)])
        L.sort(key=lambda x:x[2]); its[p]=[len(rr),L,[[a,round(b/len(rr),1)] for a,b in start.most_common(9)]]
    e['its']=its; out[h['name'][14:]]=e
json.dump(out,open('hstat.json','w'))
if __name__=='__main__':
    for k,e in sorted(out.items()): print(k,'pub',e['pub'],'low',e['low'],'pro',e['pro'],e['pos'])
