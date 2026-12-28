src=open("replay.py").read()
exec(src[:src.index('real=[dict')])
import copy
base=copy.deepcopy(S)
for k in (1,1.15):
    S=[dict(x,work=x["work"]*k) for x in base]; print("work x",k)
    for n in (0,1,2,3,4,5,6,8):
        o=replay(120,True,None,0,n); say(f"120, known, over by {n}",o)
        ev=sorted([(y["start"],1) for y in o]+[(y["end"],-1) for y in o])
S=base
o=replay(120,True,None,0,8)
import collections
lack=[y for y in o if y["sec"]<120]
print("small, seconds of tests: median",sorted(y["sec"] for y in lack)[len(lack)//2],"; of 60 or more:",sum(y["sec"]>=60 for y in lack))
