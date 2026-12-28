# Every row of an approved list that went up or came new on main's first-parent line, and whether words came with it. By cl-albo1.
import subprocess as sp,json,collections
g=lambda *a:sp.run(["git",*a],capture_output=True,text=True)
def rows(f,d):
    if f.startswith("naked"): return {k:(v,None) for k,v in d["files"].items()}
    if isinstance(d,list): L=d
    else: L=next((d[k] for k in ("rows","approved","oversized") if k in d),[])
    out={}
    for r in L:
        n=next((r[k] for k in ("most","entries","count") if k in r),None)
        k=json.dumps({a:b for a,b in r.items() if a not in("most","entries","count","approvedBy","approval","why","when")},sort_keys=True)
        out[k]=(n,r.get("approvedBy") or r.get("approval"))
    return out
def top(d): return None if isinstance(d,list) else (d.get("approvedBy") or d.get("approval"))
files=sorted(set(g("ls-files","*.approved.json").stdout.split()))
files=[f for f in files if "/" not in f]
tot=collections.Counter()
for f in files:
    cs=g("log","--first-parent","--format=%h","--reverse","--",f).stdout.split(); prev=None
    for c in cs:
        t=g("show",f"{c}:{f}")
        if t.returncode: prev=None; continue
        d=json.loads(t.stdout); now=rows(f,d)
        if prev is not None:
            pr,pt=prev
            up=[k for k,(n,w) in now.items() if k not in pr or (n is not None and pr[k][0] is not None and n>pr[k][0])]
            nowords=[k for k in up if not now[k][1] or (k in pr and now[k][1]==pr[k][1])]
            if up:
                topnew=top(d)!=pt; tot[(f,"rows up")]+=len(up); tot[(f,"no words on the row")]+=len(nowords); tot[(f,"nor on the list")]+=0 if topnew else len(nowords)
                print(c,f,"up",len(up),"no words of its own",len(nowords),"| list's own words changed" if topnew else "", g("log","-1","--format=%s",c).stdout.strip()[:60])
        prev=(now,top(d))
    print("   ",f,len(cs),"landings changed it")
for k,v in tot.items(): print(k,v)
