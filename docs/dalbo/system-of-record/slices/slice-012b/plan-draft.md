# slice-NNN: one reading of a command's words, and slice-013a's riders

Branch `slice-NNN-<short>`. Built by cl-vk7, signing as `cl-vk7`. Decided by devalbo.

Affects: `packages/dalbo`: recording, then commands, then cli.

**State: drafted 2026-12-14 by cl-albo1, not approved yet.**

## Why this slice

dalbo reads a command line twice: once with Optique, and once by itself, to keep the run's `commandRan`. The two can disagree,
and some of what dalbo knows of Optique is its wording, copied. The review against Optique's own skill found both
(`slices/slice-012/optique-review.md` on `records`, findings 2 to 6). With them, item 94: slice-013a's three riders, in the
same folders. It's maintenance: what a command does and prints stays as it is, but for `relay --port`. slice-012a, which
keeps secrets out of what's recorded, stands on it.

## Interview

| When       | Asked                                              | Answered, in their words                                                                                                                                                                                         | Leads to                              |
| ---------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| 2026-12-14 | What else goes in?                                 | "Item 94's fixes (Recommended)", "--help on each command"                                                                                                                                                        | Designs 6 and 7                       |
| 2026-12-14 | Halves?                                            | "other stuff is more maintenance-y and we have regression coverage, so we are just trying to do that as cleanly as feasible without too much ceremony"                                                           | Design 8                              |
| 2026-12-14 | Cut by subject, this first?                        | "i'm more focused on clean code and comprehensible/streamlined/reasonable process", then "i believe doing things clean and well compounds, so any slowdowns early are outweighed by maintenance and future work" | this slice                            |
| 2026-12-14 | (of `--help` as a slice of its own)                | "why is --help its own thing... i thought it would be auto-generated from optique", then "the help should really come from the command catalog, anyway"                                                          | Design 7, left to the catalog's slice |
| 2026-12-11 | START-25, a start given neither a plan nor a title | "go with A, the parser's default"                                                                                                                                                                                | Design 4: its words stay              |

## Goal

One reading of a command's words, the same as Optique's, in code with one place for each thing it knows.

## Done when

- [ ] What's kept of a command is what Optique read, word for word by `consumed`, and reads back to the same values, for every command in `COMMANDS`, `--` and values that begin with `--` among what's generated, withheld values aside: the property test.
- [ ] A command taking a kind of term the marks don't know refuses to load: a test with `passThrough()`.
- [ ] Every option and argument that can refuse a value refuses it as `VALUE_INVALID`: a test over `COMMANDS`.
- [ ] START-25's words are the parser's own: a test comparing them with what Optique says.
- [ ] `relay --port` refuses `0x50`, `1e3` and `" 80 "`, in dalbo's words: a scenario.
- [ ] Item 94's three, each with a test that fails on `main` today.
- [ ] Every other scenario passes unchanged.
- [ ] The docs brought up to date in the same commits: the data page, the README, the catalog.
- [ ] Reviewed by cl-rv1 at its head and approved; `pnpm check` passes, coverage 100%.

## Design and contracts

1. **One reading of ours, held to Optique's.** Both `commandTyped` and `resolvedToCommand` come from one reader in
   `recording/typed.ts`, which knows `--` and takes the word after an option that takes a value as its value, whatever it
   is. So `--note --relay --owner devalbo` keeps `--owner devalbo`. `resolvedToCommand` has `--` before its positionals
   when one begins with `-`.

   **Why a reader at all,** against the skill's "Do not hand-write argument scanners around Optique parsers": a command
   Optique refused has no whole trace of which words went where, and it's recorded all the same (run by cl-rp1 on 1.4.0). For
   one it read, a wrapped parser can see it (`ParserResult.consumed`), and the property test holds our reader to that, word
   for word, not only to the values read back. The test alone uses it: its entries are marked `@internal`.

   What's withheld, and the word for it, `<withheld>`, stay as they are: slice-012a changes them.

2. **A term the marks don't know throws.** `wordsOf` and the reader's `optionTerms` share one walk over a usage, which
   gives nothing for `command`, `literal` and `ellipsis`, and throws for `passthrough` and any kind to come.
3. **A refused value is dalbo's message from the start.** dalbo's own `option` and `argument`, beside `value()` in
   `cli/args.ts`, give Optique `errors.invalidValue`, so the whole message, the option's name in it, is built there;
   `sayUnread` knows it by that, not by Optique's `": "`. Every command uses them. What's printed doesn't change. (Run by
   cl-albo1: the hook replaces the whole message, for an option and an argument both.)
4. **START-25 stays as it is,** the parser's words printed by `runStart` (devalbo, 2026-12-11), with a test that they're what
   Optique says, so an upgrade that changes them is seen.
5. **The port is read as digits,** 1 to 65535, then made a number, through dalbo's `value()`, refused as "a port is a whole
   number from 1 to 65535". Not Optique's `integer()`, whose words are its own and whose number isn't branded.
6. **Item 94's three:** a run killed mid-drain strands its own author's pending rows at most, and the next run picks them up;
   `usage` counts a block's git lines as git's, not under "(not a command)"; `cmd` stops at a `cd` to what isn't a folder, when it
   comes to that line, since an earlier line may be what makes it (`git worktree add`, then `cd`).
7. **No `--help` here.** It comes from the command catalog (devalbo: "the help should really come from the command catalog,
   anyway"; item 49), the slice after slice-012a: the catalog has each command's and option's line, Optique makes the page.
   Descriptions written into the parser here would only be moved there.
8. **No halves:** maintenance the tests cover (planning.md, Exceptions). Built by cl-vk7, reviewed by cl-rv1.
9. **pnpm's own `.claude/skills/.gitignore` committed:** since `3643c9a` an install links Optique's skill there and writes
   this file, which ignores the link but isn't ignored itself, so every worktree shows it as untracked.

## Implementation steps

1. The one walk over a usage (Design 2); pnpm's ignore file (9).
2. The one reader, its property test over every command (Design 1).
3. The refused value and START-25's test (Designs 3 and 4).
4. The port (Design 5).
5. Item 94's three, a commit each (Design 6).
6. The docs review, the closeout.

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, every package.

### 2. The scenarios

New: `relay --port 0x50` refused; a block stopped at its `cd` to a file. Every scenario there now passes unchanged.

The slice's commands, case by case, as scenarios in [their contracts](../features/README.md): the
tags this slice adds or changes (`@START-07`), and what each shows. `pnpm check` runs them.

Running them by hand is never required, and allowed (devalbo, 2026-12-10: "Never required,
allowed"): a reader pastes a scenario's commands and reads each `Then` under them, in a store of
its own (`DALBO_STORE_DIR`), with `DALBO_AUTHOR` set and `DALBO_STORE` unset, and, when git is touched, a scratch clone, so the real repo and store
get none of its facts or branches.

## Timings

The recording's own cost, `DALBO_TIMINGS=1` before and after, within slice-013a's Design 24 (10 ms).

## Verification record

One row per step: its commit, what was run, what came back.

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

Filled in as the work goes: a requirement realized or a shortcoming discovered, why, and what was
learned. Never the plan rewritten.

## Closeout

Filled in when the slice ends, landed or not, and committed as the branch's last commit: each
"Done when" criterion ticked against its proof (or finished, or moved to a named follow-up), the
branch and its commits, the final `pnpm check`, the validation, changes from the plan, the merge,
the landing, every fact about the slice from the store, the docs review, and what's left (which
becomes subslices).

## Retro

Written at the closeout: what went well, what didn't, and what to do differently next time.

## Review

The reviewers' reports, their answers, the last round, and the maintainer's answer to each finding
(a fix, an amendment or a follow-up subslice), verbatim and dated, as
[the reviewers' briefs](../review-briefs.md) have them. A slice not reviewed on its own says so
here, and where its work was reviewed (with its parent, say).

## The story so far

- **2026-12-14:** Drafted by cl-albo1, cut from slice-012a and the Optique review, devalbo's interview carried over.
- **2026-12-14:** Added by devalbo, slice-012b, `EBKEdC2J`.
- **Next:** cl-rp1's review, devalbo's approval.
