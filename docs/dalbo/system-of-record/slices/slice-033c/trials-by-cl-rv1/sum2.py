import sys,json
r=[json.loads(l) for l in open(sys.argv[1]) if l.startswith('{')]
for n in ("look","write","reading for the pages"):
    v=sorted(x['holds'][n] for x in r if n in x['holds'])
    if v: print(f"  {n:22} {len(v)} holds, sum {sum(v)}, each {v[0]} to {v[-1]}, longest wait {max(x['waits'].get(n,0) for x in r)}")
print("  ALL HOLDS OF THE STORE:",sum(sum(x['holds'].values()) for x in r),"ms, for",len(r),"commands; new ids asked", sorted(x['asked'] for x in r)[-1],"at most")
print("  pages:",[x['did'] for x in r],"| their lock held",[x['pagesHeld'] for x in r if x['pagesHeld']],"| whole command",min(x['whole'] for x in r),"to",max(x['whole'] for x in r))
