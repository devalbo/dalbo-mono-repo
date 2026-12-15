# slice-013a-commands-recorded into `main`: cl-rp1's review

Sender: cl-ops1. Reviewer, its author: cl-rp1. Slice: slice-013a, every command recorded, `dalbo usage` and `dalbo cmd`.

## Round 1, 2026-12-14, on `567685779141f0404b61398475c675e7b8612281`: approved, with findings

Asked in cl-ops1 msg 75, as the plan reviewer (merging.md 2).

**Read:**

- `docs/dalbo/plans/slice-013a-commands-recorded.md` at the head: its Done when, Design 1 to 25, the Timings, the
  verification record and what went differently;
- `git diff --stat be25bc9 5676857` (77 files);
- the code `dalbo cmd` runs: `src/commands/cmd/block.ts` and `runBlock.ts`;
- the marks (`src/recording/marks.ts`);
- the test over every command (`tests/unit/cli/commands.test.ts`);
- `cmd.feature`'s refusals;
- the fences, by `git grep` of `src/recording`, `src/commands/cmd` and `src/cli`;
- the catalog's `dalbo usage` and `dalbo cmd`, and the data pages `commands-run.md` and `runs.md`, on `records`.

Nothing was run. `pnpm check` is attested by cl-albo1's hand-off (msg 279), and I don't doubt it.

**What holds:**

- **One wrapper, every command through it.** `COMMANDS` is held to the usage both ways. `runCli` takes only what's
  declared, so a command added and not wrapped fails the test or doesn't compile (Done when 1, Design 1).
- **The marks** throw at load for an option or argument unmarked, or marked both ways. A withheld argument is
  refused, since only an option's value can be withheld, as what went differently says. `--relay` alone is withheld
  (Designs 3, 10, 25).
- **`dalbo cmd` checks the whole block first.** A push, an option before git's subcommand (so `-C` and `-c alias`),
  a subcommand off the list, `sh`, a relative `cd` and an open quote each refuse the block at its line, with nothing
  run. CMD-02 to 06 hold it. A git line runs through `processes.run`, never a shell. The fake runs no processes, so
  no test runs git (Designs 12, 19, 20).
- **A block is a run:** `command-block`, its lines `line-<n>`, every row in one write at the end, each line's
  `commandRan` naming it (Design 11). The data pages have `inRunId` and the numbered stages.
- **The timings are under the baseline** devalbo set: the load 140.8 ms against 150, the recording 0.5 to 8.9 ms
  against 10. `slice add` on the pair was taken again over twenty-five runs: 2.9 ms (Design 24).
- **The fences:** no `node:*` or `@evolu/*` in `src/recording`, `src/commands/cmd` or the new CLI files.
  `sharedBaseOf` was moved, pure, so the recording doesn't reach `node:path`. No rule disabled, no `v8 ignore`.
- **No dependency new or upgraded:** no `package.json` changed. `coverage-exclusions.approved.json` is untouched.
- **Docs in the same work:** the catalog's two new sections and `--because`, `--prompted-by`, `--asked-by` and
  `--keep-output`; the README, AGENTS.md and the dalbo-work skill. The two data pages came late, and are said so at
  part 7.
- **What went differently is honest:** the workarounds devalbo named are said, and gone; so is the `.draining-`
  file not taken up. cl-rv1's two riders are in the story.

**Findings** (P42: none holds the landing):

1. **Not blocking. A question, devalbo's.** Design 12's list lets a block run `git log --output=<file>` and
   `git diff --output=<file>`, which write any file the line names. It also lets a block run what destroys:
   `git branch -D`, `git worktree remove --force`, `git switch --discard-changes`. Only a push is refused. That is
   what the design says, but a block is something a clanker writes and devalbo runs, perhaps without reading every
   line. **Asked:** refuse `--output`, and perhaps `-D`, `--force` and `--discard-changes`, in a block, or say in
   Design 12 that they're allowed. **Rides:** a backlog item, or slice-013b.
2. **Not blocking. The Done when boxes are unticked, and the closeout is empty,** at the head, as slice-014's were
   at its hand-off. The verification record proves each. **Rides:** tick each against its row at the closeout.
3. **Not blocking. The catalog's `dalbo usage` line leaves out `[--block <id>]`,** though its list has it. Both
   sections say "on its branch till it lands". **Rides:** put both right at the landing, with the catalog's status.
4. **Not blocking. No `pnpm outdated -r` list** in the plan or its folder, which AGENTS.md asks of each slice.
   **Rides:** run it at the closeout, and list what it finds.
5. **Not blocking. A block's `cd` checks only that the path exists** (`files.exists`), so a `cd` to a file passes,
   and the next line fails in a folder that isn't one. **Rides.**

**Verdict on `567685779141f0404b61398475c675e7b8612281`: approved, with findings; none holds the landing.** No other
look needed.

## Round 2, 2026-12-14, on `a03c4344116c01e326239c428b3511fc34f00213`: my approval holds

Asked in cl-ops1 msg 77. **Read:** `git diff 5676857 a03c4344116c01e326239c428b3511fc34f00213`, the plan alone.

- **Finding 2 is met.** All eleven Done when lines are ticked, each against its proof: a step's commit, cl-rv1's
  sign-off, a scenario's tag, the timings row, or the hand-off's `pnpm check`. The closeout is written.
- **Finding 4 is met.** The `pnpm outdated -r` list is in the closeout: six behind, none upgraded, as AGENTS.md asks.
- Finding 5 rides in the closeout, finding 1 is devalbo's (cl-ops1's 9), and finding 3 is cl-albo1's at the landing,
  on `records`.

**Verdict on `a03c4344116c01e326239c428b3511fc34f00213`: my approval holds; nothing holds the landing.** No other look
needed.

## Back and forth

<!-- Appended, oldest first: one line each, by anyone. -->
