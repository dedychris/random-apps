import sys,json,urllib.parse,urllib.request,time
def q(sql):
    u='https://api.opendota.com/api/explorer?sql='+urllib.parse.quote(sql)
    for i in range(3):
        try:
            r=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=90))
            if r.get('err'): print('ERR',r['err'],file=sys.stderr); return None
            return r['rows']
        except Exception as e: print('retry',e,getattr(e,'read',lambda:b'')()[:300],file=sys.stderr); time.sleep(4)
if __name__=='__main__':
    print(json.dumps(q(sys.argv[1]))[:3000])
