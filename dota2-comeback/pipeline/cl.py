import os,json,sys,collections,statistics as st
rows=json.load(open('pm.json')); left=json.load(open('left.json')); win={m['match_id']:m['radiant_win'] for m in json.load(open('matches.json'))}
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')); sys.argv=['x',os.environ.get('MAPDATA', 'dota-interactive-map')]
import build_map as b, numpy as np
from pathlib import Path
b.SRC=Path(os.environ.get('MAPDATA', 'dota-interactive-map'))
P=[]
for r in rows:
    rad=r['player_slot']<128
    for t in('obs_log','sen_log'):
        for o in r[t] or []:
            L=left.get(f"{r['match_id']}_{o['ehandle']}"); life=min(L[0]-o['time'],360 if t[0]=='o' else 420) if L else None
            P.append(dict(t=t[:3],s='rad' if rad else 'dire',tm=o['time'],x=(o['x']-128)*128,y=(o['y']-128)*128,z=o['z'],m=r['match_id'],life=life,dw=bool(L and L[1]),w=win[r['match_id']]==rad))
PH=[('lane',-200,480),('mid',480,1500),('late',1500,99999)]
def cluster(pts,R=330,top=12):
    pts=list(pts); out=[]; X=np.array([[p['x'],p['y']] for p in pts]); alive=np.ones(len(pts),bool)
    while alive.any() and len(out)<top:
        A=X[alive]; H=collections.Counter(map(tuple,(A//128).astype(int)))
        # pusat awal: sel dengan tetangga terbanyak
        best=max(H,key=lambda c:sum(H.get((c[0]+i,c[1]+j),0) for i in(-1,0,1) for j in(-1,0,1)))
        c=np.array(best)*128+64.
        for _ in range(6):
            d=np.hypot(*(X-c).T); s=alive&(d<R)
            if not s.any(): break
            c=np.median(X[s],axis=0)
        d=np.hypot(*(X-c).T); s=alive&(d<R); idx=np.nonzero(s)[0]
        # titik wakil = ward asli terdekat ke median
        rep=pts[idx[np.argmin(d[idx])]]
        out.append((rep,[pts[i] for i in idx])); alive&=~s
    return out
if __name__=='__main__':
    n=len({p['m'] for p in P}); print(n,len(P))
    res=[]
    for ty in('obs','sen'):
        for s in('rad','dire'):
            for ph,a,z in PH:
                pts=[p for p in P if p['t']==ty and p['s']==s and a<=p['tm']<z]
                print('##',ty,s,ph,len(pts))
                for rep,g in cluster(pts,top=14 if ty=='obs' else 8):
                    ms=len({p['m'] for p in g}); lf=[p['life'] for p in g if p['life'] is not None]
                    e=dict(t=ty,s=s,p=ph,x=round(rep['x']),y=round(rep['y']),z=rep['z'],n=len(g),pct=round(ms/n*100),life=round(st.median(lf)) if lf else None,dw=round(100*sum(p['dw'] for p in g)/len(g)),wr=round(100*sum(p['w'] for p in g)/len(g)),tm=round(st.median(p['tm'] for p in g)/60,1))
                    res.append(e); print(e['x'],e['y'],'z',e['z'],'n',e['n'],f"{e['pct']}%",'life',e['life'],'dw',e['dw'],'t',e['tm'],'wr',e['wr'])
    json.dump(res,open('clusters.json','w'))
