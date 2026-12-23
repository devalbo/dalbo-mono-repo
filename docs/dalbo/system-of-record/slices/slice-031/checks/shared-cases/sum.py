import sys,json,collections
S=sys.argv[1]
for n in sys.argv[2:]:
    try: d=json.load(open(f'{S}/t-{n}.json'))
    except Exception as e: print(n,'none',e); continue
    t=[a for f in d['testResults'] for a in f['assertionResults']]; bad=[a for a in t if a['status']=='failed']
    print(f"{n}: {len(t)} tests, {len(bad)} failed, {round((max(f['endTime'] for f in d['testResults'])-d['startTime'])/1000)} s", [f['message'][:200] for f in d['testResults'] if not f['assertionResults']])
    for a in bad[:8]: print('    ',a['fullName'][:85],'|',a['failureMessages'][0][:100].replace('\n',' '))
