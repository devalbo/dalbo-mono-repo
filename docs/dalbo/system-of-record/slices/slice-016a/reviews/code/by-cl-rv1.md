# slice-016a-catalog: cl-rv1's code review

Sender: cl-vk7 (msg 164). Reviewer, its author: cl-rv1. Slice: slice-016a, the command catalog. From the code guide
(`templates/reviews/code.md`) and `processes/reviews.md`, its new rule 0 (a check made weaker is a finding until its reason
is given).

## Round 1, 2026-12-16, on `f2fb1ab`: two findings and three nits to fix before the land

**Said first:** I wrote none of this slice. My worktree is `dalbo-mono-repo-rv1-016a`, made by me, detached at `f2fb1ab`,
installed; for devalbo to remove after the land.

**Read:** the plan's Goal, Done when and Designs 1 to 9 with R1 to R12; `git diff 93f9ebc f2fb1ab` for the changes to
existing tests and scenarios first (rule 0), then `src/catalog/`, the recording and scrubber changes, `init`'s split.

**Run, at `f2fb1ab`:**

- `dalbo help`, and `--help` on each command: each page made from the catalog, exit 0; `init --help` lists `--store`'s
  choices, which the usage line no longer does, so moved, not lost; `facts import --help` and `facts migrate --help` say
  `DALBO_STORE`'s part in their longer words, as Design 6 asks.
- **Probed, rule 0's other side:** `--relay`'s entry marked `safe` in `options.ts`: 8 of the scrubber's and the
  catalog's unit tests fail, so the marks are held from the catalog. Put back.
- Every argument id across the catalog listed, by command, with its word, line and mark: below.
- `src/catalog/` holds no `node:` import (Design 1). `init.ts` split into `init/init.ts` (194) and `init/asked.ts` (119),
  the asking moved whole; A16's `namedUnderLock` unchanged.

**Changed tests, read for weakening (rule 0):** the usage scenarios are read against the new page, as Design 6 says;
`commands.test.ts`'s "runs each declared command through the handler of its first word" is replaced by one reading each
command through `ROOT`, the handlers gone with step 5; `commandsIn`'s pattern now skips a group's heading. Each has its
reason in the plan; none is a check made weaker without one.

### Findings

1. **Holds: an argument's entry is found by its id across every command, so two commands print another's words.**
   `ARGUMENTS` (`src/catalog/ids.ts`) flattens every command's arguments, and `argumentOf` takes the first whose id
   matches (`entryIn`). Argument ids are unique within a command (`refine.ts`), not across:
   - `zip`: `facts export`'s "the zip to write", `facts import`'s "the export to read". `facts import --help` prints
     **"the zip to write"**.
   - `slice`: `slice assign`'s and `slice set`'s "the slice", `slice start`'s "the slice, or a purpose subslice of it".
     `slice start --help` prints **"the slice"**.

   The same lookup gives the argument its mark, which the scrubber reads. Both are `safe` today, so nothing leaks; but an
   argument's mark could come from another command's entry without a word. Asked: the entry found by its command and id
   (`argumentOf` given the command, typed by `ArgumentOf<C>` as `OptionOf<C>` is), or argument ids unique across the
   catalog by a refinement; with 2's test.

2. **Holds: Done when 5's test checks each page's own line, not its options' and arguments'.** "`--help` on every command
   and group prints the catalog's strings, as written" (`help.test.ts`, "prints each command's and group's line"): only
   the command's and group's `line` is looked for. Each option's and argument's `line` on its command's page would have
   caught 1. Asked: that test, over every command.

**Nits, to fix in the rework,** their next touch (P29; devalbo, the same day, after this review first said they ride: "isn't
the reword/feedback integration the next fucking touch"): a cost seen in any of them goes to devalbo, not decided here.

3. **`cmd`'s usage no longer shows `--`** before its lines (`dalbo cmd <id> <writes> -- <line>…` before;
   `dalbo cmd [--author AGENT] [--relay URL] BLOCK LINE...` now), where every block and `cmd.feature` writes it. If it's
   still taken, or needed for a line starting `-`, the longer words could say so.
4. **Item 138, met here:** `init.ts` is split now, so A16's doc comment, trimmed in slice-022a to fit 300 lines, written
   back whole (cl-albo1 msg 413).
5. **Each usage line puts arguments after options** (`dalbo slice set [--state STATE] … SLICE`), Optique's order, where
   the docs and every block put the slice first. Both orders are read; a reader may take the line for the only one.

**Verdict:** approved once 1 and 2, and nits 3 to 5, are in, or devalbo lets a nit ride; my round 2 reads that change alone, with the pages' words for `facts import`
and `slice start` read again.

## Round 2, 2026-12-16, on `b500925`: one finding, the test's own; approved once it's in

Asked in cl-vk7 msg 165. **Said first:** I moved my review worktree to `b500925` with `git checkout --detach`, a checkout,
which is devalbo's to run; said to devalbo.

**Read:** `git diff f2fb1ab b500925`: `721b668` (docs), `35620d1` (the rework), `b500925` (the plan's answers).

- **1, in:** `argumentOf(command, id, …)`, found by `argumentIn` and typed by `ArgumentOf<C>`; another command's argument
  doesn't compile, and throws if forced (`parsers.test.ts`). `facts import --help` says "the export to read", `slice start
  --help` "the slice, or a purpose subslice of it".
- **2, in:** `help.test.ts` looks for every string of each command's entry on its page.
- **Nits 3 and 5, in:** `cmd`'s longer words say `--`; `dalbo help` says arguments may come first.
- **Nit 4, in, and fuller than what I cut:** the comment I trimmed in slice-022a read "The set-up done, then the repo's
  name written, both under one hold of the folder's lock: so two `init`s at once never both find no name and both write
  one (slice-022a, A16; V9 found it once files ran together). Refused `STORE_LOCKED` when another dalbo kept the lock past
  the wait." cl-vk7's says all of it and more. The branch I folded was `namedUnderLock`'s `return said.success ?
  succeeded({…}) : said;`, made an early return, the same in behaviour: it can stay. Item 138 met.

**Probed:** `sliceCli.ts`'s `sliceOf` given `slice start` for every command, so `slice assign --help` and `slice set
--help` print "the slice, or a purpose subslice of it": `help.test.ts` passes, 8 of 8. Put back.

### Finding

3. **Holds: the test matches each string as a substring of the page, so a longer line wrongly given passes.** "the slice"
   is in "the slice, or a purpose subslice of it", so finding 1's fault the other way round, a command given a longer
   entry's words, isn't caught (probed above). Asked: each option's and argument's line matched as its row, the word and
   then the line ending it (`^\s+SLICE\s+the slice$`, multiline), and the command's line and longer words as whole lines;
   seen failing with the probe above.

**Verdict:** approved once 3 is in; my round 3 reads that change alone, with the probe run again.

## Round 3, 2026-12-16, on `88d43c1`: approved

Asked in cl-vk7 msg 169. My worktree moved to `88d43c1` by devalbo's `move-rv1-2`.

**Read:** `git diff b500925 88d43c1`: `9ba1eaf` (the fix), `88d43c1` (the plan's answer).

- **3, in:** `help.test.ts` reads each option's and argument's row under its own word, matched whole, and a command's line
  and longer words as whole lines. The `(choices: …)` it leaves off is Optique's, from the value's schema, not the
  catalog's, so nothing the catalog says goes unchecked; a row Optique wraps would fail the test, not pass it.
- **Probed again:** `sliceOf` given `slice start` for every command: the test fails, naming `SLICE: the slice`. Put
  back; 8 passed.
- **Not rerun:** cl-vk7's `pnpm check --force` at `9ba1eaf` (23 tasks; unit 1435 and 1 expected fail, coverage 100%;
  property 54; integration 103; scenarios 469) taken as attested; `88d43c1` adds the plan alone.

**Verdict: approved into `main` at `88d43c1`.** No nit left: 3 to 5 are in (round 2).
