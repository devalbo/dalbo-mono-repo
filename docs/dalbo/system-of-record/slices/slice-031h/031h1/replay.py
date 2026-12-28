# Every suite the computer's record has, asked for again at the time it was, under other rules. By cl-albo1, 2026-12-28.
# Left out: that a suite asks later where the one before it in its check ended later; what a crowded computer costs; workspaces' own limits.
import sqlite3, os, math
db=sqlite3.connect("file:%s?mode=ro"%os.path.expanduser("~/.dalbo/machine/shared.sqlite"),uri=True,timeout=5)
J="(julianday(%s)-2461400)*86400.0"
rows=db.execute(f"select {J%'askedAt'},{J%'startedAt'},{J%'endedAt'},had,most,least,typed,usualSeconds,tests from suites where ended='finished' and startedAt is not null and watching=0 order by askedAt").fetchall()
S=[]
for a,s,e,had,most,least,typed,us,tests in rows:
    run=max(e-s,0.5); S.append(dict(ask=a,work=had*run,had=had,most=most,least=least,typed=typed,sec=us if us is not None else had*run,known=us is not None,run=run,real=s-a,tests=tests))
LIM=13
def ask(x,frm,known_all):
    if x["typed"]: return x["most"],x["least"],0
    if not x["known"] and not known_all: return x["most"],x["least"],0
    want=max(1,min(LIM,math.ceil(LIM*x["sec"]/frm)))
    # its files hold it: known only where it had its files' number, so never over what it asked then, but where that was by its time
    want=min(want,x["most"]) if frm>=30 else x["most"]
    long=x["sec"]>=frm
    return want,(min(4,want) if long else 1),(x["sec"]*0.1 if long else 0)
def replay(frm=30,known_all=False,pat=None,keep=0,over=0):
    W=[]; run=[]; out=[]; i=0; t=S[0]["ask"]
    q=[]
    while i<len(S) or q or run:
        nxt=[r[0] for r in run]
        if i<len(S): nxt.append(S[i]["ask"])
        for y in q:
            p=y["ask"]+y["p"]
            if p>t: nxt.append(p)
        t=min(nxt)
        run=[r for r in run if r[0]>t+1e-9]
        while i<len(S) and S[i]["ask"]<=t+1e-9:
            x=dict(S[i]); x["w"],x["l"],x["p"]=ask(x,frm,known_all)
            if pat is not None: x["p"]=min(x["p"],pat)
            x["long"]=x["sec"]>=frm and not x["typed"]
            if x["long"] and keep: x["w"]=min(x["w"],LIM-keep); x["l"]=min(x["l"],x["w"])
            q.append(x); i+=1
        ahead=0; left=[]
        for x in q:
            free=LIM-sum(r[1] for r in run)-ahead
            need=x["w"] if t-x["ask"]<x["p"]-1e-9 else x["l"]
            if x["long"] and keep: free=min(free,LIM-keep-sum(r[1] for r in run if r[2]))
            if free>=need: n=min(x["w"],free)
            elif over and not x["long"] and not x["typed"] and sum(r[3] for r in run)<over: n=1
            else: ahead+=x["l"] if not(x["long"] and keep) else 0; left.append(x); continue
            isover=free<need
            run.append((t+x["work"]/n,n if not isover else 0,x["long"],1 if isover else 0)); x["start"]=t; x["end"]=t+x["work"]/n; out.append(x)
        q=left
    return out
def say(name,o):
    g=lambda f:[y["start"]-y["ask"] for y in o if f(y)]
    sh=g(lambda y:y["sec"]<120); mid=g(lambda y:120<=y["sec"]<1000); sc=[y for y in o if y["sec"]>=1000]
    tot=lambda ws:f"{sum(ws)/3600:5.1f} h, {sum(w>60 for w in ws):4d} over 1 m, longest {max(ws)/60:4.1f} m"
    print(f"{name:44s} small[{len(sh)}] {tot(sh)} | mid[{len(mid)}] {sum(mid)/len(mid):4.0f} s | big[{len(sc)}] ask-to-end {sum(y['end']-y['ask'] for y in sc)/len(sc)/60:4.1f} m")
real=[dict(x,start=x["ask"]+x["real"],end=x["ask"]+x["real"]+x["run"]) for x in S]
say("as it was",real)
say("replayed by today's rule",replay())
say("120",replay(120))
say("120, times known everywhere",replay(120,True))
say("  and holds out 30 s at the most",replay(120,True,30))
say("  and 2 kept from the long",replay(120,True,30,2))
say("  and 3 kept from the long",replay(120,True,30,3))
say("  and 4 kept from the long",replay(120,True,30,4))
say("  none kept; small ones over it, 2 at once",replay(120,True,30,0,2))
say("  none kept; small ones over it, 4 at once",replay(120,True,30,0,4))
