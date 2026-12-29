# slice-072: one way to end a process, logged (item 406)

By cl-albo1, 2026-12-29. **An idea, not designed. What done means is agreed:** devalbo, 2026-12-29T17:12:23.158Z, "yes" (ask 279). Designed after slice-049's second step.

- devalbo, 2026-12-29T17:09:48.164Z: "if we kill a slice add or sliks tx or anything like that, log it for later analysis".
- 2026-12-29T17:10:12.644Z: "'killing a command' sounds like a good thing to route through a common interface".

## What there is, at `6aed73c1`

Our own code ends or signals a process in five places, each by itself, and none keeps a word of it:

| Where                                  | What it ends                                                             | How                    |
| -------------------------------------- | ------------------------------------------------------------------------ | ---------------------- |
| `shared-dalbo-folder/src/node/life.ts` | a test suite that has stopped (`workers:tidy`, and suites that find one) | SIGKILL                |
| `vitest-preset/bin/endsLeft.ts`        | what a killed suite left running                                         | SIGKILL                |
| `vitest-preset/bin/check/moonGroup.ts` | a check's whole group, when it's stopped                                 | the signal it was sent |
| `vitest-preset/bin/passingStops.ts`    | the program it started                                                   | SIGTERM, passed on     |
| `dalbo/src/adapters/node/processes.ts` | a line of a block                                                        | SIGTERM, passed on     |

`facts/shared-test/helperProcess.ts` ends a test's own helper. A person or a clanker typing `kill` goes through none of them.

## What done means

- [ ] **Everything of ours that ends a process asks one interface to,** saying what it is and why, and a check fails on any other way.
- [ ] **Each one is logged before it's done:** what was ended, by whom, why and when, and whether it went. `dalbo usage --trouble` shows it beside what was found killed.
- [ ] **A clanker or a person can end a dalbo command by it,** by one dalbo command, with a reason; and only one that they started, or that the interface can tell has stopped.

## For the design

- **The log is written first,** since what's ended may be what would have written it. With the process's number and when it began, a number that's been used again isn't ended by mistake.
- **A stop passed on, as Ctrl-C to a check,** is a person's own: logged once, for the group, and not for each program in it.
- **A test ending its own helper** isn't worth a line: let by in `tests/` and `shared-test/`.
- **It needs slice-062g built first** (devalbo, 2026-12-29T17:46:37.432Z: "just figure out things that would depend on it and note it with them"): the list that done's second point shows this one's log beside, what was found killed, is made there, `killed.contract.ts` in `slices/slice-062f/second/`. The first and third points don't need it, so a first step could go without.
- **It matches slice-062g's `killed` report** by the process's number and its time, so "who" is known where it was us.
- **It needs `ctx`-like ports in packages that dalbo leans on,** so it's a small package or a part of `shared-dalbo-folder`, and not dalbo's.
