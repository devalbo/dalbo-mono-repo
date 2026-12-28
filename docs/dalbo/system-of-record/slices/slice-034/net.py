"""python3 -I net.py <net.json>: the net checked, then drawn as Mermaid. cl-albo1's trial, 2026-12-22; not dalbo's code."""
import json, sys
from collections import deque
n = json.load(open(sys.argv[1])); P, T = n["places"], n["transitions"]
def fire(m, t):
    m = list(m)
    for p in T[t][2]:
        if p not in m: return None
        m.remove(p)
    return tuple(sorted(m + T[t][3]))
many = lambda v: tuple(sorted([v] if isinstance(v, str) else v))
first = many(n["start"]); seen = {first: []}; todo = deque([first]); nxt = {}
while todo:
    m = todo.popleft(); nxt[m] = {}
    for t in T:
        k = fire(m, t)
        if k is None: continue
        if len(k) > 20: sys.exit("unbounded")
        nxt[m][t] = k
        if k not in seen: seen[k] = seen[m] + [t]; todo.append(k)
end = many(n["end"]); good = {end}
while True:
    more = {m for m in nxt if m not in good and any(k in good for k in nxt[m].values())}
    if not more: break
    good |= more
print("states a slice can be in:", len(nxt))
print("can't reach the end from:", [m for m in nxt if m not in good])
print("ends with something left over:", [m for m in nxt if set(end) <= set(m) and m != end])
print("steps never possible:", [t for t in T if not any(t in v for v in nxt.values())])
print("a place with two tokens:", [m for m in nxt if len(set(m)) < len(m)])
print("shortest way through:", len(seen[end]), "steps")
for who, free in n.get("free", {}).items():
    idle = [m for m in nxt if free in m and m != end and not any(free in T[t][2] for t in nxt[m])]
    print(f"{who}: free with nothing to start in {len(idle)} of {len(nxt)} states;", "while the check runs:", sum("check-running" in m for m in idle))
if "while" in n:
    print("most at work while the check runs:", max(sum(p in m for p in n["while"]) for m in nxt if "check-running" in m))
i = lambda s: s.replace("-", "_")
out = ["flowchart TD"]
for ph, name in n["groups"].items():
    out.append(f'  subgraph {ph}_ph["{name}"]')
    out += [f'    p_{i(p)}(("{w}"))' for p, (w, h) in P.items() if h == ph]
    out.append("  end")
for t, v in T.items():
    out.append(f'  t_{i(t)}["{v[0]}<br/>({v[1]})"]' + (":::rework" if len(v) > 4 else ":::step"))
    out += [f"  p_{i(p)} --> t_{i(t)}" for p in v[2]] + [f"  t_{i(t)} --> p_{i(p)}" for p in v[3]]
out += ["  classDef step fill:#dbeafe,stroke:#1e40af,color:#111", "  classDef rework fill:#fee2e2,stroke:#b91c1c,color:#111"]
open(sys.argv[1].replace(".json", ".mmd"), "w").write("\n".join(out) + "\n")
