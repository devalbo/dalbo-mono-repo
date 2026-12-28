src=open("replay.py").read()
src=src[:src.index('real=[dict')]
# the over-the-limit places are given after the ordinary look, to the shortest waiting (or the first), under a cap of seconds
a="            elif over and not x[\"long\"] and not x[\"typed\"] and sum(r[3] for r in run)<over: n=1\n"
assert src.count(a)==1; src=src.replace(a,"")
b="        q=left\n"; assert src.count(b)==1
src=src.replace(b,'''        while over and sum(r[3] for r in run)<over:
            can=[x for x in left if not x["long"] and not x["typed"] and x["sec"]<CAP]
            if not can: break
            x=min(can,key=(lambda y:y["sec"]) if SHORTEST else (lambda y:y["ask"]))
            left.remove(x); run.append((t+x["work"],0,False,1)); x["start"]=t; x["end"]=t+x["work"]; out.append(x)
        q=left
''')
exec(src)
for SHORTEST,CAP in ((False,1e9),(True,1e9),(True,30)):
    for n in (1,2,3):
        say(f"over {n}, {'shortest' if SHORTEST else 'first asked'}, {'any small' if CAP>1e6 else 'under 30 s'}",replay(120,True,None,0,n))
at=sorted(x["ask"] for x in S if x["sec"]<120)
print("small ones asking within 5 s of another:",sum(1 for i in range(1,len(at)) if at[i]-at[i-1]<5),"of",len(at))
print("most small ones asking within one minute:",max(sum(1 for y in at if x<=y<x+60) for x in at))
