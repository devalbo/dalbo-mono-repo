import json,collections,re,os,glob
j=json.load(open('/private/tmp/claude-501/s/360792747782/scratchpad/s31/scenarios.json'))
occ=collections.Counter(); S=['sqlite','evolu','jsonl-fs','parity']; per=collections.defaultdict(list)
for t in j['testResults']: per[os.path.basename(t['name'])].append(t)
# tags from the features, by title
FE='/private/tmp/claude-501/s/360792747782/scratchpad/s31/copy/docs/dalbo/features/'
# identify the set by what ran: signature of skipped titles
sig=collections.defaultdict(collections.Counter)
tot=[0]*4; n=[0]*4
parity_ran=collections.Counter(); js=collections.Counter(); njs=collections.Counter()
for f,ts in per.items():
    for i,t in enumerate(ts):
        for a in t['assertionResults']:
            if a['status']!='passed': continue
            tot[i]+=a['duration']; n[i]+=1
            if '@parity' in a['title']: parity_ran[i]+=1
            if '@json-store' in a['title']: js[i]+=1
            if '@no-json-store' in a['title']: njs[i]+=1
print('entries a file',collections.Counter(len(x) for x in per.values()))
print('by occurrence',[round(x/1000) for x in tot],n,'parity',dict(parity_ran),'json',dict(js),'nojson',dict(njs))
print([a['title'] for a in per['facts-copy.feature'][0]['assertionResults']][:4])
print('---')
only=collections.defaultdict(list); T=0; wrote=collections.defaultdict(float)
for f,ts in per.items():
    k=[{(a['fullName'],i):a for i,a in enumerate(t['assertionResults'])} for t in ts]
    for key in k[0]:
        st=[m.get(key,{}).get('status') for m in k]
        if st[3]!='passed' and 'passed' in st[:3]:
            only[f].append((key[0][-70:],[S[i] for i in range(3) if st[i]=='passed'],round(sum(m[key]['duration'] for m in k[:3] if m[key]['status']=='passed'))))
for f,v in only.items():
    print(f,len(v),sum(x[2] for x in v)); 
    if f!='secrets-scan.feature' and len(v)<12: [print('   ',x) for x in v]
