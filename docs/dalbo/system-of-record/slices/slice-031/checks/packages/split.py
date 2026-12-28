import re,os,collections
root='packages/dalbo/src'; imp=[]; loc={}
for d,_,fs in os.walk(root):
    for f in fs:
        if f.endswith('.ts'):
            p=os.path.join(d,f); s=open(p).read(); r=os.path.relpath(p,root); loc[r]=s.count('\n')
            for m in re.finditer(r'(?:^|\n)\s*(?:import|export)\s+(type\s+)?([^;]*?)from\s+"(\.[^"]+)"|import\("(\.[^"]+)"\)',s):
                t=os.path.normpath(os.path.join(os.path.dirname(r),m[3] or m[4])); imp.append((r,t,'type' if m[1] else 'value',' '.join((m[2] or '').split())))
FACTS={'facts/'+x for x in 'commitFailed.ts enumLiteral.ts storeWriteError.ts factId.ts fieldKinds.ts lockWait.ts relayAddress.ts schema.ts sliceSchema.ts store.ts storeWhere.ts json/lockHeld.ts json/storeLocked.ts'.split()}|{'sliks/labelRules.ts'}
def pk(r):
    if r in FACTS or r.startswith('facts/kinds/'): return 'facts'
    if r.startswith('facts/json/'): return 'json'
    if r.startswith('facts/evolu') : return 'evolu'
    if r.startswith('facts/sqlite') or r in ('facts/openableSqlite.ts','facts/columns.ts'): return 'sqlite'
    return 'dalbo'
ok={('dalbo',x) for x in('facts','json','evolu','sqlite')}|{(x,'facts') for x in('json','evolu','sqlite')}
n=collections.Counter(); l=collections.Counter()
for r,k in loc.items(): n[pk(r)]+=1; l[pk(r)]+=k
print({k:(n[k],l[k]) for k in n})
bad=[(pk(a),pk(b),a,b,t,w) for a,b,t,w in imp if pk(a)!=pk(b) and (pk(a),pk(b)) not in ok]
print(len(bad),'wrong-way imports, in',len({x[2] for x in bad}),'files, of',len(imp))
for x in sorted(bad): print(*x[:2],'|',x[2],'>',x[3],x[4],x[5][:140])
tl=collections.Counter(); 
for d,_,fs in os.walk('packages/dalbo/tests/unit'):
    for f in fs:
        if f.endswith('.test.ts'):
            s=open(os.path.join(d,f)).read(); ds={pk(os.path.normpath(re.sub(r'^(\.\./)+src/','',m))) for m in re.findall(r'from "((?:\.\./)+src/[^"]+)"',s)}
            tl[' + '.join(sorted(ds)) or 'none']+=1
print(tl.most_common())
