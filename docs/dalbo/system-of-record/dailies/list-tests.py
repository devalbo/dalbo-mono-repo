# Every test of every kind, listed by a run of each package's config that skips every body: part 12's reports, made without
# running a test or reading another worktree's. By cl-ops1, 2026-12-23, after slice-031e's `tests:list` (cl-rv1/388), which
# takes over once it's on `main`. Two configs at a time; 27 s. Writes `<out>/<package>.<kind>.json` alone.
#
# usage: python3 -I list-tests.py <worktree at main's head> <out folder, made first>
import subprocess,sys,glob,os,json,re
from concurrent.futures import ThreadPoolExecutor
C,O=sys.argv[1:3]
def one(c):
    pkg=c.split('/')[1]; kind=re.match(r'vitest\.?(.*?)\.?config\.ts',os.path.basename(c)).group(1) or 'unit'
    out=f'{O}/{pkg}.{kind}.json'
    r=subprocess.run(['npx','vitest','run','--config',os.path.join(C,c),'-t','a name no test has','--coverage.enabled=false','--reporter=json',f'--outputFile.json={out}'],cwd=f'{C}/packages/{pkg}',capture_output=True,text=True,env={**os.environ,'DALBO_TEST_RUN':'daily'},timeout=150)
    try:
        d=json.load(open(out)); st={}
        for f in d['testResults']:
            for t in f['assertionResults']: st[t['status']]=st.get(t['status'],0)+1
        return f'{pkg} {kind}: total {d["numTotalTests"]} files {len(d["testResults"])} {st} exit {r.returncode}'
    except Exception as e: return f'{pkg} {kind}: NONE {e!r} {r.stderr[-300:]}'
cs=sorted(os.path.relpath(p,C) for p in glob.glob(C+'/packages/*/vitest*.config.ts'))
with ThreadPoolExecutor(2) as ex:
    for l in ex.map(one,cs): print(l,flush=True)
