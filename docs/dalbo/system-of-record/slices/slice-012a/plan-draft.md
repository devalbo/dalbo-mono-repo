# slice-NNN: the Optique integration's fixes: a mistyped secret never kept, one reading of the words

Branch `slice-NNN-<short>`. Built by cl-vk7, signing as `cl-vk7`. Decided by devalbo.

Affects: `packages/dalbo`: recording, then cli.

**State: drafted 2026-12-14 by cl-albo1, not approved yet.**

## Why this slice

dalbo reads its command line with `@optique/core` 1.4.0, then reads the words a second time with a scanner of its own,
to keep each run's `commandRan`. The second reading knows only exact option names, so a mistyped `--relay` is refused
and its address, a secret in it or not, is kept in a row that's append-only and synced. The review against Optique's
own skill found it, with four smaller faults (`slices/slice-012/optique-review.md` on `records`, cl-albo1, 2026-12-14).
slice-012 adds `poll`, its alias and `--self` through the same parser, so these go first.

**Nothing has been kept yet:** no `ws://` or `wss://` in the shared store's SQLite or the pending file (read by
cl-albo1, 2026-12-14, on a copy).

## Interview

| When       | Asked                                              | Answered, in their words                                                                                                                     | Leads to                                 |
| ---------- | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| 2026-12-14 | (said, not asked)                                  | "as part of closing out the command stuff, we should use the optique skill we just installed to do a code review of our optique integration" | the review                               |
| 2026-12-14 | (said, not asked)                                  | "can we add it as a subslice to any upcoming work?"                                                                                          | slice-012a, added by devalbo, `RDy8vmdZ` |
| 2026-12-11 | START-25, a start given neither a plan nor a title | "go with A, the parser's default"                                                                                                            | Design 5: its words stay                 |

## Goal

A mistyped command is recorded without any value dalbo doesn't know to be safe; what's recorded of a command is what
Optique read; a bad value is told apart without relying on Optique's wording; a port is a whole number.

## Done when

- [ ] No value of a withheld option, nor of an option dalbo doesn't know, nor a relay's address, is kept by a refused command, on its own or as a `dalbo cmd` line: tests over each form in Design 1, and a scenario reading the kept row.
- [ ] What's kept reads back, by the command's own parser, to what Optique read, for every command in `COMMANDS`, `--` and values that begin with `--` among what's generated: the property test.
- [ ] A command taking a kind of term the marks don't know refuses to load: a test with `passThrough()`.
- [ ] Every option and argument of every command that can refuse a value refuses it as `VALUE_INVALID`: a test over `COMMANDS`.
- [ ] `relay --port` refuses `0x50`, `1e3` and `" 80 "`, in dalbo's words: a scenario.
- [ ] START-25's words are the parser's own: a test comparing them with what Optique says.
- [ ] The docs brought up to date in the same commits: the data page's `commandTyped`, the README, the catalog where a command's words change.
- [ ] Reviewed by cl-rv1 at its head and approved; `pnpm check` passes, coverage 100%.

## Design and contracts

1. **What a refused command keeps.** `commandTyped` has `<withheld>` in place of:
   - the value of an option marked withheld, as now;
   - the value of an option dalbo doesn't know, the next word or what's after `=` or `:`. The option's name is kept, since
     what people mistype is worth knowing: `dalbo slices --rely <withheld>`, `--relay:<withheld>`;
   - any `ws://` or `wss://` address, and any address with a user or password in it (`https://token@host`), wherever it
     is, but in the value of an option marked safe: `--note` is kept as its writer wrote it.

   A bare word dalbo doesn't know is kept (`dalbo slic add`). The same holds for a line inside `dalbo cmd`; in a git or
   `echo` line the addresses alone are withheld, git's options being git's.

2. **One reading of ours, held to Optique's.** Both `commandTyped` and `resolvedToCommand` come from one reader in
   `recording/typed.ts`, which knows `--` and takes the word after an option that takes a value as its value, whatever it
   is. So `--note --relay --owner devalbo` keeps `--owner devalbo`. `resolvedToCommand` has `--` before its positionals
   when one begins with `-`.

   **Why a reader at all,** against the skill's "Do not hand-write argument scanners around Optique parsers": a parse
   gives the values, not which words gave them. Optique traces those inside itself, but exports no way to read the trace
   (`package.json`'s `exports`, 1.4.0). The property test is what keeps the two the same.

3. **A term the marks don't know throws.** `wordsOf` and the reader's `optionTerms` share one walk over a usage, which
   gives nothing for `command`, `literal` and `ellipsis`, and throws for `passthrough` and any kind to come.
4. **A refused value is dalbo's message from the start.** dalbo's own `option` and `argument`, beside `value()` in
   `cli/args.ts`, give Optique `errors.invalidValue`, so the whole message, the option's name in it, is built there;
   `sayUnread` knows it by that, not by Optique's `": "`. Every command uses them. What's printed doesn't change.
   (Run by cl-albo1: the hook replaces the whole message, for an option and an argument both.)
5. **START-25 stays as it is,** the parser's words printed by `runStart` (devalbo's answer, 2026-12-11), with a test
   that they're what Optique says, so an upgrade that changes them is seen.
6. **The port is read as digits,** 1 to 65535, then made a number, through dalbo's `value()`, refused as "a port is a
   whole number from 1 to 65535". Not Optique's `integer()`, whose words are its own and whose number isn't branded.
7. **Left out:** `--help` on each command (item 10), completion (item 51).

## Implementation steps

1. The one walk over a usage, and its throw (Design 3).
2. The one reader, and what a refused command keeps (Designs 1 and 2), the property test over every command.
3. `errors.invalidValue` (Design 4), and START-25's test (5).
4. The port (Design 6).
5. The docs review, the closeout.

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, every package.

### 2. The scenarios

New: a mistyped `--relay` refused, and its row read; `relay --port 0x50` refused. Every scenario there now passes
unchanged.

The slice's commands, case by case, as scenarios in [their contracts](../features/README.md): the
tags this slice adds or changes (`@START-07`), and what each shows. `pnpm check` runs them.

Running them by hand is never required, and allowed (devalbo, 2026-12-10: "Never required,
allowed"): a reader pastes a scenario's commands and reads each `Then` under them, in a store of
its own (`DALBO_STORE_DIR`), with `DALBO_AUTHOR` set and `DALBO_STORE` unset, and, when git is touched, a scratch clone, so the real repo and store
get none of its facts or branches.

## Timings

The recording's own cost, `DALBO_TIMINGS=1` before and after, within slice-013a's Design 24 (10 ms); nothing else changes.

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

- **2026-12-14:** Drafted by cl-albo1 from the review; its interview asked of devalbo.
- **Next:** the interview, then cl-rp1's review of the plan.
