"""What ties each store's own tests to dalbo, by import or through a helper. Run from packages/dalbo (slice-031b)."""
import re,os,collections
src=open('/Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/slices/slice-031/checks/packages/split.py').read()
exec(src[src.index('FACTS='):src.index('ok={')])
TURNED={'commands/sliceIds.ts','facts/storeHolding.contract.ts','adapters/ports.ts','pages/paths.ts','pages/kinds.ts','facts/json/pages/pagesShared.ts'}
def im(p):
    s=open(p).read()
    return [(os.path.normpath(os.path.join(os.path.dirname(p),m[3])),' '.join(m[2].split())) for m in re.finditer(r'(?:^|\n)\s*(?:import|export)\s+(type\s+)?([^;]*?)from\s+"(\.[^"]+)"',s)]
def helpers(t,seen):
    for i,_ in im(t):
        if i.startswith('tests/') and i not in seen and os.path.exists(i): seen.add(i); helpers(i,seen)
    return seen
for k in('sqlite','json','evolu'):
    fs=[os.path.join(d,f) for d,_,x in os.walk('tests/unit/facts/'+k) for f in x if f.endswith('.test.ts')]
    print('==',k,len(fs)); own=collections.defaultdict(list); hp=collections.defaultdict(set)
    for t in fs:
        for i,w in im(t):
            if i.startswith('src/') and i[4:] not in TURNED and pk(i[4:]) not in('facts',k): own[os.path.basename(t)].append(i[4:]+' '+w[:70])
        for h in helpers(t,set()):
            for i,w in im(h):
                if i.startswith('src/') and i[4:] not in TURNED and pk(i[4:]) not in('facts',k): hp[h].add(i[4:]+' '+w[:60])
    print(' tests own:'); [print('   ',a,b) for a,b in own.items()]
    print(' through helpers:'); [print('   ',a,sorted(b)) for a,b in hp.items()]
