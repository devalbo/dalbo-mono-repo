# STRESS-04 on all three stores by hand: a dalbo killed before a step, then a read, then a write; each store looked at between.
import os, shutil, signal, sqlite3, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
P="/Users/ajb/Projects/devalbo.com/dalbo-mono-repo-ops1-daily/packages/dalbo/"
T=tempfile.mkdtemp(prefix="killed-", dir="/private/tmp/claude-501/s/468523279055/scratchpad")
def run(w,args,**more):
    e={k:v for k,v in os.environ.items() if k not in("FORCE_COLOR","NODE_COMPILE_CACHE") and not k.startswith("DALBO_")}
    e.update(NO_COLOR="1",DALBO_TIMINGS="",DALBO_AUTHOR="",DALBO_CLANKER="",TEST_DALBO_STORE_DIR=w+"/store",TEST_DALBO_SYNC_WAIT_MS="30000",**more)
    r=subprocess.run(["node",P+"bin/dalbo.ts",*args],cwd=w,env=e,capture_output=True,text=True,timeout=90,stdin=subprocess.DEVNULL)
    return r.returncode,r.stdout.strip(),r.stderr.strip()
R=["--relay","ws://localhost:9/"]
def has(w):
    out={}
    for n,f in(("sqlite",w+"/store/dalbo-db.sqlite"),):
        out[n]=rows(f)
    pass
    j=0
    for d,_,fs in os.walk(w+"/records/store"):
        for x in fs:
            j+=sum(('"second"' in l and '"commandRan"' not in l) or '"cl-d"' in l and '"commandRan"' not in l for l in open(os.path.join(d,x),errors="replace")) if x.endswith(".jsonl") else 0
    out["json"]=j
    return out
def rows(f):
    c=sqlite3.connect("file:"+f+"?mode=ro",uri=True); n=0
    for (t,) in c.execute("select name from sqlite_master where type='table'").fetchall():
        if "command" in t.lower() or t.startswith(("evolu_","sqlite_","__")): continue
        for r in c.execute(f'select * from "{t}"'): n+= "second" in r or "cl-d" in r
    return n
b=T+"/base"; os.mkdir(b); open(b+"/pnpm-workspace.yaml","w").write("packages: []\n"); open(b+"/package.json","w").write('{"name":"dalbo-mono-repo"}')
print("init",run(b,["init","--store","trio","--root",b+"/records","--author","devalbo"])[0::2])
add=lambda n:["slice","add","--name",n,"--owner","cl-e" if n!="second" else "cl-d","--author","cl-b"]+R
print("first",run(b,add("first"))[0::2])
def copy(n):
    w=f"{T}/{n}"; shutil.copytree(b,w); c=w+"/store/dalbo-store.json"; s=open(c).read(); open(c,"w").write(s.replace(b,w)); return w
M=dict(NODE_OPTIONS="--import file://"+P+"tests/helpers/git/partway/killedAtAStep.ts")
w=copy("whole"); r=run(w,add("second"),TEST_STEPS=w+".steps",**M); steps=open(w+".steps").read().splitlines()
print("whole",r[0],r[2][:200],"steps",len(steps),has(w))
def one(k):
    w=copy(f"at{k}"); r=run(w,add("second"),TEST_STEPS=w+".steps",TEST_KILLED_AT=str(k),**M); a=has(w)
    s=run(w,["slices","--author","cl-b"]+R); c=has(w); x=run(w,add("third")); d=has(w)
    return k,steps[k-1][:60],r[0],a,(s[0],s[2][:260],"second" in s[1]),c,(x[0],x[2][:260]),d
N=len(steps); ks=sorted({max(1,round(N*i/16)) for i in range(1,17)})
with ThreadPoolExecutor(4) as p:
    for v in p.map(one,ks): print(*v,sep="\n   ")
