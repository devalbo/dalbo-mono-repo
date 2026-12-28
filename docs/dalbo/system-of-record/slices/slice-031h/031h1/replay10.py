src=open("replay9.py").read()
exec(src[:src.index("S0=load")])
for flat in (False,True):
    S=load(flat); print("-- on 13","no faster than on 9" if flat else "faster by the number")
    say("today",replay(S,lambda x:False,13))
    for line in (200,300,600,1000): say(f"from {line} s, hold 9",replay(S,lambda x:x["sec"]>=line or x["tests"]=="stress",9))
