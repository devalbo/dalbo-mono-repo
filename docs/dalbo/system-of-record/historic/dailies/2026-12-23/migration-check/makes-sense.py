from load import *
R=rows(); by={r['id']:r for r in R}; T=collections.defaultdict(list)
for r in R: T[r['type']].append(r)
W=T['slikWritten']; name=lambda i:(lambda r:f"{r['writtenByAgent']}/{r['slikNumber']}")(by[i])
print('span',min(r['atTime'] for r in W),max(r['atTime'] for r in W)); print(collections.Counter(r['writtenByAgent'] for r in W))
q=collections.defaultdict(list)
for r in W: q[r['writtenByAgent']].append(r)
for a,l in q.items():
    l.sort(key=lambda r:r['slikNumber']); b=[(x['slikNumber'],x['atTime'],y['slikNumber'],y['atTime']) for x,y in zip(l,l[1:]) if y['atTime']<x['atTime']]; print(a,'numbers out of time order',len(b),b[:4])
    h=max(zip(l,l[1:]),key=lambda p:p[1]['atTime'][:10]>p[0]['atTime'][:10])
to=collections.defaultdict(set); [to[r['slikId']].add(r['toAgent']) for r in T['slikAddressedTo']]
print('addressed to nobody',[name(r['id']) for r in W if r['id'] not in to][:20]); print(collections.Counter(a for s in to.values() for a in s))
seen=collections.defaultdict(list); [seen[(r['slikId'],r['seenByAgent'])].append(r['atTime']) for r in T['slikSeen']]
un=[(name(i),a,by[i]['atTime'][:16]) for i,s in to.items() for a in s if (i,a) not in seen and a.startswith('cl-')]
print('never seen',len(un),sorted(un,key=lambda x:x[2])[:25],collections.Counter(x[1] for x in un))
early=[(name(k[0]),k[1],by[k[0]]['atTime'],min(v)) for k,v in seen.items() if min(v)<by[k[0]]['atTime']]; print('seen before sent',len(early),early[:6])
notto=[(name(k[0]),k[1]) for k in seen if k[1] not in to[k[0]]]; print('seen by one not addressed',len(notto),notto[:6]); print('seen twice',sum(len(v)>1 for v in seen.values()))
rel=T['slikRelatesTo']; print(collections.Counter(r['relation'] for r in rel))
fut=[(name(r['slikId']),name(r['toSlikId'])) for r in rel if by[r['toSlikId']]['atTime']>by[r['slikId']]['atTime']]; print('answers something later',len(fut),fut[:12]); print('to itself',sum(r['slikId']==r['toSlikId'] for r in rel))
have={(r['writtenByAgent'],r['slikNumber']) for r in W}; miss=collections.Counter(); 
for r in W:
    for a,n in re.findall(r'\b(cl-(?:albo1|ops1|rp1|rv1|vk7))(?:/| msg )(\d+)',r['slikText']):
        if (a,int(n)) not in have: miss[(a,int(n))]+=1
print('named in a message, not in the store',sorted(miss.items()))
txt=collections.defaultdict(list); [txt[r['slikText']].append(name(r['id'])) for r in W]; print('empty',[name(r['id']) for r in W if len(r['slikText'].strip())<15],'same text twice',[v for v in txt.values() if len(v)>1 and len({x.split('/')[1] for x in v})>1][:4],sum(len(v)>1 for v in txt.values()))
days=collections.Counter(r['atTime'][:10] for r in W); print(sorted(days.items()))
print('== slices'); st=collections.defaultdict(list); [st[r['sliceId']].append(r) for r in T['sliceStateSet']]
final={}
for s in sorted({r['sliceId'] for r in T['sliceAdded']}):
    l=sorted(st[s],key=lambda r:r['atTime']); final[s]=l[-1]['sliceState'] if l else '-'
    seq=[r['sliceState'] for r in l]; f=[x for x,y in zip(seq,seq[1:]) if x.startswith('landed') or x=='dropped']
    if f: print('moved after final',s,seq)
par={r['sliceId']:r['parentSliceId'] for r in T['sliceAdded']}; own={r['sliceId'] for r in T['sliceOwnerSet']}; sta={r['sliceId'] for r in T['sliceStartedOnBranch']}
for s,f in final.items():
    if par[s] and final[par[s]].startswith('landed') and not (f.startswith('landed') or f=='dropped'): print('parent landed, part not',s,f)
    if f.startswith('landed') and 'building' not in [r['sliceState'] for r in st[s]]: print('landed, never building',s,[r['sliceState'] for r in st[s]])
print('no owner, landed',[s for s,f in final.items() if f.startswith('landed') and s not in own]); print('building',[s for s,f in final.items() if f=='building'])
json.dump(final,open(H+'/final.json','w'))
