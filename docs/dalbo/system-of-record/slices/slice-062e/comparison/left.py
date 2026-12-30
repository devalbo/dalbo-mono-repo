import re,difflib
t=open("differ-raw.txt").read()
import json
TIMED={"outside","waits","holds","ms","times"}
def drop(v):
    if isinstance(v,list): return [drop(x) for x in v]
    if isinstance(v,dict): return {k:(re.sub(r"(nothing was \w+|[^.]*?)\. [a-z ]+ took .*",r"\1. <times>",x,flags=re.S) if k=="inWords" else drop(x)) for k,x in v.items() if k not in TIMED}
    return v
def norm(s):
    s=re.sub(r"(?m)^\s+at .*?( \{)?$",r"  at <code>\1",s); s=re.sub(r"(  at <code>\n)+","  at <code>\n",s)
    s=re.sub(r"(slice-\d+|sliceAdded|commandRan|slikSent|[a-z]+[A-Z]\w+) [A-Za-z0-9_-]{8}(?= (isn't|to ))",r"\1 <id>",s)
    s=re.sub(r"pages-to-write/[0-9a-f]{8}-[0-9a-f]{4}-","pages-to-write/<id>-",s); s=re.sub(r"committed [0-9a-f]{8} ","committed <hash> ",s)
    if s.startswith("["):
        try: s=json.dumps(drop(json.loads(s)),indent=1)
        except ValueError: pass
    s=re.sub(r"T\d\d-\d\d-\d\d\.\d+Z","T<clock>",s)
    s=re.sub(r'"(ms|times|heldMs|waitedMs)": ("<n>"|\d+)',r'"\1": <n>',s)
    return s
left={}; n=0
for case in re.split(r"(?m)^(?=== \w+ \w+: )",t):
    if not case.startswith("=="): continue
    n+=1; head,_,body=case.partition("\n")
    for m in re.finditer(r"(?ms)^--- main (\w+)\n(.*?)^\+\+\+ branch \1\n(.*?)(?=^--- main |\Z)",body):
        part,a,b=m[1],norm(m[2]).strip().splitlines(),norm(m[3]).strip().splitlines()
        if a!=b:
            d=tuple(x for x in difflib.unified_diff(a,b,lineterm="",n=0) if x[:2] not in("--","++","@@"))
            left.setdefault(d,[]).append(head.strip("= ")+" / "+part)
print(n,"cases;",len(left),"kinds of difference left")
for d,h in sorted(left.items(),key=lambda x:-len(x[1])):
    print("\n##",len(h),h[:3]); print("\n".join(x[:230] for x in d[:14]))
