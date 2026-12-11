"""The Gherkin style guide's rules that can be read mechanically, over docs/dalbo/features."""
import glob, re, sys, collections
root = sys.argv[1]
files = sorted(glob.glob(f"{root}/docs/dalbo/features/*.feature"))
two_whens, nested, refused_unchecked, have_run, docs = [], [], [], [], collections.defaultdict(list)
for f in files:
    name = f.split("/")[-1]
    lines = open(f).read().split("\n")
    scen = None; whens = 0; checked = False; rule = ""; in_doc = False; doc = []; last_kw = ""; exit2 = False
    def close():
        if scen is None: return
        if whens > 1: two_whens.append(f"{name}: {scen}")
        if (("Refused" in rule) or exit2) and not checked and "@e2e" not in scen_tags:
            refused_unchecked.append(f"{name}: {scen}")
    scen_tags = ""; pending_tags = ""
    for line in lines:
        t = line.strip()
        if t == '"""':
            if in_doc:
                if last_kw == "Then" and scen: docs["\n".join(doc)].append(f"{name}: {scen}")
                doc = []
            in_doc = not in_doc; continue
        if in_doc: doc.append(t); continue
        if t.startswith("@"): pending_tags = t; continue
        if t.startswith("Rule:"): close(); scen = None; rule = t; continue
        if t.startswith("Scenario"): close(); scen = t; scen_tags = pending_tags; whens = 0; checked = False; exit2 = False; continue
        m = re.match(r"(Given|When|Then|And|But) (.*)", t)
        if not m: continue
        kw, text = m.groups()
        if kw in ("Given", "When", "Then"): last_kw = kw
        if kw == "When": whens += 1
        if "I have run" in text: have_run.append(f"{name}: {t}")
        q = re.findall(r'"([^"]*)"', text)
        if text.count('"') > 2 or text.count('"') % 2: nested.append(f"{name}: {t}")
        if text == "nothing was written" or re.match(r"(the stores hold|the store holds|SQLite holds|Evolu holds) \d+ \w+ facts", text): checked = True
        if text == "it exits 2": exit2 = True
    close()
# An Outline's doc string is a template, filled from its rows: not a text repeated.
repeated = {d: w for d, w in docs.items() if len(w) > 1 and d and "<says>" not in d}
print(f"files: {len(files)}")
print(f"two Whens in a scenario: {len(two_whens)}", *two_whens, sep="\n  ")
print(f"quotes inside a step's quotes: {len(nested)}", *nested, sep="\n  ")
print(f"refused (exit 2 or a Refused Rule), not @e2e, no store check: {len(refused_unchecked)}", *refused_unchecked, sep="\n  ")
print(f"'I have run' anywhere: {len(have_run)}")
print(f"a Then doc string repeated across scenarios: {len(repeated)}")
for d, w in repeated.items(): print("  ", repr(d[:70]), "in", len(w), ":", "; ".join(w))
