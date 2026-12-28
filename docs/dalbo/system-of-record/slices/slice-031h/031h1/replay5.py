src=open("replay.py").read()
exec(src[:src.index('real=[dict')])
for n in (1,3):
    for pat in (None,300,120,60,30,0):
        say(f"over {n}, holds out {'a tenth' if pat is None else str(pat)+' s at most'}",replay(120,True,pat,0,n))
