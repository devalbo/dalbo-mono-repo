# The rules of sharing tried on our suites' times, for slice-031h: a rough model, by cl-albo1, 2026-12-24. POOL is the pool's size.
import random,statistics as st,sys
CORES=14;POOL=13
def suites(scn,split):
    s=[('scn',scn)] if not split else [(f'scn{i}',scn/4) for i in range(4)]
    return s+[('int',1200),('prop',300),('st-int',289),('cov',200)]+[(f'small{i}',20) for i in range(8)]
def run(pol,scn,starts,split,seed):
    rnd=random.Random(seed); T=[]
    for c,t0 in enumerate(starts):
        for n,s in suites(scn,split): T.append(dict(c=c,n=n,left=s,s=s,at=t0+rnd.random()*3,w=0,slots=0,done=None))
    t=0;dt=2.0
    while any(x['done'] is None for x in T):
        ws=[x for x in T if x['w']==0 and x['done'] is None and x['at']<=t]; rnd.shuffle(ws)
        for x in ws:
            free=POOL-sum(y['slots'] for y in T if y['done'] is None)
            if pol is None: x['w']=13 if x['s']>60 else 4; continue
            want=max(1,round(POOL*min(1,x['s']/120))); want=min(want,pol.get('most',POOL)); waited=t-x['at']
            mn=min(want,pol.get('least',1)); cap=min(x['s']*.1,pol.get('cap',1e9))
            if want>1 and free<want and waited<cap: continue
            if free<mn: continue
            x['slots']=min(want,max(free,0)); x['w']=max(1,x['slots'])
        busy=[x for x in T if x['w'] and x['done'] is None]
        tot=sum(x['w'] for x in busy); sp=min(1,CORES/tot) if tot else 1
        for x in busy:
            x['left']-=x['w']*sp*dt
            if x['left']<=0: x['done']=t
        t+=dt
    return [max(x['done'] for x in T if x['c']==c)-starts[c] for c in range(len(starts))]
P={'no pool':None,'bfg as is':{},'most half, wait 45s':dict(most=6,cap=45),'least 3':dict(least=3),'least 3, wait 45s':dict(least=3,cap=45),'least 3, most 8, 45s':dict(least=3,most=8,cap=45),'least 4':dict(least=4),'least 4, 45s':dict(least=4,cap=45)}
for scn in (3400,7800):
  for split in (False,True):
    print(f'\nscenarios {scn}s, split by store {split}: one alone | three: middle, worst (min)')
    for n,p in P.items():
        one=[run(p,scn,[0],split,s)[0]/60 for s in range(12)]
        three=[v/60 for s in range(16) for v in run(p,scn,[0,random.Random(s).randrange(0,300),random.Random(s+99).randrange(0,300)],split,s)]
        print(f'{n:24}{st.median(one):6.0f} (max {max(one):3.0f}) |{st.median(three):6.0f}{max(three):6.0f}')
