"""python3 -I view_designqueue.py [full]: the design queue, who owes what for each design; full says what each owes, from roadmap.md's table. Reads only.
In the queue's own order; # is only the slice's place in roadmap.md's "The order now", where it has one.
cl-albo1's trial, 2026-12-23, of `dalbo view designqueue`; not dalbo's code (backlog item 247)."""
import os, re, sys
page = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../roadmap.md")
text = open(page).read()
now, part = text.split("\n## The order now\n", 1)[1].split("### The design queue", 1)
order = [l.strip().strip("|").split("|")[1].strip() for l in now.split("\n") if re.match(r"\| *\d", l)]
rows = [[c.strip() for c in l.strip().strip("|").split("|")] for l in part.split("\n") if re.match(r"\| *(Row|D\d)", l)]
head, *designs = rows
at = lambda d: order.index(d[1]) if d[1] in order else len(order)
where = lambda d: f"{at(d) + 1:>2}" if at(d) < len(order) else " -"
spot = {d[0]: where(d) for d in designs}
designs = [[d[0]] + d[2:] for d in designs]
del head[1]
full = sys.argv[1:] == ["full"]
names = [h.replace("cl-", "") for h in head[2:]]
dot = lambda c: "- " if c == "-" else next(d for d in "🔴🟢⚪" if d in c)  # a cell with a red in it is owed
if not full: print(" #  row  " + " ".join(f"{n:7}" for n in names))
for place, what, *cells in designs:
    what = what.replace("`", "")
    if not full:
        print(f"{spot[place]}  {place:3}  " + " ".join(f"{dot(c)}{'':5}" for c in cells) + " " + what.split(":")[0])
        continue
    print(f"{spot[place]}  {place}  {what}")
    for who, cell in zip(head[2:], cells):
        if cell != "-": print(f"    {who:9} {cell.replace('`', '')}")
if not full: print("🔴 owed now  🟢 done  ⚪ waits on a red  - nothing   #: its place in the roadmap")
owes = [(w, [d[0] for d in designs if "🔴" in d[k + 2]]) for k, w in enumerate(head[2:])]
print("owed now: " + (" · ".join(f"{w} {', '.join(ds)}" for w, ds in owes if ds) or "nothing"))
