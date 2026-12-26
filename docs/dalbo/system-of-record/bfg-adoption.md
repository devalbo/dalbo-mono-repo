# bfg-mono-repo on dalbo, for its slices: what has to land

Asked by devalbo, 2026-12-26: "do we have a list of slices/subslices that need to be completed to use externally delivered version of dalbo in bfg monorepo for project/slice management?" There was none: the parts were in slice-002e, backlog items 42, 264 and 271, and [bfg's own answer](bfg-tooling.md). Kept by cl-albo1. bfg's checks aren't here: they're backlog item 287's.

**In order.** Each stage is of use to bfg by itself.

## 1. bfg installs dalbo, and keeps its slices, roadmap and messages in it

| What                                                                            | Where               | Stands                                                                            |
| ------------------------------------------------------------------------------- | ------------------- | --------------------------------------------------------------------------------- |
| a dalbo built to run outside this repo, that says which build it is             | slice-045b          | landed                                                                            |
| another repo installs it by git address, and takes a newer one with one command | slice-002e, part 1  | tried 2026-12-24 (UTC), and it worked, from a repo on the same disk; not designed |
| a repo already under way brought in: its people, its records branch, `/dalbo`   | backlog item 42     | `dalbo init` makes the store alone; no slice for the rest                         |
| bfg's slices keep their own numbers, which are past 424                         | nowhere before this | `slice add` takes no number and no slice is brought in; no slice                  |

**Not tried:** a second computer installing it, where this repo is private.

**Has to be there already, and bfg has both:** a pnpm workspace, and Node 26. **Has to be made:** a branch named `records`, the one name `records checkpoint` commits on.

## 2. bfg drops its own hand-off, review, candidate and land

| What                                                                                            | Where               | Stands                                                            |
| ----------------------------------------------------------------------------------------------- | ------------------- | ----------------------------------------------------------------- |
| messages that say what they do, which the next two read                                         | slices 035b to 035d | approved 2026-12-23; to be read against `main` and approved again |
| approvals by command                                                                            | slice-002c          | approved; waits for slice-035                                     |
| hand-offs and reviews by command, held to an exact head                                         | slice-003b          | approved; waits for slice-035                                     |
| candidate and land by command                                                                   | slice-003c          | not designed                                                      |
| bfg's own check command and dailies parts given to dalbo; a second try running only what failed | backlog item 271    | no slice                                                          |
| both side by side on several candidates, with the same verdicts, before bfg's go                | backlog item 271    | no slice                                                          |

**One pool of workers for both repos** is slice-031h2, which is being built. bfg can start without it, and asked for it before its own load lock goes.
