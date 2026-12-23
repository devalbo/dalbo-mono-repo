"""slice-031g's rule in tiny moon workspaces, with a stand-in git, so no real one is run. By cl-rv1, 2026-12-23.
Five layouts of the output, then a change two packages away. python3 quick-rule.py <a worktree with node_modules>"""
import os,sys,tempfile,shutil,subprocess,time,re,stat
S=tempfile.mkdtemp(); M=os.path.abspath(sys.argv[1])+"/node_modules/.bin/moon"
os.makedirs(S+"/bin")
STAND=r'''#!/usr/bin/env node
// A git that leaves out what .gitignore names, as --exclude-standard does: files by hash, nothing changed, one branch.
const fs=require("fs"),c=require("crypto"),p=require("path");const a=process.argv.slice(2);
fs.appendFileSync(process.env.GITLOG,a.join(" ").slice(0,160)+"\n");
const h=(f)=>{const b=fs.readFileSync(f);return c.createHash("sha1").update(`blob ${b.length}\0`).update(b).digest("hex")};
const has=(x)=>a.includes(x);const ign=fs.existsSync(".gitignore")?fs.readFileSync(".gitignore","utf8").split("\n").filter(Boolean):[];
if(has("--version")||has("version"))console.log("git version 2.50.1");
else if(has("hash-object")){const i=fs.readFileSync(0,"utf8").split("\n").filter(Boolean);for(const f of i)console.log(h(f));}
else if(has("ls-files")||has("ls-tree")){const out=[];const walk=(d)=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){if([".git",".moon"].includes(e.name)&&d===".")continue;const q=p.join(d,e.name);if(has("--exclude-standard")&&ign.some((g)=>("/"+q+"/").includes("/"+g+"/")))continue;e.isDirectory()?walk(q):out.push(q)}};const under=has("--")?a.slice(a.indexOf("--")+1):["."];for(const u of under)if(fs.existsSync(u))walk(u);
  if(has("--stage")||has("-s"))for(const f of out)console.log(`100644 ${h(f)} 0\t${f}`);else process.stdout.write(has("-z")?out.map((f)=>f+"\0").join(""):out.join("\n")+"\n");}
else if(has("--show-toplevel"))console.log(process.cwd());
else if(has("--abbrev-ref")||has("--show-current"))console.log("main");
else if(has("rev-parse")||has("merge-base"))console.log("a".repeat(40));
'''
g=S+"/bin/git"; open(g,"w").write(STAND); os.chmod(g,0o755)
def w(p,t): os.makedirs(os.path.dirname(p),exist_ok=True); open(p,"w").write(t)
def layout(name,out,ignored=True,strategy="outputs"):
    d=f"{S}/{name}"
    os.makedirs(d+"/.git/objects"); os.makedirs(d+"/.git/refs/heads"); w(d+"/.git/HEAD","ref: refs/heads/main\n"); w(d+"/.git/config","[core]\n\trepositoryformatversion = 0\n\tbare = false\n")
    w(d+"/.moon/workspace.yml",'projects: ["lib","app"]\n'); w(d+"/.gitignore",".check\n.moon/cache\nran.log\n" if ignored else ".moon/cache\nran.log\n")
    w(d+"/lib/src/index.ts","contract 1\n"); w(d+"/lib/src/inside.ts","inside 1\n"); w(d+"/app/src/a.ts","app 1\n")
    w(d+"/lib/moon.yml",f'tasks:\n  contract:\n    command: "sh"\n    args: ["-c", "mkdir -p .check/contract && cp src/index.ts .check/contract/index.d.ts && cat .check/contract/index.d.ts > .check/contract.sum"]\n    inputs: ["src/**/*"]\n    outputs: ["{out}"]\n')
    w(d+"/app/moon.yml",f'dependsOn: ["lib"]\ntasks:\n  quick-unit:\n    command: "sh"\n    args: ["-c", "echo ran >> ../ran.log"]\n    inputs: ["src/**/*"]\n    deps: [{{ target: "^:contract", cacheStrategy: "{strategy}" }}]\n')
    env={**os.environ,"NO_COLOR":"1","PATH":S+"/bin:"+os.environ["PATH"],"GITLOG":S+"/"+name+".git.log"}
    def go():
        r=subprocess.run([M,"run","app:quick-unit"],cwd=d,capture_output=True,text=True,env=env); f=d+"/ran.log"
        return r.returncode,len(open(f).readlines()) if os.path.exists(f) else 0,(r.stdout+r.stderr)[-500:]
    res=[go(),go()]; w(d+"/lib/src/inside.ts","inside 2\n"); res.append(go()); w(d+"/lib/src/index.ts","contract 2\n"); res.append(go())
    if any(r[0] for r in res): print(name,"FAILED",[r[0] for r in res],next(r[2] for r in res if r[0])); return
    n=[r[1] for r in res]; ran=["ran" if a>b else "cache" for a,b in zip(n,[0]+n)]
    print(f"{name:22} first {ran[0]:5} again {ran[1]:5} internals {ran[2]:5} contract {ran[3]:5}","as wanted" if ran==["ran","cache","cache","ran"] else "WRONG")
def chain(name,contractdeps):
    d=f"{S}/{name}"; os.makedirs(d+"/.git/objects"); os.makedirs(d+"/.git/refs/heads"); w(d+"/.git/HEAD","ref: refs/heads/main\n"); w(d+"/.git/config","[core]\n\trepositoryformatversion = 0\n")
    w(d+"/.moon/workspace.yml",'projects: ["brands","facts","app"]\n'); w(d+"/.gitignore",".check\n.moon/cache\nran.log\n")
    for p,t in(("brands","seven letters\n"),("facts","agent\n"),("app","app\n")): w(f"{d}/{p}/src/index.ts",t)
    def con(p,cmd,deps): return f'tasks:\n  contract:\n    command: "sh"\n    args: ["-c", "mkdir -p .check && {cmd} > .check/contract.sum"]\n    inputs: ["src/**/*"]\n    outputs: [".check/contract.sum"]\n'+deps
    w(d+"/brands/moon.yml",con("brands","cat src/index.ts",""))
    w(d+"/facts/moon.yml",'dependsOn: ["brands"]\n'+con("facts","cat src/index.ts ../brands/src/index.ts",contractdeps))
    w(d+"/app/moon.yml",'dependsOn: ["facts"]\ntasks:\n  quick-unit:\n    command: "sh"\n    args: ["-c", "echo ran >> ../ran.log"]\n    inputs: ["src/**/*"]\n    deps: [{ target: "^:contract", cacheStrategy: "outputs" }]\n')
    env={**os.environ,"NO_COLOR":"1","PATH":S+"/bin:"+os.environ["PATH"],"GITLOG":S+"/"+name+".log"}
    def go():
        r=subprocess.run([M,"run","app:quick-unit"],cwd=d,capture_output=True,text=True,env=env); f=d+"/ran.log"
        return r.returncode,len(open(f).readlines()) if os.path.exists(f) else 0
    a=go();b=go(); w(d+"/brands/src/index.ts","eight letters\n"); c=go()
    print(name,"exits",a[0],b[0],c[0],"| again:", "ran" if b[1]>a[1] else "cache","| brands' schema changed:", "ran" if c[1]>b[1] else "cache", "| facts' sum is", open(d+"/facts/.check/contract.sum").read().split())
layout("file-by-name",".check/contract.sum"); layout("folder",".check/contract"); layout("glob",".check/contract/**/*"); layout("folder-not-ignored",".check/contract",False); layout("whole-hash",".check/contract.sum",True,"hash")
chain("as-tried",""); chain("contract-after-its-own",'    deps: [{ target: "^:contract", cacheStrategy: "outputs" }]\n')
shutil.rmtree(S)
