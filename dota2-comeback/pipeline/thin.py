"""Build buat hero yang jarang dipakai pro, dari semua match di OpenDota sejak 7.41. Hasil: thin.json"""
import os,sys,json,collections,statistics as st
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from q import q
from concurrent.futures import ThreadPoolExecutor
IT=json.load(open(os.environ.get('DOTACONST','dotaconstants')+'/build/items.json')); T741=1774310400
heroes=json.loads(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../docs/dota2/data/heroes.js')).read()[14:-2])
LANE={1:[1],2:[2],3:[3],4:[1,3],5:[1,3]}
H={h['k']:(h['id'],LANE[h['pos'][0]]) for h in heroes if not any(b['s']==742 for b in h['b'])}
GONE={'javelin','angels_demise','helm_of_the_overlord','cornucopia','eternal_shroud','ward_dispenser','magic_stick','boots'}
def one(kv):
    k,(i,lr)=kv
    r=q(f"select pm.lane_role lr, pm.lh_t[11] lh10, pm.purchase_log from player_matches pm join matches m using(match_id) where m.start_time>{T741} and pm.hero_id={i} and pm.purchase_log is not null limit 400") or []
    sup=len(lr)>1
    r=[x for x in r if (x['lh10'] or 0)<25]if sup else [x for x in r if x['lr'] in lr and (x['lh10'] or 0)>=25]
    f=collections.defaultdict(list)
    for x in r:
        s={}
        for o in x['purchase_log']: s.setdefault(o['key'],o['time'])
        for a,t in s.items(): f[a].append(t)
    L=[[a,round(100*len(t)/len(r)),round(st.median(t)/60)] for a,t in f.items() if len(t)/max(1,len(r))>=.2 and a not in GONE and not a.startswith('recipe') and (IT.get(a,{}).get('components') or a in('blink','aghanims_shard')) and ((IT.get(a,{}).get('cost') or 0)>=400 or a=='aghanims_shard')]
    return k,len(r),sorted(L,key=lambda x:x[2])
with ThreadPoolExecutor(3) as ex: R=list(ex.map(one,H.items()))
json.dump({k:[n,L] for k,n,L in R if n>=8},open('thin.json','w'))
print(len(R),'hero')
