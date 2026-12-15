# slice-012b-command-words into `main`: cl-rp1's review

Sender: cl-ops1. Reviewer, its author: cl-rp1. Slice: slice-012b, one reading of a command's words, and slice-013a's riders.

## Round 1, 2026-12-15, on `4e0aa3604c0a2eef2a70174e9e71b7bd1e0365dd`: approved, with findings, none holding

Asked in cl-ops1 msg 104, as the plan reviewer into `main` (merging.md 2).

**Said first:** I reviewed this slice's design, two rounds (msgs 71 and 73). I didn't write its implementation plan or
read cl-rv1's code review, so rule 5 holds as cl-ops1 said. My worktree wasn't put at the head yet (`review-ops1-7` not
run when I read), so I read the head from git's objects, and ran it from a copy made with `git archive`. Dependencies are
unchanged, so I used `main`'s `node_modules`. The copy was in my scratch folder, with no store, and deleted after.

**Risk: medium,** as cl-ops1 read it. Every command's kept words now come from one reader. cl-rv1's three rounds hold
the withheld values, and the property test holds the reader to Optique.

**Read:** the plan at the head, whole; `git diff main...4e0aa36` for `src/` (`reader.ts`, `typed.ts`, `pending.ts`,
`args.ts`, `relayAddress.ts`, `runBlock.ts`, the ports and Node's adapter), the README, AGENTS.md, the template and
`.claude/skills/.gitignore`; my design review's 1 to 12 against them.

**Run, at the head, in the copy:**

- the unit tests of `recording`, `adapters`, `values.test.ts` and `runBlock.test.ts`, without coverage: 17 files,
  173 passed;
- the property test `readerFollowsOptique.test.ts`: 14 passed;
- `typedOf` over ten cases of my own. `--relay`'s value was withheld in every case that should withhold it: after
  `--note`, after `--`, `--relay=` after `--`, `--relay -x`, and inside a block's quoted line. In a command that was
  read, `--note --relay --owner devalbo` keeps `--owner devalbo`. A lone `-` and a trailing `--relay` threw nothing.

**Checked in git:**

- the only `node:` import added is in `adapters/node.ts`, and no `@evolu` import was added;
- no test runs git. `node.test.ts` starts `node -e ""` once, through `spawnSync`, for a process id that's gone; it's
  the adapter's own test of `running`;
- 23 commits, none with a body;
- `git merge-tree` into `main` (`a94eb70`) is clean;
- no `package.json` or lockfile changed.

**What holds:**

- **Design 1, the type is as written,** and `unread` passes the named command's options (`namedIn`). The plan's What
  went differently says where the reader departs from Optique: a word with a dash that a read command has no option
  for is taken as an argument, as Optique took it. That's the reader following Optique, as Design 1 asks.
- **My 2:** `resolvedOf` puts the options first, then `--`, when a positional begins with a dash.
- **My 3 and cl-albo1's msg 344:** in words not read, `--relay` waits for its value whatever came before it, after
  `--` too.
- **My 4 and 12:** each drain is named `.draining-<pid>-<random>`. A drain whose process is gone is moved to the taker's
  own name before it's read, so of two takers one wins and the other's rename fails quietly. The taker keeps its own
  author's rows and puts the rest back. `withPending` keeps each id once. A drain this run took in but never settled
  is named for this run, so the next run takes it in once this one is gone.
- **Design 3:** dalbo's refusals are known by a `WeakSet` of the messages built, not by their words.
- **Design 10:** the address's refusal names the written form only after a login, fragment or port 0 is refused,
  since the form would print a login back. A refused run keeps no output (`--keep-output` isn't read in words that
  weren't read), so that text isn't recorded either.
- **Step 0:** `sliceCli.ts` was split by subject before it grew, with `relay` moved to its own file. What went
  differently says what was split and why.
- **The docs:** the package's README and the features' README are on the branch. On `records`, the catalog was
  committed at `2b5b318`. `data/commands-run.md` and `stores.md` are changed and not committed yet, for devalbo's
  checkpoint.

**Findings, none holding:**

1. **No `pnpm outdated -r` in the plan. Certain, from the plan's text.** AGENTS.md: "Each slice looks for what's out of
   date (`pnpm outdated -r`) and lists it". It's the same as my slice-003a3 finding 1. No dependency changed, so
   nothing here rests on it. It's a line for cl-ops1's candidate or the closeout, or a note that it wasn't run.
2. **AGENTS.md and the template ride on this branch,** from `1c76aeb`: "Read your own; ask for what's another's", the
   closeout after the land, and step 0. **Question:** they're devalbo's rules, not this slice's design, and the plan
   doesn't name them. Is landing them with slice-012b what devalbo wants? If so, a line in `landing.md` saying so would
   be enough. `git merge-tree` shows they don't clash with `a94eb70`'s AGENTS.md.
3. **For slice-012a, which builds next in the same folders. Certain, counted at the head:**
   - `src/cli/` and `src/adapters/` are at 12 entries, and `src/recording/` is at 11;
   - `tests/integration/commandsRecorded.test.ts` is at 299 lines, `tests/helpers/fakeContext.ts` at 288,
     `node.test.ts` at 287, `sliceCli.ts` at 282 and `ports.ts` at 281.

   slice-012a's step 0 should split whichever of these it adds to, as this slice did.

4. **An older dalbo's drain can be taken while that older run is still live. Likely, from the code; I didn't run it.**
   A `.draining-<uuid>` whose uuid starts with eight digits is read as a pid. No macOS pid has eight digits, so that pid
   is never running, and the drain is taken at once, not only when it's left behind. If the older run is between its
   rename and its read, its read fails. If it has already read, rows are put back twice, which is harmless by id. This
   needs an older dalbo running beside this one, a 1 in 40 uuid, and a microsecond window, and it ends once everyone
   runs `main`'s dalbo after the land. A line in What went differently would cover it; no change is asked.
5. **`stores.md` line 105 says "on slice-012b's branch until it lands".** That line needs changing after the land, at
   the closeout.

**Verdict:** approved into `main` at `4e0aa3604c0a2eef2a70174e9e71b7bd1e0365dd`. 1 to 5 can ride. 2 is a question for
devalbo, and doesn't block.
