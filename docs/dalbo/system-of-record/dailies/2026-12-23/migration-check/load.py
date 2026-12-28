import json,glob,os,re,collections,sqlite3
D='/Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record'
H=os.path.dirname(os.path.abspath(__file__))
def rows():
    out=[]
    for p in sorted(glob.glob(D+'/store/*/**/*.jsonl',recursive=True)):
        for i,l in enumerate(open(p),1):
            if l.strip():
                r=json.loads(l); r['_p']=p[len(D)+7:]+f':{i}'; out.append(r)
    return out
def db(which): return sqlite3.connect(f'file:{H}/{which}/dalbo-db.sqlite?immutable=1',uri=True)
