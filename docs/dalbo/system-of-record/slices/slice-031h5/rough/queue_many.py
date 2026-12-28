import random, importlib.util, time
from pathlib import Path
sp = importlib.util.spec_from_file_location("q", Path(__file__).with_name("queue_once.py")); q = importlib.util.module_from_spec(sp); sp.loader.exec_module(q)
base = [r["a"] for r in q.S]; order = list(q.S)
P = [("today: 13, holds out, 4 kept", dict(cap=13, second=None, keeps=q.LEAST)), ("13, then 7", dict(cap=13, second=7, keeps=q.LEAST)), ("9, holds out", dict(cap=9, second=None, keeps=q.LEAST)),
 ("7 from the start", dict(cap=7, second=None, keeps=q.LEAST))] + q.P[1:4] + [
 ("9, then 7, none then 7; small wait 30 s", dict(cap=9, second=7, keeps=q.RISING, delay=30, under=7)),
 ("9, then 7, none then 7; small wait 1 min", dict(cap=9, second=7, keeps=q.RISING, delay=60, under=7)),
 ("9, then 7, none then 7; small wait 3 min", dict(cap=9, second=7, keeps=q.RISING, delay=180, under=7))]
N = 40; got = {n: [] for n, _ in P}; s = time.time()
for k in range(N):
    rnd = random.Random(k)
    for r, a in zip(order, base): r["a"] = a + rnd.uniform(-45, 45)
    q.S.sort(key=lambda r: r["a"])
    for name, a in P:
        o, idle, bq = q.play(**a)
        got[name].append((q.m([o[i][0] for i in q.W]), max(o[i][0] for i in q.W) / 60, q.m([o[i][2] for i in q.W]), max(o[i][2] for i in q.W) / 60, q.m([o[i][0] for i in q.B]), q.m([o[i][0] for i in q.L]), q.pc([o[i][0] for i in q.L], .9), idle / 3600))
print(f"averages of {N}, minutes; in brackets the middle half of the {N}")
print(" " * 42, "whole waited   worst wait  done in       worst done  big waited  small waited  small, worst tenth  free h")
for name, v in got.items():
    c = [sorted(x) for x in zip(*v)]; av = [sum(x) / N for x in c]; h = lambda i: f"({c[i][N//4]:.1f}-{c[i][3*N//4]:.1f})"
    print(name.ljust(42), f"{av[0]:4.1f} {h(0)}  {av[1]:5.1f}      {av[2]:4.1f} {h(2)}  {av[3]:5.1f}     {av[4]:5.2f}       {av[5]:5.2f}        {av[6]:4.1f}              {av[7]:4.1f}")
print(f"{time.time()-s:.0f} s")
