# slice-020, by cl-rv1: every set of up to four links the loop rule lets in, and whether each slice can still land.
import itertools,sys,time
# slices: q with parts p1,p2; p2 with parts r; b and z outside. PAR: parent
def ups(s,PAR):
    o=[]
    while PAR.get(s): s=PAR[s]; o.append(s)
    return o
def edges(links,S,PAR,deep):
    E={s:set() for s in S}
    for a,b in links: E[a].add(b)
    for s in S:
        if PAR.get(s): E[PAR[s]].add(s)
        for u in (ups(s,PAR) if deep else ups(s,PAR)[:1]):
            for a,b in links:
                if a==u: E[s].add(b)
    return E
def extra(links,S,PAR,E):   # a part waited for from outside waits for its parents below the one they share
    for s in S:
        for b in list(E[s]):
            if PAR.get(b)==s: continue
            for u in ups(b,PAR):
                if u==s or u in ups(s,PAR): break
                E[s].add(u)
    return E
def cyc(E):
    col={}
    def go(n):
        col[n]=1
        for m in E[n]:
            if col.get(m)==1 or (m not in col and go(m)): return True
        col[n]=2; return False
    return any(n not in col and go(n) for n in E)
def lands(links,S,PAR,direct):
    main,par=set(),set()   # direct: a part lands on main by itself
    waits={s:[b for a,b in links if a==s or a in ups(s,PAR)] for s in S}
    def met(b,s):
        if b in main: return True
        if b in par:
            p=PAR[b]
            return p==s or p in ups(s,PAR) or met(p,s)
        return False
    ch=True
    while ch:
        ch=False
        for s in S:
            if s in main or s in par: continue
            if all(k in main or k in par for k in S if PAR.get(k)==s) and all(met(b,s) for b in waits[s]):
                (par if PAR.get(s) and not direct else main).add(s); ch=True
    return len(main)+len(par)==len(S)
SH={"one level":{"q":None,"p1":"q","p2":"q","b":None,"z":None},"two levels":{"q":None,"p":"q","r":"p","b":None,"c":"b"}}
t=time.time()
for name,PAR in SH.items():
    S=list(PAR); pairs=[(a,b) for a in S for b in S if a!=b]
    for rule in ("parent only","all parents","all parents + shared"):
        for direct in (False,True):
            n=stuck=strict=0; ex=ex2=None
            for k in range(1,5):
                for L in itertools.combinations(pairs,k):
                    E=edges(L,S,PAR,rule!="parent only")
                    if rule.endswith("shared"): E=extra(L,S,PAR,E)
                    ok=not cyc(E); go=lands(L,S,PAR,direct); n+=1
                    if ok and not go: stuck+=1; ex=ex or L
                    if not ok and go: strict+=1; ex2=ex2 or L
            print(f"{name} | {rule} | parts land on {'main' if direct else 'parent'} | {n} sets | let in and stuck {stuck} {ex or ''} | refused and could land {strict} {ex2 or ''}")
print(round(time.time()-t,1),"s")
