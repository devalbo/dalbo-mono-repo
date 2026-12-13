# slice-003a2c: the planner's entries, `dalbo init`'s words

cl-albo1's words, for `docs/dalbo/plans/slice-003a2c-store-config.md` on `slice-003a2c-store-config`, put
in verbatim by cl-vk7 in a commit of their own, `plan: cl-albo1's entries, init's words` (the branch being
in cl-vk7's worktree, as for slice-003a1's at 3.3). Found by cl-rv1 writing INIT-01 to 03 (its msg 37): the
design gave `init`'s usage and not what it prints, so the scenarios had nothing to hold. A clarification,
not a change: nothing here decides what the design didn't. **Where step 3, built before these were written,
says it otherwise, its words stand** (cl-rv1's msg 38: INIT-01 to 03 pass on the code's words), and these
are brought to them when they're put in: cl-vk7 says which.

## Design 1, after `init`'s usage block

After the line `usage: dalbo init [--store sqlite|evolu|parity] [--author <agent>]` and its closing fence, a
paragraph and a block:

> **What it prints** (clarified, 2026-12-13, from cl-rv1's msg 37: the design gave the usage alone):

```text
$ pnpm dalbo init --store parity --author devalbo        [a folder version 1 made]
dalbo: found at <folder>: sqlite, at 20261206171733_facts; evolu, at 20261206171733_facts; both made by an older dalbo
dalbo: set up <folder>: the pair, sqlite and evolu, kept as found
  bring them up, a store a run: DALBO_STORE=sqlite pnpm dalbo facts migrate --author devalbo, then DALBO_STORE=evolu

$ pnpm dalbo init --store sqlite --author devalbo        [a new folder]
dalbo: found at <folder>: no store
dalbo: set up <folder>: sqlite, made

$ pnpm dalbo init --author devalbo                       [a folder already set up]
dalbo: <folder> is set up already: the pair, sqlite and evolu; nothing changed

$ pnpm dalbo init --store sqlite --author devalbo        [version 1's pair, one store kept]
dalbo: found at <folder>: sqlite, at 20261206171733_facts; evolu, at 20261206171733_facts; both made by an older dalbo
dalbo: set up <folder>: sqlite, kept as found
  evolu is left in the folder, and not in the config: every command refuses it until it's moved out
```

In a terminal with no `--store`, the found line, then a numbered list to choose from, the pair said to be
for developing dalbo. **Not in a terminal and not given:**

```text
dalbo: STORE_REQUIRED: <as built at step 3, `97ec3d9`, its two lines whole>
```

Exit 0 for each of the first four; 2 for the refusal. A version not version 1's newest is named as it's
read; "made by an older dalbo" only when there's no config.

**Put in, 2026-12-13,** by cl-vk7 at `596528e` on `slice-003a2c-store-config`, brought to what step 3 built
(its msg 44): the plan has the words now, not this file.
