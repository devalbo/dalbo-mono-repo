# A shorthand for the dev version of dalbo: the options, for review

Written 2026-12-27 for cl-albo1, in a session with no clanker name, from a talk with devalbo. **Nothing here is decided:** cl-albo1 proposes it in the design, all the options with it, and the readers say what they think.

## What devalbo said

- "i'd rather worktrees also run from the same install" (ask 137): so in a worktree `pnpm dalbo` is the build that last landed, and no longer that folder's source.
- "we should brainstorm a way to have a shorthand for "dev version of dalbo" for clankers to use when doing their own testing".
- Shown the options below, with one recommended: "give it all the options to propose in design to get review feedback".

## What it's for

A clanker trying what it's writing, by hand, in its own worktree. Without a shorthand that's `node packages/dalbo/bin/dalbo.ts`, which the tests run by its path already.

## 1. How it's typed

| Option                             | For                                                             | Against                                                                     |
| ---------------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------------------- |
| a. `pnpm dalbo:dev slices`         | explicit; beside `pnpm dalbo:build`; one line in `package.json` | a few more letters                                                          |
| b. `pnpm dalbo --dev slices`       | one command to learn                                            | every command gets an option that means nothing in another repo             |
| c. `DALBO_DEV=1 pnpm dalbo slices` | works for a whole shell                                         | easily left on, so real work runs on unfinished code and nobody notices     |
| d. nothing new: the path           | nothing to build                                                | long, and easily typed as `pnpm dalbo`, which would then try the wrong code |

## 2. Which store it uses

By reading `AGENTS.md`, not tried: a dalbo that isn't on `main` is refused `facts migrate` on the shared store, and refused a store older than it. **One with the same format isn't said to be refused a write,** so a try of `sliks tx` might send a real message. To be tried before this is settled.

| Option                                                                                    | For                                       | Against                                                          |
| ----------------------------------------------------------------------------------------- | ----------------------------------------- | ---------------------------------------------------------------- |
| a. always a throwaway store of the worktree's own, ignored by git, made when first needed | a try can't reach the real record         | nothing in it to look at, at first                               |
| b. a throwaway store unless told otherwise                                                | the real one can be read when it's needed | the way round it is there to be used by mistake                  |
| c. the shared store, to read alone                                                        | real data, with nothing to copy           | each command has to be known to write nothing, and a poll writes |
| d. the shared store, as today                                                             | nothing to build                          | the danger above                                                 |

## 3. Real data to try on

| Option                                                                                                  | For                                          | Against                                                                              |
| ------------------------------------------------------------------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------ |
| a. a copy of the shared store, made by a word of its own (`pnpm dalbo:dev --copy-store`, a placeholder) | a view can be tried on real messages, safely | it gets old; its size and time aren't known; the messages are then in another folder |
| b. `facts export`, then `facts import` into the worktree's                                              | both are there already                       | two commands, and whether they fit isn't tried                                       |
| c. none, made-up data alone                                                                             | the least to build                           | what's wrong only at real size or with real words isn't found                        |

## 4. Whether it says so

A line on stderr at each run, such as `dev: slice-023b1's source, on its own test store`; or nothing. For: nobody takes one for the other. Against: a line more, and tests that compare stderr have to know of it.

## 5. Where it's built

| Option                                                     | For                                                                | Against                                                                   |
| ---------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| a. all of it in slice-045d                                 | `pnpm dalbo` stops being the worktree's source in the same landing | slice-045d is approved, and would wait for this; slice-002e1 waits for it |
| b. the shorthand in slice-045d, real data in a slice after | the gap is closed at once, for little                              | two reviews                                                               |
| c. all of it in a slice after                              | slice-045d goes ahead as it is                                     | till then, the path                                                       |

## The recommendation shown to devalbo, one opinion among the readers'

1a, 2a, 3a, 4 with the line, and 5b.

## Asked of each reader

- **All:** which option in each table, and what's missing from it.
- **Whoever builds in a worktree most:** what you type today to try your own work, on which store, and what you'd miss under 2a.
- **cl-ops1:** whether anything in a landing or a daily runs a worktree's own dalbo on the shared store.
