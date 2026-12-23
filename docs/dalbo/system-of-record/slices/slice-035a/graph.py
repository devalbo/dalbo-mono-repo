"""python3 -I graph.py <slice.json>: what came back, as counts and a Mermaid graph. cl-albo1's trial, 2026-12-22; not dalbo's code."""
import json, sys
from collections import Counter
d = json.load(open(sys.argv[1])); R = d["returns"]
tot, own, by = Counter(), 0, {}
for r in R:
    n = sum(r["findings"].values())
    if r.get("cases"): continue
    tot.update(r["findings"]); own += n if r["foundBy"] == r["maker"] else 0
    by.setdefault(r["what"], Counter()).update(r["findings"])
print("findings:", sum(tot.values()), dict(tot.most_common())); print("found by their own maker:", own)
for w, c in by.items(): print(" ", w, dict(c.most_common()))
i = lambda s: s.replace(" ", "_").replace("-", "_")
steps = ["design", "build plan", "checks plan", "build", "checks", "landing"]
o = ["flowchart TD"] + [f'  {i(s)}(["{s}"])' for s in steps]
o += ["  design --> build_plan & checks_plan", "  build_plan --> build", "  checks_plan --> checks", "  build & checks --> landing"]
back = {}
for r in R: back.setdefault((r["what"], r["foundBy"], bool(r.get("cases"))), Counter()).update(r["findings"])
for k, ((w, f, cases), c) in enumerate(back.items()):
    self_ = any(r["what"] == w and r["maker"] == f for r in R)
    words = "<br/>".join(f"{n} {x}" for x, n in c.most_common())
    o.append(f'  b{k}["{f}{", its own" if self_ else ""}{", in cases" if cases else ""}<br/>{words}"]:::{"own" if self_ else "back"}')
    o.append(f"  {i(w)} -.-> b{k}"); o.append(f"  b{k} -.-> {i(w)}")
o += ["  classDef back fill:#fee2e2,stroke:#b91c1c,color:#111", "  classDef own fill:#fef3c7,stroke:#b45309,color:#111"]
open(sys.argv[1].replace(".json", ".mmd"), "w").write("\n".join(o) + "\n")
