import subprocess, collections, concurrent.futures as cf, sys
def g(*a): return subprocess.run(["git", *a], capture_output=True, text=True)
rows = [l.split("\x1f") for l in g("log", "--all", "--merges", "--since=2026-12-20", "--format=%H%x1f%P%x1f%cI%x1f%s").stdout.splitlines()]
rows = [r for r in rows if len(r[1].split()) == 2]
def one(r):
    a, b = r[1].split()
    m = g("merge-tree", "--write-tree", "--name-only", "--no-messages", a, b)
    return r, m.returncode, [f for f in m.stdout.split("\n")[1:] if f] if m.returncode == 1 else []
with cf.ThreadPoolExecutor(4) as ex: out = list(ex.map(one, rows))
seen, files, sizes, days = set(), collections.Counter(), [], collections.defaultdict(lambda: [0, 0])
con = []
for r, code, fs in out:
    key = tuple(r[1].split())
    if key in seen: continue
    seen.add(key); d = r[2][:10]; days[d][0] += 1
    if code not in (0, 1): print("odd", code, r[0][:8]); continue
    if fs:
        days[d][1] += 1; con.append((len(fs), r[2][5:16], r[0][:8], r[3][:90])); files.update(fs)
print("merges", len(seen), "conflicted", len(con))
for d in sorted(days): print(d, days[d])
print("sizes", sorted((c[0] for c in con), reverse=True))
for f, n in files.most_common(25): print(n, f)
print()
for c in sorted(con, key=lambda c: c[1]): print(*c)
print("== kinds")
LIST = lambda f: f.endswith(".approved.json") or f in ("dev-checks.json", "pnpm-lock.yaml")
tot = collections.Counter(); inc = collections.Counter(); seen2 = set()
for r, code, fs in out:
    k = tuple(r[1].split())
    if k in seen2 or not fs: continue
    seen2.add(k)
    today = r[2][:10] == "2026-12-24"
    kind = "only lists" if all(map(LIST, fs)) else "lists and others" if any(map(LIST, fs)) else "others only"
    tot[kind] += 1; inc[kind] += today
print("all", dict(tot)); print("today", dict(inc))
print("files: lists", sum(n for f, n in files.items() if LIST(f)), "of", sum(files.values()))
print("docs/md/feature", sum(n for f, n in files.items() if f.endswith((".md", ".feature", ".txt"))), "config", sum(n for f, n in files.items() if f.endswith(("package.json", "moon.yml", "config.ts"))), "ts", sum(n for f, n in files.items() if f.endswith(".ts") and not f.endswith("config.ts")))
