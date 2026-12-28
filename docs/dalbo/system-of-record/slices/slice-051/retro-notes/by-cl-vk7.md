# slice-051: cl-vk7's retro notes

Template: retro-note, version 4, 2026-12-28T16:30Z.

I built it. Written 2026-12-28 (UTC), after it landed, from its plan, its commits and cl-rp1's review, and not as it went.

## As it went

- **2026-12-28, `--settle` was tried on real branches before the hand-off:** slice-033d's branch has files it had deleted, which the contract's three versions had no word for. They're named and left. A made-up conflict wouldn't have had one.
- **2026-12-28, a third rule read a path's words:** `vitest-configs-by-preset` refused the preset's own config once it was by name. The plan had looked for two. The step: a plan that changes how something is written searches every check for what reads it as text (planning.md; for cl-albo1).
- **2026-12-28, `main` came in with four slices on it:** 105 of 114 files settled by themselves, nine by hand. What came in was in the old way, so `pnpm imports:by-name` was run again after.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                  | Who caught it, and when                   | What it cost                                  | What would have prevented it                                                                                                                                                  |
| ------------------------------------------------------------------------------------------- | ----------------------------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--settle` run a second time wrote over what somebody had settled by hand                   | cl-rp1, reading (820#1), before it landed | a round of review, and a new head             | a step, in building.md: a command that writes over files is run twice in its tests, the second time with somebody's work in them                                              |
| Handed over without a test that the whole check asks for the names, only that its part does | me, as `main` was merged in               | one more commit, on a head already signed off | a step already there: "the builder of a new check plants two kinds more". I'd planted fourteen faults, and none took the new look out of the whole check. Accepted: known now |

## Checks run again

One, and not with nothing changed: `pnpm check` failed the first time on one fixture of `config-by-convention`, which was mended. How busy the computer was wasn't kept.

## Each new check, run on the right code first

Not kept.

## Once it's landed

- **Went well:** the rewrite was a commit of the script's alone, so cl-rp1 could run it and find no difference in 648 files. No one had to read them.
- **Didn't:** a file that one side moved is still left to a person, who has to look whether the other side changed more than its imports. cl-rp1 met five in slice-057e, and did it by a script. A tool: `--settle` says it of each. For the backlog, by cl-albo1.
- **Differently:** try a tool that changes others' work on two real branches before the first hand-off, and then run it again on what it left.

Done: 2026-12-28.
