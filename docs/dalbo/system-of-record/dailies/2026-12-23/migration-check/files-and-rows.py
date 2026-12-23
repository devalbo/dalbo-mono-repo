from load import *
import subprocess
G='/Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records'; C='63a1782e1318bb3cd1e6beb0df67cc58e677d525'
P='docs/dalbo/system-of-record/sliks/messages'
def git(*a,inp=None): return subprocess.run(['git','-C',G,*a],capture_output=True,input=inp).stdout
def batch(specs):
    out=git('cat-file','--batch',inp='\n'.join(specs).encode()); i=0; res={}
    for s in specs:
        j=out.index(b'\n',i); h=out[i:j].split(); i=j+1
        if h[-1]==b'missing': res[s]=None; continue
        n=int(h[2]); res[s]=out[i:i+n].decode(); i+=n+1
    return res
R=rows(); W={(r['writtenByAgent'],r['slikNumber']):r for r in R if r['type']=='slikWritten'}
files=[f for f in git('ls-tree','-r','--name-only',C,'--',P).decode().split('\n') if re.search(r'by-[\w-]+/msg-\d+\.md$',f)]
F=batch([f'{C}:{f}' for f in files]); words=lambda s: re.sub(r'[\s]+',' ',s).strip()
norm=lambda s: re.sub(r'[\s>*`|\\-]+','',s)
same=near=0; diff=[]; norow=[]
for s,t in F.items():
    m=re.search(r'by-([\w-]+)/msg-(\d+)\.md$',s); r=W.get((m[1],int(m[2])))
    if not r: norow.append(s[-30:]); continue
    x=r['slikText']
    if x.strip() and x.strip() in t: same+=1
    elif words(x) in words(t): near+=1
    else: diff.append((m[1],int(m[2]),len(t),len(x)))
    r['_rest']=t.replace(x.strip(),'§') if x.strip() in t else None
print('files at migration',len(files),'verbatim',same,'but for spacing',near,'differ',len(diff),diff[:20],'no row',norow)
left=collections.Counter(); ex=[]
for r in W.values():
    if r.get('_rest'):
        q=r['_rest']; n=len(q.split('§')[0])+len(q.split('§')[-1]); 
        tail=q.split('§',1)[1].strip()
        if tail: left['tail']+=1; ex.append((r['writtenByAgent'],r['slikNumber'],tail[:200]))
print('text after what was kept',left,ex[:4])
# every version ever committed, anywhere
log=git('log','--all','--format=C %h','--name-status','--no-renames','--',P,'docs/dalbo/system-of-record/sliks').decode()
ever=collections.defaultdict(list); c=None
for l in log.split('\n'):
    if l.startswith('C '): c=l[2:]
    elif '\t' in l:
        st,f=l.split('\t',1); m=re.search(r'(?:by-)?((?:cl|clanker)-[\w-]+)/msg-(\d+)\.md$',f)
        if m: ever[(m[1],int(m[2]))].append((c,st,f))
print('message files ever in git',len(ever),'with no row now',[k for k in ever if k not in W and not k[0].startswith('clanker')][:20],[k for k in ever if k[0].startswith('clanker')][:20])
mod=[(k,[x[:2] for x in v]) for k,v in ever.items() if sum(x[1]=='M' for x in v)>1]; print('edited more than once after first commit',len(mod),mod[:8])
