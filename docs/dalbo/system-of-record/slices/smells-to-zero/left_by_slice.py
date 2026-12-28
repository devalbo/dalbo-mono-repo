import json,subprocess,collections as C,sys
ref=sys.argv[1]
def J(f): return json.loads(subprocess.run(["git","show",f"{ref}:{f}.approved.json"],capture_output=True,text=True,check=True).stdout)
S51={"parent-import","deep-import","subfolder-import"}; MOD={"typescript/prefer-strict-equal","vitest/prefer-strict-equal","prefer-strict-equal","await-stands-alone","prefer-expect-resolves","no-defaults","required-parameter"}
def slot(pkg,part,name):
    s=name.split("/")[-1]
    if s in S51: return "051"
    if s=="folder-reach": return "065"
    if s in {"prefer-strict-equal","await-stands-alone","prefer-expect-resolves","no-defaults"}: return "064a"
    if s=="prefer-readonly-parameter-types": return "readonly"
    if s=="entry-exported-in-tests": return "entry"
    if pkg in("packages/limits","packages/lint"): return "057b"
    if pkg=="packages/vitest-preset": return "057c"
    return "none"
T=C.Counter(); left=C.defaultdict(C.Counter); by=C.Counter()
for f,k in (("code-smells","smell"),("lint-counts","rule")):
    for r in J(f)["rows"]:
        w=slot(r["package"],r["part"],r[k]); T[f,w]+=r["most"]
        if w=="none": left[f,r["package"].replace("packages/","")+" "+r["part"]][r[k].split("/")[-1]]+=r["most"]; by[r[k].split("/")[-1]]+=r["most"]
for a in sorted(T): print(a,T[a])
print("UNCOVERED by place")
for a in sorted(left,key=lambda z:-sum(left[z].values())): print(" ",a,sum(left[a].values()),left[a].most_common(6))
print("UNCOVERED by rule",len(by),by.most_common(26))
n=C.Counter(); m=C.Counter()
for p,c in (J("naked-types")["files"].items() if isinstance(J("naked-types")["files"],dict) else [x[:2] for x in J("naked-types")["files"]]):
    q=p.split("/"); a=q[1] if q[0]=="packages" else "root"; b="/".join(q[2:4]) if a=="dalbo" else (q[2] if len(q)>2 else "")
    w="057b" if a in("limits","lint") else "057c" if a=="vitest-preset" else "052a" if p.startswith("packages/dalbo/tests/integration") else f"none {a}/{b}"
    n[w]+=c; m[w]+=1
print("NAKED",sum(n.values())); [print("  ",x,n[x],"in",m[x]) for x in sorted(n,key=lambda z:-n[z])]
