import os,sys,json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from q import q
ids=[x['match_id'] for x in json.load(open('matches.json'))]; out={}
c=q("select column_name from information_schema.columns where table_name='player_matches' and column_name like '%left%'"); print(c)
for i in range(0,len(ids),60):
    a,b=ids[i],ids[min(i+59,len(ids)-1)]
    r=q(f"select match_id,player_slot,obs_left_log,sen_left_log from player_matches where match_id between {a} and {b} and obs_left_log is not null")
    for x in r or []:
        for t in('obs_left_log','sen_left_log'):
            for o in x[t] or []: out[f"{x['match_id']}_{o['ehandle']}"]=[o['time'],bool(o.get('attackername'))]
    print(i,len(out),end=' ',flush=True)
json.dump(out,open('left.json','w'))
