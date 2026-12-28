# The dailies' part 13, a first cut: each slice's closeout's riders, counted, and how many are placed (a backlog item,
# another slice, or settled) against how many say nothing of where they went. By cl-ops1, 2026-12-16 (devalbo: "make
# scripts/tools for the recurring parts"). Reads only. A stopgap until findings are facts (`dalbo finding`, slice-003b),
# since each closeout words its riders' section its own way: the tool reads a section whose heading says leftovers
# (the one word since 2026-12-28: devalbo, "i like the term "leftovers", though not that they happen"), riders,
# riding, left or backlog, and each top-level bullet in it. An arrow with words after it is the closeout's form for a rider placed (cl-rp1 msg 272).
#
# usage: python3 -I check-findings.py <records worktree>
import glob, os, re, sys

records = os.path.abspath(sys.argv[1])
SECTION = re.compile(r'^##+ .*(leftover|rider|riding|rode|left for|backlog|nits)', re.I)
PLACED = re.compile(r'to the backlog|backlog line|item \d+|slice-\d+|settled|done|taken|placed|mended|closed|fixed|withdrawn|→\s*\S', re.I)
total = placed = 0
for path in sorted(glob.glob(os.path.join(records, 'docs/dalbo/system-of-record/slices/*/closeout.md'))):
    slice_ = os.path.basename(os.path.dirname(path))
    inside, bullets = False, []
    for line in open(path, encoding='utf-8'):
        if line.startswith('#'):
            inside = bool(SECTION.match(line))
            continue
        if inside and re.match(r'^[-*] |^\d+\. ', line):
            bullets.append(line.strip())
        elif inside and bullets and line.startswith('  '):
            bullets[-1] += ' ' + line.strip()
    here = sum(1 for b in bullets if PLACED.search(b))
    total += len(bullets)
    placed += here
    unplaced = [b[:90] for b in bullets if not PLACED.search(b)]
    print(f'{slice_}: {len(bullets)} leftovers, {here} placed' + (f'; not said: {unplaced}' if unplaced else ''))
print(f'{total} leftovers in all, {placed} placed, {total - placed} saying nothing of where they went')
