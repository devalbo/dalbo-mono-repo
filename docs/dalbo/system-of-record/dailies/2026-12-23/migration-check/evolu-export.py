import csv,sys
from load import *
csv.field_size_limit(10**9)
R=rows(); by={r['id']:r for r in R}; E={}; hdr={}
for p in glob.glob(H+'/ev/**/*.csv',recursive=True):
    k=os.path.basename(p)[:-4]
    for r in csv.DictReader(open(p,newline='')): E[r['id']]=(k,r)
print('Evolu rows',len(E)); only=[i for i in E if i not in by]; gone=[i for i in by if i not in E]
print('only in Evolu',len(only),collections.Counter(E[i][0] for i in only)); 
new=[i for i in gone if by[i]['atTime']>'2026-12-23T18:35']; print('only in JSON',len(gone),'of them written since the copy or near it',len(new),collections.Counter(by[i]['type'] for i in gone))
bad=collections.Counter(); ex={}
for i,(k,r) in E.items():
    j=by.get(i)
    if not j: continue
    if j['type']!=k: bad['kind']+=1
    for f,v in j.items():
        if f in('type','_p'): continue
        a=r.get(f); s='' if v is None else ('true' if v is True else 'false' if v is False else str(v))
        if a is None: bad[('no column',f)]+=1
        elif a!=s and a.replace('\r\n','\n')!=s and not(isinstance(v,bool) and a in('0','1') and int(a)==v): bad[(k,f)]+=1; ex.setdefault((k,f),(a[:80],s[:80]))
print('fields differing',dict(bad),ex)
