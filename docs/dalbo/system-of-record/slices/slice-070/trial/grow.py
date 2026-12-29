import subprocess,os,re
S="/private/tmp/claude-501/s/887509805237/scratchpad/"
B=S+"faults-063-a/packages/dalbo/bin/dalbo.ts"
def go(base,trial,only=True):
    e={**os.environ,"DALBO_STORE_DIR":S+"spike/"+base,"TRIAL":trial,"DALBO_TIMINGS":"1"}
    if only: e["DALBO_STORE"]="jsonl-fs"
    return subprocess.run(["node",B,"slices"],cwd="/Users/ajb/Projects/devalbo.com/dalbo-mono-repo",env=e,capture_output=True,text=True)
for base in("base-upto22","base-upto25","base"):
    for trial in("none","logs"):
        a=[]
        for _ in range(4):
            r=go(base,trial); assert r.returncode==0,r.stdout[-300:]
            a.append(sum(float(x) for x in re.findall(r"jsonl-fs list \w+  ([\d.]+)",r.stdout+r.stderr)))
        print(base,trial,"four JSON lists, best ms",round(min(a)))
for trial in("none","once","lines","logs"):
    r=go("base-bad",trial,False); print("bad day line,",trial,"exit",r.returncode,(r.stdout.split("\n")[0])[:150])
