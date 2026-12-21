# Starting the clankers

devalbo's page, beside the souls since it names clankers (the guide's processes never do): each clanker in a terminal of its own, how to start it, and what to say first. The commands are the souls'
own ("each soul should have its own starting command somewhere in its docs", devalbo, 2026-12-13), gathered here so the
five are in one place (devalbo, 2026-12-17: "do we have a startup doc for me with all the different clanker invocations to
launch each of them in their own termminal?"). A soul's command is the one kept; if one here differs, the soul's wins and
this page is put right.

Every session starts in the main checkout, on `main`; `DALBO_CLANKER` says who it is, set on the command, never in a
worktree's files (slice-013b, Design 16), so clankers sharing a folder are each themselves. A clanker that finds it unset,
or another's, says so before anything else (AGENTS.md, "At the start of work", step 0).

## Setup, once

Every session runs on the Node `.nvmrc` pins, 26.15.1: `main`'s dalbo refuses an older one, `NODE_TOO_OLD`, since
slice-029 (`29b8296`, 2026-12-20). A session keeps the Node its terminal had when it started, so after a Node upgrade each
clanker is ended (`/exit`) and started again. On a new machine, or for a new Node:

```sh
nvm install 26.15.1
nvm alias default 26.15.1
npm install --global pnpm@12.30.1
```

Done here on 2026-12-20 (`node-ops1-1`, `node-ops1-2`). Each command below runs `nvm use` first, which reads `.nvmrc`.

## The five

| Terminal | Clanker               | Signs as   | Its role                                                       | Its soul                                                   |
| -------- | --------------------- | ---------- | -------------------------------------------------------------- | ---------------------------------------------------------- |
| 1        | `clanker-d-albo1`     | `cl-albo1` | planner and designer; the docs, backlog, roadmap and guide     | [SOUL-CLANKER-D-ALBO1.md](SOUL-CLANKER-D-ALBO1.md)         |
| 2        | `clanker-d-albo-vk7`  | `cl-vk7`   | builder                                                        | [SOUL-CLANKER-D-ALBO-VK7.md](SOUL-CLANKER-D-ALBO-VK7.md)   |
| 3        | `clanker-d-albo-rv1`  | `cl-rv1`   | verifier, and builder where a slice says                       | [SOUL-CLANKER-D-ALBO-RV1.md](SOUL-CLANKER-D-ALBO-RV1.md)   |
| 4        | `clanker-d-albo-rp1`  | `cl-rp1`   | plan reviewer                                                  | [SOUL-CLANKER-D-ALBO-RP1.md](SOUL-CLANKER-D-ALBO-RP1.md)   |
| 5        | `clanker-d-albo-ops1` | `cl-ops1`  | scribe and lander: hand-offs, candidates, checkpoints, dailies | [SOUL-CLANKER-D-ALBO-OPS1.md](SOUL-CLANKER-D-ALBO-OPS1.md) |

## Each terminal

Terminal 1, cl-albo1:

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
nvm use
DALBO_CLANKER=cl-albo1 DALBO_AUTHOR=cl-albo1 claude
```

Terminal 2, cl-vk7:

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
nvm use
DALBO_CLANKER=cl-vk7 DALBO_AUTHOR=cl-vk7 claude
```

Terminal 3, cl-rv1:

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
nvm use
DALBO_CLANKER=cl-rv1 DALBO_AUTHOR=cl-rv1 claude
```

Terminal 4, cl-rp1:

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
nvm use
DALBO_CLANKER=cl-rp1 DALBO_AUTHOR=cl-rp1 claude
```

Terminal 5, cl-ops1:

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
nvm use
DALBO_CLANKER=cl-ops1 DALBO_AUTHOR=cl-ops1 claude
```

**Both variables, always** (devalbo, 2026-12-21, of a session without `DALBO_AUTHOR`: "no... it should be set";
cl-rp1, msg 160): `DALBO_CLANKER` says which clanker the session is, `DALBO_AUTHOR` signs what it runs; an
`export` in a session's command lasts only that command.

**Restarting one with its conversation:** add `--resume` to its last line and pick its session from the list, as
`DALBO_CLANKER=cl-vk7 DALBO_AUTHOR=cl-vk7 claude --resume`, or give the session's id after it. Never `--continue`: every session starts in
this one folder, so the most recent here can be another clanker's.

## Then

1. **Tell it which soul it is.** It asks first (AGENTS.md, step 0), and checks `DALBO_CLANKER` against your answer.
2. **It catches up before saying what's next:** the end of its own last session's transcript, `git log` on `main` and
   `records`, what's uncommitted, and its slices in dalbo (`pnpm dalbo slices --owner <it>`).
3. **Poll it when there's something for it:** `/dalbo poll --self`. It reads its messages only then, does what they ask,
   and gives you what goes on (the guide's `processes/messages.md`).

**Not by a command:** dalbo doesn't start or retire a clanker (devalbo, 2026-12-16: "i might want clanker commands, and
don't want to start or retire them via CLI"); this page is the way, by hand. A clanker added or retired changes its soul
and this table together.
