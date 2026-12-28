src=open("replay9.py").read()
exec(src[:src.index("S0=load")])
def asks(S,n,least):
    o=[]
    for x in S:
        x=dict(x)
        if x["sec"]>=1500 or x["tests"]=="stress": x["most"]=min(x["most"],n); x["least"]=min(least,x["most"]); x["typed"]=False
        o.append(x)
    return o
big=lambda x:x["sec"]>=1500 or x["tests"]=="stress"
no=lambda x:False
for flat in (False,True):
    S=load(flat); print("-- on 13","no faster than on 9" if flat else "faster by the number")
    say("today",replay(S,no,13))
    say("big ones ask for 9, take 4 or more",replay(asks(S,9,4),no,13))
    say("big ones ask for 9, and wait for all 9",replay(asks(S,9,9),no,13))
    say("big ones share 9 (031h1 at 1,500)",replay(S,big,9))
