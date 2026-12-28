"""slice-059's rule, second version, on every slice of this repo's store. By cl-albo1, 2026-12-27. Reads alone. From the main checkout: python3 -I <this>."""
import json,glob,os,subprocess,collections,time
R="../dalbo-mono-repo-records/docs/dalbo/system-of-record/store/slices/"; n=0
def git(*a):
    global n; n+=1
    r=subprocess.run(["git",*a],capture_output=True,text=True); assert r.returncode==0,(a,r.stderr); return r.stdout
K={}
for p in glob.glob(R+"*/slice.log.jsonl"):
    fs=sorted((json.loads(l) for l in open(p) if l.strip()),key=lambda f:f["atTime"])
    st=[f for f in fs if f["type"]=="sliceStartedOnBranch"]; ss=[f for f in fs if f["type"]=="sliceStateSet"]; ad=[f for f in fs if f["type"]=="sliceAdded"]
    K[os.path.basename(os.path.dirname(p))]=(ss[-1]["sliceState"] if ss else None, st[0] if st else None, ad[-1]["parentSliceId"] if ad else None)
t=time.time(); there=set(git("for-each-ref","--format=%(refname:short)","refs/heads").split())
def line(b,plans): return set(git("for-each-ref","--merged",b,"--format=%(refname:short)","refs/heads").split()), set(git("ls-tree","-r","--name-only",b,"--",*plans).split("\n"))
A={k:(s["sliceBranchName"],s["startsFromBranchName"],s["docLocation"]) for k,(_,s,_) in K.items() if s and s.get("docLocation")}
m,mp=line("main",[d for _,_,d in A.values()]); at={}; rest=collections.defaultdict(list); ontogone=[]
for k,(b,o,d) in A.items():
    at[k]="gone" if b not in there else "on-main" if b in m and d in mp else "nothing-yet" if b in m else "own-work"
    if at[k] in("nothing-yet","own-work") and o!="main": (rest[o] if o in there else ontogone).append(k)
for o,ks in rest.items():
    l,lp=line(o,[A[k][2] for k in ks])
    for k in ks:
        if A[k][0] in l: at[k]="on-started-on" if A[k][2] in lp else "nothing-yet"
ms=(time.time()-t)*1000
owner={A[k][0]:k for k in A}
def is_on(k):
    o=A[k][1] if k in A else None
    return owner.get(o) or K[k][2]
seen={}
def landing(k,way=()):
    if k in seen: return seen[k]
    said,start,_=K[k]; w=at.get(k,"not-asked")
    if "." in k: r=("purpose",None)
    elif said=="dropped": r=("dropped",None)
    elif said=="landed-on-main": r=("landed-on-main",{"not-asked":"not-known","gone":"not-known","nothing-yet":"all-there","on-main":"all-there","own-work":"more-since","on-started-on":"more-since"}[w])
    elif said=="landed-on-parent":
        if w=="on-main": r=("landed-on-main","all-there")
        elif w=="own-work": r=("landed-on-slice","more-since")
        else:
            o=is_on(k); u=None if o is None or o in way or o not in K else landing(o,way+(k,))
            r=("landed-on-main" if u and u[0]=="landed-on-main" and u[1]!="more-since" else "landed-on-slice","not-known" if w in("not-asked","gone") else "all-there")
    elif start is None: r=("branch-unknown" if said=="building" else "not-started",None)
    else: r=({"gone":"branch-not-there","nothing-yet":"being-built","own-work":"being-built","on-main":"merged-still-open","on-started-on":"merged-still-open"}[w],None)
    if not way: seen[k]=r
    return r
c=collections.defaultdict(list)
for k in K: c[landing(k)].append(k)
for a,ks in sorted(c.items(),key=lambda x:-len(x[1])): print(len(ks),*[x for x in a if x],sorted(ks) if len(ks)<13 else "")
print("slices",len(K),"git commands",n,"ms",round(ms),"started on a branch that's gone and not on main:",ontogone)
