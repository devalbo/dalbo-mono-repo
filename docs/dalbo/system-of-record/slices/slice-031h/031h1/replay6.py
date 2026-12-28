import sqlite3,os
src=open("replay.py").read()
src=src[:src.index('real=[dict')]
a="had,most,least,typed,usualSeconds,tests from suites where"; assert src.count(a)==1
src=src.replace(a,"had,most,least,typed,usualSeconds,tests,(select command='check:all' from check_runs r where r.id=suites.run) from suites where")
src=src.replace("for a,s,e,had,most,least,typed,us,tests in rows","for a,s,e,had,most,least,typed,us,tests,cand in rows").replace("tests=tests)","tests=tests,cand=cand)")
b="        ahead=0; left=[]\n"; assert src.count(b)==1
src=src.replace(b,"        ahead=0; left=[]\n        if FIRST: q.sort(key=lambda y:(not y['cand'],y['ask']))\n")
exec(src)
for FIRST in (False,True):
    o=replay(); c=[y for y in o if y["cand"]]; big=[y for y in c if y["sec"]>=1000]; rest=[y for y in o if not y["cand"]]
    w=lambda L:[y["start"]-y["ask"] for y in L]
    print("check:all first" if FIRST else "today",f"| its scenarios [{len(big)}] waited {sum(w(big))/len(big)/60:.1f} m, longest {max(w(big))/60:.1f} | its others [{len(c)-len(big)}] {sum(w(c))-sum(w(big)):.0f} s in all | everyone else {sum(w(rest))/3600:.1f} h, longest {max(w(rest))/60:.1f} m")
