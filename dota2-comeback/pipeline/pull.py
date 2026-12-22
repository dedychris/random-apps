import os,sys,json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from q import q
rows=[]; m=q("select match_id,radiant_win,duration,start_time from matches where start_time>1794988800 order by match_id")
ids=[x['match_id'] for x in m]; json.dump(m,open('matches.json','w'))
for i in range(0,len(ids),40):
    a,b=ids[i],ids[min(i+39,len(ids)-1)]
    r=q(f"select match_id,player_slot,hero_id,lane_role,is_roaming,gold_per_min gpm,last_hits lh,lh_t[11] lh10,gold_t[11] g10,obs_log,sen_log,purchase_log,item_0,item_1,item_2,item_3,item_4,item_5,item_neutral from player_matches where match_id between {a} and {b}")
    if r is None: 
        print('fail',i); continue
    rows+=r; print(i,len(r),end=' | ',flush=True)
json.dump(rows,open('pm.json','w')); print(len(rows))
