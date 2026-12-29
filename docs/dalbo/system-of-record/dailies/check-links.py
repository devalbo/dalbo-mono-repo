# The dailies' part 3, its links: every relative Markdown link in a tree's docs, resolved, and those whose file isn't
# there. By cl-ops1, 2026-12-16 (devalbo: "i'd rather do dailies well so they can be compared to other dailies...
# if there are tools that are missing so we compensate by taking longer, that's an issue we can work through"), a
# stopgap until slice-003a's link check. Reads only.
#
# usage: python3 -I check-links.py <root> [--other <root>] [<folder> …]
#   root     a checkout's top (the records worktree, or main's)
#   --other  the other branch's checkout: a link whose file is there, not here, is counted cross-branch, not broken
#            (`records` holds `docs/` alone, so a link to `AGENTS.md` resolves on `main` only; slice-019's subject)
#   folders  under it, docs by default
# A target holding `<` (a template's placeholder, `slices/<slice>/slice.md`) is left out too.
#
# Left out, as dailies.md's part 3 says: a plan draft's template links (`slices/*/plan-draft.md`, which link as they
# will from `docs/dalbo/plans/` once started, cl-albo1 msg 339), the kept sessions (`sliks/*-session-*/`), and links
# to the web. An anchor (`#…`) isn't checked: the file is.
#
# **What's under a slice's `reviews/` is counted apart, and not listed** (the 2026-12-28 daily's finding 3): the versions
# of a plan kept as they were read, whose links were right where the plan was, and which nobody mends.
#
# Prints the counts, then each broken link as `file:line: target`, sorted.
import os, re, sys

args = sys.argv[1:]
root = os.path.abspath(args.pop(0))
other = None
if args[:1] == ['--other']:
    other = os.path.abspath(args[1])
    args = args[2:]
folders = args or ['docs']
cross = 0
LINK = re.compile(r'\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)')
FENCE = re.compile(r'^\s*(```|~~~)')
links = broken_n = drafts = kept = 0
broken = []
for folder in folders:
    for here, dirs, files in os.walk(os.path.join(root, folder)):
        dirs[:] = [d for d in dirs if not re.search(r'-session-', d) and d not in ('node_modules', '.git')]
        for name in files:
            if not name.endswith('.md'):
                continue
            path = os.path.join(here, name)
            rel = os.path.relpath(path, root)
            draft = name == 'plan-draft.md' and '/slices/' in path
            fenced = False
            for n, line in enumerate(open(path, encoding='utf-8', errors='replace'), 1):
                if FENCE.match(line):
                    fenced = not fenced
                    continue
                if fenced:
                    continue
                for target in LINK.findall(line):
                    if re.match(r'^[a-z][a-z0-9+.-]*:', target) or target.startswith('#'):
                        continue
                    links += 1
                    file = target.split('#')[0]
                    if not file:
                        continue
                    if '<' in file:
                        continue
                    if os.path.exists(os.path.normpath(os.path.join(here, file))):
                        continue
                    if other and os.path.exists(os.path.normpath(os.path.join(other, os.path.relpath(here, root), file))):
                        cross += 1
                        continue
                    if draft:
                        drafts += 1
                        continue
                    if re.search(r'/slices/.+/reviews/', rel):
                        kept += 1
                        continue
                    broken_n += 1
                    broken.append(f'{rel}:{n}: {target}')
print(f'{links} relative links; {broken_n} broken; {cross} resolving on the other branch only; {drafts} in plan drafts left out; {kept} in kept versions')
for b in sorted(broken):
    print(b)
