import re
src=open("replay.py").read()
head=src[:src.index('real=[dict')]
exec(head)
# cost: every small suite run over the limit does its work slower by the crowd it makes, and the work of all suites is raised by the share of time it was so
import copy
base=copy.deepcopy(S)
def scaled(k):
    global S
    S=[dict(x,work=x["work"]*k) for x in base]
say("30, today",replay())
say("30, times known everywhere",replay(30,True))
say("30, known, holds out 30 s",replay(30,True,30))
say("30, today + small over, 2",replay(30,False,None,0,2))
say("30, today + small over, 4",replay(30,False,None,0,4))
say("30, known, 30 s, small over, 4",replay(30,True,30,0,4))
say("30, known, small over, 4",replay(30,True,None,0,4))
say("60, known, small over, 4",replay(60,True,None,0,4))
say("120, known, small over, 4",replay(120,True,None,0,4))
scaled(1.15); print("-- all work 15% slower, as a price for running over")
say("30, known, small over, 4",replay(30,True,None,0,4))
say("120, known, small over, 4",replay(120,True,None,0,4))
S=[x for x in base]; 
# by halves of the record, to see if it's one busy hour
mid=base[len(base)//2]["ask"]
for n,part in (("first half",[x for x in base if x["ask"]<mid]),("second half",[x for x in base if x["ask"]>=mid])):
    S=part; print("--",n); say("30, today",replay()); say("120, known",replay(120,True)); say("30, known, small over, 4",replay(30,True,None,0,4))
