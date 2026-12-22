import os,json,sys,collections,statistics as st,subprocess
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import cl; import numpy as np
P,cluster=cl.P,cl.cluster; NM=len({p['m'] for p in P})
z=json.load(open(os.environ.get('MAPDATA', 'dota-interactive-map')+'/assets/data/742/map_zones.json'))
def inside(x,y,poly):
    c=False
    for (a,b),(d,e) in zip(poly,poly[1:]+poly[:1]):
        if (b>y)!=(e>y) and x<(d-a)*(y-b)/(e-b)+a: c=not c
    return c
out=[]
used=set()                                    # ward yang sudah masuk salah satu titik
LANE=lambda p:p['t']=='obs' and p['tm']<480 and abs(p['x']-p['y'])>4300 and id(p) not in used
# 'l' = titik khas lane atas/bawah di menit 0-8 yang kalah jumlah dari ward midgame, jadi dicari terpisah dari sisa ward
for ty,top,R in(('obs',40,380),('sen',24,380),('lane',14,380)):
    src=[p for p in P if (LANE(p) if ty=='lane' else p['t']==ty)]
    for i,(rep,g) in enumerate(cluster(src,R=R,top=top)):
        if ty=='obs': used|={id(p) for p in g}
        if ty=='lane': g=[p for p in P if p['t']=='obs' and id(p) not in used and (p['x']-rep['x'])**2+(p['y']-rep['y'])**2<R*R]
        e=dict(id=f'{ty[0]}{i}',t='sen' if ty=='sen' else 'obs',x=round(rep['x']),y=round(rep['y']),n=len(g),use={})
        for s in('rad','dire'):
            row=[]
            for ph,a,b in cl.PH:
                q=[p for p in g if p['s']==s and a<=p['tm']<b]; lim=415 if ty=='sen' else 355
                lf=[p['life'] for p in q if p['life'] is not None]
                row.append([round(100*len({p['m'] for p in q})/NM),round(100*sum(l<lim for l in lf)/len(lf)) if len(lf)>=8 else None,round(st.median(lf)/60,1) if len(lf)>=8 else None])
            e['use'][s]=row
        e['zone']=next((f['properties']['name'] for f in z['features'] if inside(e['x'],e['y'],[c[:2] for c in f['geometry']['coordinates'][0]])),'?')
        out.append(e)
json.dump(out,open('uniq.json','w'))
