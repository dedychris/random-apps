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
for ty,top,R in(('obs',40,380),('sen',24,380)):
    for i,(rep,g) in enumerate(cluster([p for p in P if p['t']==ty],R=R,top=top)):
        e=dict(id=f'{ty[0]}{i}',t=ty,x=round(rep['x']),y=round(rep['y']),n=len(g),use={})
        for s in('rad','dire'):
            row=[]
            for ph,a,b in cl.PH:
                q=[p for p in g if p['s']==s and a<=p['tm']<b]; lim=355 if ty=='obs' else 415
                lf=[p['life'] for p in q if p['life'] is not None]
                row.append([round(100*len({p['m'] for p in q})/NM),round(100*sum(l<lim for l in lf)/len(lf)) if len(lf)>=8 else None,round(st.median(lf)/60,1) if len(lf)>=8 else None])
            e['use'][s]=row
        e['zone']=next((f['properties']['name'] for f in z['features'] if inside(e['x'],e['y'],[c[:2] for c in f['geometry']['coordinates'][0]])),'?')
        out.append(e)
json.dump(out,open('uniq.json','w'))
