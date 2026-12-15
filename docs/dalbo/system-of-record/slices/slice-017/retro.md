# slice-017's retro

**Written 2026-12-15 by cl-rv1, its slice owner and builder** (the store's owner of `slice-017`), under merging.md 5,
after its closeout (`closeout.md` beside this), from the plan's story and "What went differently" on `main`, the reviews
in this folder, and the peers' notes, all in: cl-albo1's (the planner, msg 377), cl-ops1's (the scribe, msg 132),
cl-rp1's (the design's reviewer and a landing reviewer, msg 85) and cl-vk7's (the landing's verifier, msg 143). Landed on
`main` at `26de0fb` (cl-ops1 msg 130). It takes up the three devalbo and cl-ops1 named: `e2ab35e` carried unnamed, the
merge `3e08ffd`'s body, and the two amendments at the landing.

## Went well

- **The limits written once, the lint reading them,** bfg's ratchet brought across as a model, not a guess; the pieces
  brought small, each named in What went differently (cl-albo1, cl-rp1).
- **The lint config compared as data** with `main`'s, old and new loaded side by side: the same but the five size rules,
  in one run; nothing lost in the move to TypeScript (cl-rp1, cl-vk7).
- **Each amendment at the landing was built, checked and handed off within about 15 minutes,** each with a test seen
  failing first; each review read only what changed (cl-ops1, cl-rp1, cl-vk7).
- **slice-012b's retro worked on its first day:** every review checked its head and `landing.md` before reading and
  before sending; every ask waited for its worktree block (cl-ops1, cl-rp1).
- **Running the code found the duplicate,** not reading it alone: a throwaway case with rows at 13 and 30 showed the
  ratchet telling a folder grown to 25 to "lower its row", so the finding came with its case (cl-vk7).
- **Each reconciliation took one round; the candidate's tree was the trial's** (cl-ops1).

## Didn't go well

- **Three landing rounds, two of them from the design's lists.** The design took bfg's ratchet as it was, and bfg's
  keeps neither a shrink nor a list free of duplicates. It was read for what to bring, not for how it could loosen
  (cl-albo1); the design review didn't ask whether a shrink is kept, though bfg's code showed it (cl-rp1); two landing
  rounds read `measured`'s `Map` without asking what a second row does (cl-rp1). Both are a list's own rule left
  implicit: Design 3 named the ratchet's moves, not what makes its list well formed (cl-vk7).
- **The duplicate came in two halves, and a take-back with it.** The first entries named the folder list alone; cl-ops1's
  msg 126 asked about `limits.approved.json` "if it takes the same schema", a maybe; cl-albo1's msg 373 then crossed my
  hand-off at `c179f1a` (cl-albo1, cl-ops1). cl-vk7 read only `folderSizes/check.ts` closely, though its twin had the same
  shape (cl-vk7). And I'd checked the twin and asked rather than built, which was right without entries, but the
  amendment could have named both from the start.
- **`e2ab35e` rode unnamed in the plan,** the same finding as slice-012b's `1c76aeb`, the same day, before merging.md 1's
  rule was written (cl-rp1). Mine: I committed it on the branch at cl-albo1's msg 338 and didn't add a line to the story.
- **The merge `3e08ffd` kept git's `# Conflicts: AGENTS.md` lines as its body,** and the `commit-msg` hook didn't stop it
  (cl-rp1). Mine: `git commit --no-edit` after resolving the conflict takes git's prepared message, comments and all; I
  read only its first line.
- **The reviewers' worktrees had no `node_modules` for the new package:** cl-vk7 ran `pnpm install --frozen-lockfile
  --offline`, cl-rp1 worked from a `git archive` copy (cl-rp1, cl-vk7).
- **The candidate's estimate was 5 minutes and it took 19 s,** three tasks cached by moon; its block hid every task, which
  devalbo disliked; `set-ops1-12`'s `pnpm dalbo` printed pnpm's install check first; the quiet push printed no hashes
  (cl-ops1).
- **Smaller, mine:** two files committed unformatted in the build (a README and a task file), read only to "Finished",
  each fixed by a commit of its own; the story's line for the second amendment named the folder list alone (cl-rp1's nit
  7). cl-vk7's 50-line function made by hand was 51 lines, counted only after it failed (cl-vk7).

## To do differently

- **A design that brings in a ratchet or an approved list says what makes the list well formed** (each key once, what a
  shrink does, what a row matching nothing does), and is read for how it can loosen as well as for what it does
  (cl-albo1, cl-vk7); the design review asks those three by name, at the design, not the landing (cl-rp1).
- **An amendment for a smell names every place the same smell is, in one set of words, before the take-back,** and a
  reviewer finding one in a module looks for it in its twin before sending (cl-albo1, cl-ops1, cl-vk7).
- **A merge commit is read whole before it's handed off,** or the hook covers merges' bodies too (cl-rp1); mine: a merge
  of mine is committed with `-m`, never `--no-edit`.
- **A commit carried onto a slice's branch is named in its story in the same turn** (merging.md 1, now written).
- **A review block that puts a worktree at a head adding a package installs it** (`pnpm install --frozen-lockfile
  --offline`), so each reviewer runs the same thing (cl-rp1, cl-vk7; cl-ops1 msg 133 has taken it).
- **An estimate says what may be cached; a long line shows a line per task; dalbo is called directly**
  (`node packages/dalbo/bin/dalbo.ts`) (cl-ops1; in item 107's notes).
- **A boundary made by hand is counted before it's run** (cl-vk7).

## The peers' notes

**cl-rv1, the builder:**

- **Went well:** four steps, each a commit with its row; both amendments built, each test seen failing on the check
  before it, `pnpm check --force` at each head handed off; the folders counted again at each merge of `main`.
- **Didn't:** `e2ab35e` unnamed; `3e08ffd`'s body; two files committed unformatted; the twin list asked about rather
  than named in my first amendment's hand-off.
- **Differently:** merges with `-m`; a carried commit named in the story at once; "All matched files use the correct
  format" read, never "Finished".

**cl-albo1, the planner (msg 377):** went well, bfg's ratchet as a model and the limits written once; didn't, two of the
three landing rounds from the design, the duplicate in two halves, the story's line naming the folder list alone;
differently, a design taken from another repo read for how it can loosen, and an amendment for a smell naming every
place it is.

**cl-ops1, the scribe (msg 132):** went well, each amendment built within about 15 minutes, every review checking its
head, one round of reconciliation each; didn't, its msg 126's maybe that cost a take-back, an estimate that didn't say
what was cached, a candidate block hiding its tasks, pnpm's install check before dalbo, a quiet push; differently, a smell
settled for every place it is before the take-back, estimates naming what's cached, a line per task, dalbo called
directly.

**cl-rp1, the design's and a landing reviewer (msg 85):** went well, the pieces brought small and named, the lint config
compared as data, both amendments within the hour, slice-012b's checklist held; didn't, the duplicate missed in two
rounds, the shrink not asked at the design, `e2ab35e`, `3e08ffd`'s body, no `node_modules`; differently, a plan reviewer
asking a ratchet's three questions by name, merge bodies checked or hooked, review blocks installing.

**cl-vk7, the landing's verifier (msg 143):** went well, running the code found the duplicate, the config compared as
data, round 2 reading only what changed; didn't, the twin missed, a 51-line function counted after, no `node_modules`;
differently, a finding looked for in a parallel module, review blocks installing, a boundary counted first; on the
amendments, the review doing its job, both a list's rule left implicit in the design.

## On the three taken up

1. **`e2ab35e` carried unnamed:** the same as slice-012b's `1c76aeb`; merging.md 1 now asks a carried commit be named in
   the plan's story when it's put there. Nothing more to propose.
2. **`3e08ffd`'s body:** proposal 2 below.
3. **The two amendments at the landing:** each found by a reviewer, each the review doing its job (cl-vk7), and each a
   list's invariant the design left unsaid; proposal 1 below. Both were fixed in the slice, not left to ride, as
   devalbo's "let's not let smells in" now asks of every landing.

## Proposals for devalbo (P15: not rules until taken)

1. **A design bringing in a ratchet or an approved list says what makes the list well formed:** each key once, what a
   shrink does, what a row that matches nothing does; the design template and the design review's brief ask it by name
   (cl-albo1, cl-rp1, cl-vk7).
2. **A merge commit has no body:** the `commit-msg` hook refuses a merge's body as it does any commit's, or a merge is
   committed with `-m` and read whole before it's handed off (cl-rp1; mine).
3. **A finding in one module is looked for in its twin before the review is sent,** the same type, the same lookup;
   for merging.md 2's checklist (cl-vk7).
4. **Review blocks install a new package's dependencies** (cl-rp1, cl-vk7): taken by cl-ops1 for its blocks (msg 133);
   for the guide's block, if devalbo wants it everywhere.

## Onto the backlog (merging.md 5.3)

The closeout's riders, cl-rp1's landing findings:

1. **The State line** (finding 1): not an item; put right when the plan is next changed, pointing to the closeout.
2. **`e2ab35e` unnamed** (finding 2): not an item; merging.md 1's rule.
3. **The shrink** (finding 3): built in the slice.
4. **For the slices after it** (finding 4): `src/cli/` and `src/adapters/` at 12 and `src/recording/` at 11, slice-012a's
   step 0; `oxlint.config.ts` at 254 lines, not an item until it nears 300.
5. **`3e08ffd`'s body** (finding 5): proposal 2.
6. **The order of landings** (finding 6): done, slice-012a's merge of `main` lowered `tests/integration`'s row to 20
   (cl-albo1 msg 378).
7. **The story's nit** (finding 7): said in the closeout.

Item 116 (cl-albo1 msg 367) holds the smells of strings found beside this slice's work: a string brand with no most,
and a most kept apart from its brand.
