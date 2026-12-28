from load import *
import subprocess
from datetime import datetime
R=rows(); by={r['id']:r for r in R}; T=collections.defaultdict(list); [T[r['type']].append(r) for r in R]
t=lambda s: datetime.fromisoformat(s.replace('Z','+00:00')).timestamp()
name=lambda i:(lambda r:f"{r['writtenByAgent']}/{r['slikNumber']}")(by[i])
d=[(t(by[r['slikId']]['atTime'])-t(r['atTime']),name(r['slikId']),r['seenByAgent'],r['atTime']) for r in T['slikSeen']]
e=[x for x in d if x[0]>0]; print('seen before sent',len(e),'within the minute',sum(x[0]<60 for x in e)); print(sorted(e,reverse=True)[:14]); print('latest day of one',max(x[3] for x in e))
C=T['commandRan']; print(min(r['atTime'] for r in C),collections.Counter(r['commandName'] for r in C).most_common(30)); print(collections.Counter(r['commandOutcome'] for r in C),collections.Counter(r['refusalCode'] for r in C if r['refusalCode']).most_common(25))
# each done write command against its rows, within its run
def match(cmd,typ,since='2026-12-14T06:10'):
    ran=sorted([r for r in C if r['commandName']==cmd and r['commandOutcome']=='done' and '--check' not in r['commandTyped']],key=lambda r:r['atTime'])
    rs=sorted([r for r in T[typ] if r['atTime']>since],key=lambda r:r['atTime']); used=set(); no=[]
    for c in ran:
        a,b=t(c['startedAt'])-1,t(c['atTime'])+1; h=[r for r in rs if a<=t(r['atTime'])<=b and r['author']==c['author']]
        if h: used|={r['id'] for r in h}
        else: no.append((c['atTime'],c['author'],c['commandTyped'][:160]))
    un=[(r['atTime'],r['author'],r.get('slikNumber') or r.get('sliceId') or r.get('label')) for r in rs if r['id'] not in used]
    print(f'\n{cmd}: {len(ran)} done, {len(rs)} rows; done with no row {len(no)} {no[:6]}\n   rows with no command {len(un)}',un[:4],'…',un[-3:])
mig='2026-12-22T01:56'
match('sliks tx','slikWritten',mig); match('slice set','sliceStateSet'); match('slice add','sliceAdded'); match('slice assign','sliceOwnerSet'); match('slice start','sliceStartedOnBranch'); match('label','rowLabelled')
G='/Users/ajb/Projects/devalbo.com/dalbo-mono-repo'; final=json.load(open('final.json'))
log=subprocess.run(['git','-C',G,'log','--first-parent','--format=%h|%cI|%s','main'],capture_output=True,text=True).stdout.strip().split('\n'); L=collections.defaultdict(list)
for l in log:
    h,c,s=l.split('|',2)
    for x in re.findall(r'\bslice-\d{3}[a-z0-9]*',s): L[x].append((h,c[:10],s[:70]))
print('\nstate landed-on-main, not named on main',[s for s,f in final.items() if f=='landed-on-main' and s not in L]); print('named on main, state otherwise',[(s,final.get(s),v[-1]) for s,v in L.items() if final.get(s)!='landed-on-main'])
br=subprocess.run(['git','-C',G,'branch','-a','--format=%(refname:short)'],capture_output=True,text=True).stdout.split(); sb={r['sliceId']:r['sliceBranchName'] for r in T['sliceStartedOnBranch']}
print('started branch not there',[(s,b) for s,b in sb.items() if b not in br]); fold=set(os.listdir(D+'/slices')); print('a folder, no slice',[f for f in fold if f.startswith('slice-') and f not in final]); 
print('landed on main, no landing.md',[s for s,f in final.items() if f=='landed-on-main' and not os.path.exists(f'{D}/slices/{s}/landing.md')]); print('labels',collections.Counter((r['label'],r['aboutKind']) for r in T['rowLabelled']))
