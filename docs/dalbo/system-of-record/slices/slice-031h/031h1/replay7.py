import sqlite3,os
src=open("replay6.py").read()
src=src[:src.index("exec(src)")].replace('src=open','src=open',1)
exec(src)
# others start only on what's left once the one ahead with priority has ALL it wants, while it's still holding out
a="else: ahead+=x[\"l\"] if not(x[\"long\"] and keep) else 0; left.append(x); continue"; assert src.count(a)==1
src=src.replace(a,"else: ahead+=(need if (DRAIN and x['cand']) else x['l']); left.append(x); continue")
c="            x[\"long\"]=x[\"sec\"]>=frm and not x[\"typed\"]\n"; assert src.count(c)==1
src=src.replace(c,c+"            if x['cand'] and CPAT is not None: x['p']=min(x['p'],CPAT)\n")
src=src.replace("r.id=suites.run)","r.id=suites.run)")
exec(src)
def show(n):
    o=replay(); c=[y for y in o if y["cand"]]; big=[y for y in c if y["sec"]>=1000]; rest=[y for y in o if not y["cand"]]
    w=lambda L:[y["start"]-y["ask"] for y in L]
    print(f"{n:48s} scenarios[{len(big)}] waited {sum(w(big))/len(big)/60:4.1f} m, longest {max(w(big))/60:4.1f}; asked to ended {sum(y['end']-y['ask'] for y in big)/len(big)/60:4.1f}, longest {max(y['end']-y['ask'] for y in big)/60:4.1f} | everyone else {sum(w(rest))/3600:4.1f} h, longest {max(w(rest))/60:4.1f} m")
for n,FIRST,DRAIN,CPAT in (("today",0,0,None),("first",1,0,None),("first, and workers saved up for it",1,1,None),("first, takes what's free at 2 m",1,0,120),("first, saved up, and at 2 m what's free",1,1,120),("first, saved up, and at 5 m",1,1,300)): show(n)
