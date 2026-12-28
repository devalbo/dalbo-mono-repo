src=open("replay7.py").read()
src=src[:src.index("for n,FIRST,DRAIN,CPAT in")]
exec(src)
import copy
base=copy.deepcopy(S); FIRST=DRAIN=0; CPAT=None
def few(m):
    # the scenarios ask for m at the most, and end as soon as they did on what they had: seen at 9 (15.0 m) and 13 (13.4 to 16.3)
    global S; S=[]
    for x in base:
        x=dict(x)
        if x["tests"]=="scenarios-whole" and x["had"]>m: x["work"]=x["work"]*m/x["had"]; x["most"]=m; x["least"]=min(x["least"],m)
        S.append(x)
def sm(n):
    show(n); o=replay(); s=[y["start"]-y["ask"] for y in o if y["sec"]<120]; print(f"{'':10s}short ones {sum(s)/3600:.1f} h, over a minute {sum(w>60 for w in s)}, longest {max(s)/60:.1f} m")
sm("today, 13")
old=ask
def ask9(x,frm,k):
    w,l,p=old(x,frm,k); return (min(w,x["most"]),min(l,x["most"]),p)
ask=ask9
for m in (11,9,): few(m); sm(f"candidates' scenarios on {m} at the most, as fast")
FIRST=1; sm("the same, 9, and candidates first")
