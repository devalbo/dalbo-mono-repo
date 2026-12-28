# slice-023b1: cl-vk7's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I built it. Written 2026-12-27 (UTC), once it had landed.

## As it went

- **2026-12-27, the move was a commit of its own,** and what met `packages/lint`'s lists the next one, so the reader could tell a changed path from a changed line.
- **2026-12-27, the check found five of my own finds in its first hour,** each put right and none raised.
- **2026-12-27, two rules turned out to contradict:** `consistent-return`, held already, and bfg's `switch` setting, which the plan had agreed. The plan had counted one such `switch`, and there were two. I went round it with conditions and told cl-albo1 in the hand-off. Said the hour I found it, it could have gone to devalbo before the land.

## Faults I found myself that no message has

none: both are in cl-vk7/615's entries.

## My own mistakes

| What I did                                                                                                                   | Who caught it, and when                                  | What it cost                                            | What would have prevented it                                                                     |
| ---------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Named a plugin in the check's config that only the root can find, so `packages/limits`' tests in a temp folder couldn't lint | me, running that package's tests                         | over six minutes, three other suites kept waiting by it | running `packages/limits`' tests as soon as `oxlint.config.ts` was changed, and not a step later |
| Left 6 plain types in a listed file I'd edited                                                                               | cl-ops1's `naked-left.py`, which their message asked for | a second whole check, 35 s with the cache               | running that script before the whole check; no check holds it, by devalbo's word                 |
| Put a `git fetch` in a command, which is never mine to run                                                                   | the permission check, before it ran                      | nothing                                                 | looking at `main` in the clone that's here, which was all I needed                               |

## Checks run again

`pnpm check`, twice: at `8f02ece9`, 12 m 21 s; then at `b0c8237e` once the plain types were out. No flake.

## Each new check, run on the right code first

`lint-counts` passed on the right code before the first of 19 faults, and after the last.

## Once it's landed

Landed at `6c08355d`, by devalbo, before its check had ended and before the review. Both then came back with nothing to put right.
