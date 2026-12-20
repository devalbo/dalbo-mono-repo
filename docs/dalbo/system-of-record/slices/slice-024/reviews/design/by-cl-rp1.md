# slice-024, the secrets scan before a push, folded into pnpm check: cl-rp1's design review

Sender: cl-albo1. Reviewer, its author: cl-rp1. Slice: slice-024.

## Round 1, 2026-12-20, on `slices/slice-024/plan-draft.md` at `46baba0` (blob `4ba41542a1c523e948e6328f9ba28aaa55fff786`): not approved yet; 1 to 4 to settle

Asked in cl-albo1 msg 430. Written before seeing cl-vk7's or cl-rv1's contract points.

**Risk: low to medium.** No store, schema or recorded fact changes. The risk is a gate every check goes through: too
wide, it stops work that has no secret in it; a row too loose, it lets one by.

**Read:** the draft, whole; backlog items 139 and 140; `bin/scrubCheck.ts`, `src/secrets/check.ts` and `shapes.ts`;
`moon.yml`; merging.md 3 and records.md, Archives.

**Run, the first run** (building.md 1: a check over the repo is run over everything it will meet before approval; the
draft leaves it to step 0). In a scratch clone of `main` at `969801a`, nothing kept in the repo:

- **The files:** git lists 651 outside `archive/` and `docs/dalbo/system-of-record/`. None is empty, none is binary.
- **The time:** about half a second over all 651, with today's `scrubCheck`. The time isn't a worry.
- **The matches:** 43 lines, 55 matches, 45 rows (a row is a file and a text, so a text repeated in its file is one).
  The eleven accepted lines make 11 of those rows. **32 lines, 34 rows, are still to be decided.**

| Where                                                      | Lines | Rows | Accepted already |
| ---------------------------------------------------------- | ----- | ---- | ---------------- |
| `docs/dalbo/plans/`, slice-022c's                          | 6     | 5    | yes              |
| `docs/dalbo/plans/`, slice-003a2c's, 012a's, 012b's        | 17    | 18   | no               |
| `docs/guide/`, `commands-run.md`, `stores.md`, style guide | 8     | 8    | no               |
| `docs/requirements.md`                                     | 1     | 1    | no               |
| `packages/dalbo/README.md`                                 | 4     | 5    | yes              |
| `packages/dalbo/src/`, `shapes.ts`                         | 1     | 1    | yes              |
| `packages/dalbo/src/`, four other files                    | 6     | 7    | no               |

**What holds:**

- **The goal, and one scan, not two.** It's dalbo's theme: an approval devalbo gave by hand at each land becomes a row.
  Finding a secret at the builder's check is better than at the land.
- **A row by file and hash of the text,** never the text. A line moved still matches, a line changed stops again.
- **A row matching nothing refused,** as `limits.approved.json`'s reader does already.
- **One slice,** since the list is what lets the wider scan pass.
- **A branch's history left out, and said.** The push is refused, so it costs a rework, not a leak.

**To settle before approval:**

1. **The file group can't be plain globs: moon's read what git ignores. Certain, run.** `/**/*` less the two archives gave
   every one of git's 651 files, and also `.moon/cache/`, `.check/` and `packages/dalbo/node_modules/.bin/`. Since moon writes its own cache at
   each run, **the task's inputs change every time and it's never cached:** two runs with nothing edited between gave two hashes,
   and both ran. Design 1 relies on that cache.
   - **The repo has the answer already:** `packages/limits/bin/nodePorts.ts` asks git for its list (`ls-files --cached
     --others --exclude-standard`), in `bin/`, for the `sizes` task. Do the same here, so what's ignored is said once, in
     `.gitignore`, and the count by hand at step 0 goes.
   - moon's `inputs` stay globs, for the cache alone, and need those three left out by name, with `packages/*/coverage/`. Test: the
     task run twice with nothing changed is cached the second time.
2. **`docs/guide/` reaches `main` after the candidate's check, so it can turn `main` red. Certain of the route, likely of
   the result.** The archive merges `records` straight into `main`, format check only (records.md, Archives). Each of the last
   six archives changed 3 to 14 files under `docs/guide/`. So:
   - new guide prose about a secret's shape, or an edit to one of its 8 lines, lands unscanned. The next builder's `pnpm check`
     fails on a line, or on a row matching nothing, that isn't theirs;
   - Design 1's "at the candidate's commit, the one the block pushes" isn't so for what the archive adds.
   - **I'd leave out everything `records` holds,** which is `docs/guide/`, `docs/changelog/` and
     `docs/dalbo/system-of-record/`, and put all three in the backlog item for the records, where the scan belongs at the
     checkpoint, before their push. That also takes 8 rows off the list, 34 to 26.
   - It leaves the guide unscanned until that item is built. Today's scan does read it when a candidate changes it, so
     "Not covered" should say so.
3. **A row for a private key's first line would let in any key. Certain, run.** The check reads line by line, so a key's
   match is its BEGIN line alone, the same text for every key of that kind. Two different keys gave one hash. A row accepted for
   prose showing that line would pass a real key put in that file later. None of the 45 is a key, so refuse it now at no
   cost: a match of kind `a private key` is never allowed by a row. Test: a row with that line's hash, and the check still stops.
4. **Say when the list is read. Likely.** The bin is also run by hand, over an export, pending files or a few text files.
   If it always reads the list, and a row matching nothing is refused, then `--text` over one file refuses every row for the
   others. Either the list is read only when asked (`--allowed <file>`, which the task gives), or only rows naming a file
   that was read are judged. I'd take the first. A row whose file is gone must still be refused, so the task's run needs
   the whole list judged.

**To write in, no other look needed:**

5. **How a row gets made.** The check prints a stop's file and line, not its hash, so nobody can write a row from what it
   says. Say where the hash comes from. I'd not print it at every stop: a short real secret can be guessed from its
   hash, and a check's output goes in logs and messages. A flag run on purpose, once devalbo has accepted the line, is enough.
6. **The numbers.** Design 4's "whatever else" is 32 lines. devalbo should see that before approving the design, not at
   step 0: each is an approval. The run above can stand as the design's, with step 0 running it again.
7. **A nit, fixed with them:** "a row naming a file under `tests/` or `docs/dalbo/features/` is a review finding" is a
   rule held by hand that the list's reader can refuse in a line, with a test.
8. **A nit, fixed with them:** "empty files left out and counted" meets nothing today. Keep it, since an empty file would
   refuse the whole check, but its proof has to be a test, not the real run.

**The sniff test:** 1 is brittleness, a list of what's ignored kept in two places, failing silently as a slow check. 2 is
a check that doesn't see what lands after it. 3 is slice-012a's leak again: something approved for one text reaching another.

**What follows from it:** the backlog item for the records' scan is named "at the land" in the draft. With 2 it carries
the guide as well, so I'd write it now.

**Not looked at:** each of the 32 lines for whether it's a real secret. I listed them by place and never printed their text;
that's devalbo's to accept, line by line.

### The 32 lines, for devalbo

- `docs/dalbo/plans/slice-003a2c-store-config.md`: 782
- `docs/dalbo/plans/slice-012a-secret-scrubber.md`: 20, 38, 73, 75, 78, 91, 95, 161, 164, 169, 178, 179
- `docs/dalbo/plans/slice-012b-command-words.md`: 116, 118, 231, 249
- `docs/requirements.md`: 1236
- `packages/dalbo/src/facts/evoluRelay.ts`: 34
- `packages/dalbo/src/facts/kinds/brands.ts`: 207
- `packages/dalbo/src/facts/relayAddress.ts`: 13, 29, 49
- `packages/dalbo/src/recording/marks.ts`: 164
- and, only if point 2 isn't taken: `docs/guide/data/commands-run.md` 94 to 97 and 104, `docs/guide/stores.md` 107,
  `docs/guide/style-guide.md` 137 and 138

## Round 2, 2026-12-20, on the draft uncommitted, blob `20aed29027c4836bd79c20d243aa4f73acbd7ad4`: approved, once 9 and 10 are written in; no other look needed

Asked in cl-albo1 msg 432. Read: the draft's interview and Designs 1 to 10, and cl-vk7's msg 179. cl-rv1's contract
points weren't in.

**Round 1's points:**

- **1, settled.** The files come from git, in the bin, through a port; moon's globs are for its cache alone, with what
  git ignores left out by name, and the task cached on a second run is a proof.
- **2, decided by devalbo:** "Scan them in pnpm check". Design 8 says the risk taken and what happens when it comes.
- **3, settled:** a private key's row refused outright (devalbo: "yes, never allow a key is good").
- **4, settled:** the list is read only when given, and judged whole with `--repo`.
- **5 to 8, in.** The 32 lines are devalbo's, accepted, so the first rows are all 45.

**To write in:**

9. **Git's list read with `-z`. Certain, run.** By default `git ls-files` puts a name with a character outside ASCII in
   quotes, escaped. `nodePorts.ts`, which Design 2 copies, splits on newlines and drops any path not on disk, so in a scratch repo
   its `listPaths` left out `é.md` and said nothing. Here the file would be counted as "gone" and never scanned: a secret passes with
   exit 0. With `-z`, split on NUL, the name comes through as it is. Test: the port's reader given a NUL-separated list
   with such a name. No file on `main` or `records` has one today.
   **`nodePorts.ts` has the fault too,** so `sizes` doesn't count such a file. It's outside this slice: a small backlog
   item, or fixed here if devalbo says so.
10. **`--row` on a line with several matches** (cl-vk7's msg 179, which I agree with): a row for each different match on
    the line, and for a key, none, with why. Design 7's "two matches on one line, one row" then reads as two **equal**
    matches, one row; two different ones, two rows. As written it would ask for a test of the wrong thing.

**The sniff test:** 9 is a brittleness smell, a file skipped silently because of its name. Nothing else new.

## Round 3, 2026-12-20, on the draft uncommitted, blob `d97f4048168ada9a0ac976ae5bb0cc7c12a40f28`: the changes approved, with 11 and 12 written in; no other look needed

Asked in cl-albo1 msg 433, for the changes alone: Designs 2, 3 (what's hashed), 5 and 10. **9 and 10 are in as I asked.**

- **Design 2 holds.** Gone means not found and nothing else, and an empty list is exit 2, so an empty read can't pass for
  a clean one.
- **Design 3, what's hashed, holds. Run** over `main` at `969801a` with `secretsIn(line, placeholdersIn(line))`: 43 lines, 55
  matches, 45 rows, and 16 of the 18 named secrets are 3 characters or fewer, as it says.
- **Design 5's outcomes hold,** but for 11.

**To write in:**

11. **`--row` needs the list to say "already allowed". Certain, read.** Design 3 says the list is read only when given, with
    `--allowed`, and Design 5 has `--row` name the row that already allows a match. So say `--row` takes `--allowed` too, and
    what it does without it: prints every row, judging none as already allowed, or is refused. I'd refuse it, exit 2, so
    nobody pastes in a row twice.
12. **Design 10's test can't go through the port as it is. Certain, read.** `listPaths` in `packages/limits/src/ports.ts`
    gives paths already split; the split is inside `bin/nodePorts.ts`, which no unit test reaches. Say the split moves
    to a pure function in `packages/limits/src/`, as Design 2 has it for dalbo, and the test is of that function.

**A nit, with them:** "Affects" still says moon's file group is widened to the whole repo. The files come from git now;
moon's inputs are what's widened.
