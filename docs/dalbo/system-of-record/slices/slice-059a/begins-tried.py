"""slice-059a, Design 2 and 7, tried on real git by cl-vk7, 2026-12-29: python3 -I begins-tried.py. It makes a throwaway repo in the temp folder, with no config of anybody's."""
import subprocess,tempfile,os
R=tempfile.mkdtemp(prefix="start059a-")
env={"PATH":os.environ["PATH"],"HOME":R,"GIT_CONFIG_NOSYSTEM":"1","GIT_AUTHOR_NAME":"t","GIT_AUTHOR_EMAIL":"t@t","GIT_COMMITTER_NAME":"t","GIT_COMMITTER_EMAIL":"t@t"}
D=R+"/repo"; os.mkdir(D)
def g(*a,cwd=D,ok=True):
    r=subprocess.run(["git",*a],cwd=cwd,env=env,capture_output=True,text=True)
    if ok and r.returncode: raise SystemExit((a,r.stdout,r.stderr))
    return r.stdout.strip() if ok else (r.returncode,r.stdout,r.stderr)
def put(f,t,m,cwd=D): open(cwd+"/"+f,"w").write(t); g("add",f,cwd=cwd); g("commit","-qm",m,cwd=cwd)
g("init","-qb","main"); put("a","1\n","one"); put("lock","1\n","lock")
os.mkdir(D+"/hooks"); open(D+"/hooks/commit-msg","w").write("#!/bin/sh\necho HOOK RAN >&2\nexit 1\n"); os.chmod(D+"/hooks/commit-msg",0o755)
g("branch","behind"); g("switch","-qc","landed"); put("l","x\n","l1"); g("switch","-q","main"); g("merge","-q","--no-ff","-m","merge: landed","landed")
g("switch","-qc","building"); put("b","x\n","b1"); g("switch","-qc","clash"); put("a","clash\n","c1"); g("switch","-q","main"); put("a","2\n","main moves"); put("lock","2\n","lock moves")
g("config","core.hooksPath",D+"/hooks")
isin=lambda a,b: g("merge-base","--is-ancestor",a,b,ok=False)[0]==0
def start(onto,n):
    P,X=g("rev-parse",onto),g("rev-parse","main")
    if isin(P,X): kind,F="main's head",X
    elif isin(X,P): kind,F="onto's head",P
    else:
        c,out,err=g("merge-tree","--write-tree","-z","--name-only","--no-messages",P,X,ok=False)
        if c==1: print(onto,"-> refused, files",out.split("\0")[1:-1],"| folder made:",os.path.exists(f"{R}/{n}"),"| status:",repr(g("status","--porcelain","-uno"))); return
        kind,F="a merge",g("commit-tree",out.split("\0")[0],"-p",P,"-p",X,"-m","merge: main")
    W=f"{R}/{n}"; g("worktree","add","-q","--lock","--reason","m","--detach",W,F); g("switch","-qc",n,F,cwd=W)
    g("config","core.hooksPath","/dev/null"); put("plan","p\n","plan: approved",cwd=W); g("config","core.hooksPath",D+"/hooks")
    own=g("rev-list","--reverse","--first-parent","--no-merges",n,"^"+onto,"^main").split()
    today=g("rev-list","--reverse","--first-parent",n,"^"+onto).split()
    print(onto,"->",kind,"| lock is main's:",open(W+"/lock").read()==open(D+"/lock").read(),"| has onto:",isin(P,F),"| own commits, new way",len(own),"begun at F:",g("rev-parse",own[0]+"^")==F,"| today's way",len(today),"| status",repr(g("status","--porcelain",cwd=W)))
start("main","s0"); start("landed","s1"); start("behind","s2"); start("building","s3"); start("clash","s4")
g("switch","-qc","ahead"); g("config","core.hooksPath","/dev/null"); put("z","1\n","z"); g("switch","-q","main"); start("ahead","s5")
g("config","core.hooksPath",D+"/hooks"); W=R+"/m"; g("worktree","add","-q","--detach",W,"building"); print("git merge in the folder, with a hook that can't run:",g("merge","-m","merge: main","main",cwd=W,ok=False)[0], "| left half done:",os.path.exists(g("rev-parse","--git-path","MERGE_HEAD",cwd=W)))

# PART LANDED: cl-albo1/2363's question. Each slice is begun, builds one commit more, lands on main by a merge, and goes on.
g("config","core.hooksPath","/dev/null")
FULL=["--first-parent","--no-merges"]; LINES=[*FULL,"--exclude-first-parent-only"]
def asks(n,onto,plan,when):
    own=lambda how: g("rev-list","--reverse",*how,n,"^"+onto,"^main").split()
    say=lambda c: "none left" if not c else "began at its plan" if c[0]==plan else "WRONG: "+g("log","-1","--format=%s",c[0])
    print(f"  {n} on {onto}, {when}: every commit of main left out: {say(own(FULL))} | main's own line left out: {say(own(LINES))} | all of it on main: {isin(n,'main')}")
for n,onto in (("s0","main"),("s1","landed"),("s3","building"),("s5","ahead")):
    W=f"{R}/{n}"; plan=g("log","-1","--format=%H","--diff-filter=A",n,"--","plan")
    put("early-"+n,"1\n","an early fix",cwd=W); asks(n,onto,plan,"before any landing")
    C=g("commit-tree",g("merge-tree","--write-tree","main",n,ok=False)[1].split("\n")[0],"-p","main","-p",n,"-m","land part of "+n) if n=="s0" else None
    if C is None: g("merge","-q","--no-ff","-X","ours","-m","land part of "+n,n)
    else: g("merge","-q","--ff-only",C)
    asks(n,onto,plan,"all landed so far")
    put("more-"+n,"1\n","goes on",cwd=W); asks(n,onto,plan,"part landed, and going on")
    g("merge","-q","-X","ours","-m","merge: main","main",cwd=W); put("again-"+n,"1\n","after taking main",cwd=W); asks(n,onto,plan,"after it took main")

# SETTLED BY HAND, and typed again once landed: cl-rv1/1043. The start's own merge has the tree git makes of its parents; one settled by hand hasn't.
def own_merge(c):
    a,b=g("rev-parse",c+"^1"),g("rev-parse",c+"^2"); code,out,_=g("merge-tree","--write-tree","-z","--name-only","--no-messages",a,b,ok=False)
    return code==0 and out.split("\0")[0]==g("rev-parse",c+"^{tree}")
W=R+"/hand"; g("worktree","add","-q","-b","hand",W,"clash"); g("merge","main",cwd=W,ok=False); put("a","settled\n","merge: main",cwd=W)
print("a merge settled by hand is the start's own:",own_merge("hand"),"| the start's own is:",own_merge(g("rev-list","--first-parent","--merges","s3").split()[-1]))
for n in ("s0","s1","s3","s5"): print(" ",n,"landed: its commits not on main's own line:",len(g("rev-list","--first-parent","--exclude-first-parent-only",n,"^main").split())>0)
