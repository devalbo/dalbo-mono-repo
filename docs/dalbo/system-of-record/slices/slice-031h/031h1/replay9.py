# bfg's way on our record: the runs of one kind may hold only so many of the 13 between them. By cl-albo1, 2026-12-28.
import sqlite3, os, math
db=sqlite3.connect("file:%s?mode=ro"%os.path.expanduser("~/.dalbo/machine/shared.sqlite"),uri=True,timeout=5)
J="(julianday(%s)-2461400)*86400.0"
rows=db.execute(f"select {J%'s.askedAt'},{J%'s.startedAt'},{J%'s.endedAt'},s.had,s.most,s.least,s.typed,s.usualSeconds,s.tests,r.command,r.branch from suites s join check_runs r on r.id=s.run where s.ended='finished' and s.startedAt is not null and s.watching=0 order by s.askedAt").fetchall()
LIM=13; WHOLE={"check","check:all","check:all:cached","daily","stress"}
def load(flat):
    S=[]
    for a,s,e,had,most,least,typed,us,tests,cmd,br in rows:
        run=max(e-s,0.5); work=had*run
        sec=us if us is not None else work
        S.append(dict(ask=a,run=run,had=had,most=most,least=least,typed=typed,sec=sec,p=0 if typed or us is None else (us*0.1 if us>=30 else 0),whole=cmd in WHOLE,cand=(br or "").startswith("candidate/"),tests=tests,flat=flat and tests.startswith("scenarios") and had>9))
    return S
def took(x,n): return x["run"] if x["flat"] and n>=9 else x["run"]*(9 if x["flat"] else x["had"])/n
def replay(S,capped,cap):
    run=[]; q=[]; out=[]; i=0; t=S[0]["ask"]
    while i<len(S) or q or run:
        nxt=[r[0] for r in run]+([S[i]["ask"]] if i<len(S) else [])+[y["ask"]+y["p"] for y in q if y["ask"]+y["p"]>t]
        t=min(nxt); run=[r for r in run if r[0]>t+1e-9]
        while i<len(S) and S[i]["ask"]<=t+1e-9: q.append(dict(S[i])); i+=1
        aAll=aCap=0; left=[]
        for x in q:
            c=capped(x); m=min(x["most"],cap) if c else x["most"]; l=min(x["least"],m)
            used=sum(r[1] for r in run); capUsed=sum(r[1] for r in run if r[2])
            free=LIM-used-(aAll+aCap)
            if c: free=min(LIM-used-aAll-aCap,cap-capUsed-aCap)
            else: free=LIM-used-aAll-min(aCap,max(0,cap-capUsed))
            need=m if t-x["ask"]<x["p"]-1e-9 else l
            if free>=need:
                n=min(m,free); e=t+took(x,n); run.append((e,n,c)); x["start"]=t; x["end"]=e; out.append(x)
            else:
                if c: aCap+=l
                else: aAll+=l
                left.append(x)
        q=left
    return out
def say(n,o):
    w=lambda f:[y["start"]-y["ask"] for y in o if f(y)]
    g=lambda L:f"{sum(L)/3600:5.1f} h, {sum(v>60 for v in L):3d} over 1 m, longest {max(L)/60:4.1f}"
    b=[y for y in o if y["cand"] and y["tests"]=="scenarios-whole"]
    print(f"{n:42s} not in a whole check: {g(w(lambda y:not y['whole']))} | in one, short: {g(w(lambda y:y['whole'] and y['sec']<120))} | candidate's scenarios asked to ended {sum(y['end']-y['ask'] for y in b)/len(b)/60:4.1f} m")
S0=load(False); print("suites not in a whole check",sum(not x["whole"] for x in S0),"in one",sum(x["whole"] for x in S0))
for flat in (False,True):
    S=load(flat); print("-- the scenarios on 13 are","no faster than on 9" if flat else "faster by the number")
    say("today",replay(S,lambda x:False,13))
    for cap in (11,10,9): say(f"by the command, whole checks hold {cap}",replay(S,lambda x:x["whole"],cap))
    for cap in (11,10,9): say(f"by the suite, 200 s and up hold {cap}",replay(S,lambda x:x["sec"]>=200 or x["tests"]=="stress",cap))
