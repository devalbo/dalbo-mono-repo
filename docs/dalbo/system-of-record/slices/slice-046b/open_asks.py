"""python3 -I open_asks.py: devalbo's asks that read as open, by heading and by body. Reads only.
cl-albo1's trial, 2026-12-24, for slice-046b's `dalbo view questions`; not dalbo's code."""
import glob
import os
import re

ASKS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../backlogs/for-devalbo/from-*.md")
HEADING = re.compile(r"^#{2,4} (\S+) ask (\d+)[:.]? *(.*)$", re.M)
ENDED = re.compile(r"(- |\(|\s{2,}|\| *)(done|closed|answered|dropped)\b", re.I)
ENDS = r"(?:- |\(|\s{2,}|\| *)"
OPEN = re.compile(ENDS + r"open\b", re.I)
LATER = re.compile(ENDS + r"later\b", re.I)
CLOSING = re.compile(r"^(?:- )?\*{0,2}(Answer|Answered|Closed)\b(?!,? *(?:in part|\d{1,2}\b))", re.M)
KIND = re.compile(r"^(?:- )?\*{0,2}Kind:\*{0,2} *(\w+)", re.M)
BLOCKS = re.compile(r"^(?:- )?\*{0,2}(?:Blocks|Waits on it):\*{0,2} *(.*)$", re.M)
ASKED = re.compile(r"^(?:- )?\*{0,2}Asked\b.*?(\d{4}-\d\d-\d\d)", re.M)

by_heading = 0
shown = []
later = []
for path in sorted(glob.glob(ASKS)):
    text = open(path).read()
    found = list(HEADING.finditer(text))
    for at, head in enumerate(found):
        end = found[at + 1].start() if at + 1 < len(found) else len(text)
        body = text[head.end():end]
        if ENDED.search(head[3]):
            continue
        by_heading += 1
        if LATER.search(head[3]):
            later.append(f"{head[1]}/{head[2]}")
            continue
        if CLOSING.search(body) and not OPEN.search(head[3]):
            continue
        kind, asked, blocks = KIND.search(body), ASKED.search(body), BLOCKS.search(body)
        lacks = [name for name, got in (("Kind", kind), ("Asked", asked), ("Blocks", blocks)) if not got]
        shown.append((asked[1] if asked else "-", f"{head[1]}/{head[2]}", ",".join(lacks) or "-", head[3][:80]))
print(f"open by heading alone: {by_heading}; by heading and body: {len(shown)}; later: {later}")
for row in sorted(shown):
    print("{:11} {:12} {:14} {}".format(*row))
