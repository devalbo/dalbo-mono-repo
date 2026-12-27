from load import *
R=rows(); by={r['id']:r for r in R}
snake=lambda s: re.sub(r'([A-Z])',lambda m:'_'+m[1].lower(),s)
def table(d,t):
    c=d.execute(f'select * from "{t}"'); cols=[x[0] for x in c.description]; return [dict(zip(cols,r)) for r in c]
n=db('new'); o=db('old')
def norm(v): return int(v) if isinstance(v,bool) else v
def ms(v):
    from datetime import datetime
    return round(datetime.fromisoformat(v.replace('Z','+00:00')).timestamp()*1000)
types={r['type'] for r in R}
print('sample cols',table(n,'slice_state_set')[0]); 
bad=collections.Counter(); ex={}
for t in types:
    rs=table(n,snake(t)); ids={r['id'] for r in rs}; js={i for i,r in by.items() if r['type']==t}
    if ids^js: print('SET DIFF',t,len(ids-js),len(js-ids))
    for r in rs:
        j=by.get(r['id']); 
        if not j: continue
        for k,v in j.items():
            if k in('type','_p'): continue
            c=snake(k); 
            if c not in r: bad[(t,k,'nocol')]+=1; continue
            a=r[c]; v=norm(v)
            if a!=v and not (isinstance(a,int) and isinstance(v,str) and k.endswith(('Time','At')) and ms(v)==a): 
                bad[(t,k)]+=1; ex.setdefault((t,k),(a,v))
print('SQLite vs JSON field differences',bad,ex)
print('== old in new')
for t in types:
    try: old=table(o,snake(t))
    except Exception as e: print(t,e); continue
    new={r['id']:r for r in table(n,snake(t))}
    lost=[r['id'] for r in old if r['id'] not in new]; ch=[(r['id'],k,v,new[r['id']].get(k)) for r in old if r['id'] in new for k,v in r.items() if new[r['id']].get(k)!=v]
    if old: print(t,len(old),'lost',len(lost),'changed',len(ch),collections.Counter(c[1] for c in ch),ch[:2])
print('== references')
sl={r['sliceId'] for r in R if r['type']=='sliceAdded'}
m=collections.Counter(); e={}
for r in R:
    for k in ('slikId','toSlikId','aboutId','fromSlikId','promptedBySlikId'):
        if r.get(k) and r[k] not in by: m[(r['type'],k)]+=1; e.setdefault((r['type'],k),r)
        elif r.get(k) and k=='aboutId' and by[r[k]]['type']!=r['aboutKind']: m['kind',r['type']]+=1
    for k in('sliceId','parentSliceId'):
        if r.get(k) and r[k] not in sl: m[(r['type'],k,r[k])]+=1
print('dangling',m); print(json.dumps(list(e.values()))[:900])
