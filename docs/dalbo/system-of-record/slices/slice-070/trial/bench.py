import subprocess,time,os,statistics as st,sys,re
S="/private/tmp/claude-501/s/887509805237/scratchpad/"
env={**os.environ,"DALBO_STORE_DIR":S+"spike/base"}
B=S+"faults-063-a/packages/dalbo/bin/dalbo.ts"
cwd="/Users/ajb/Projects/devalbo.com/dalbo-mono-repo"
def go(trial,args):
    t=time.perf_counter(); r=subprocess.run(["node",B,*args],cwd=cwd,env={**env,"TRIAL":trial},capture_output=True,text=True)
    return (time.perf_counter()-t)*1000,r.stdout,r.returncode
args=sys.argv[1].split(); n=int(sys.argv[2]); V=sys.argv[3:]
T={v:[] for v in V}; want=None
go("none",args)
for _ in range(n):           # turn about, so a busy spell falls on all alike
    for v in V:
        ms,out,code=go(v,args); T[v].append(ms)
        if want is None: want=(out,code)
        assert (out,code)==want,(v,"differs from the first")
print(" ".join(args),"lines",want[0].count("\n"),"exit",want[1],"load",os.getloadavg()[0])
for v in V: print(f"{v:24} best {min(T[v]):5.0f}  median {st.median(T[v]):5.0f}  worst {max(T[v]):5.0f}")
