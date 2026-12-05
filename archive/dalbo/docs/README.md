# dalbo docs

Back to [dalbo's README](../README.md).

`dalbo` (written dAlbo; it was `slik`, and `dbfc` before that) is one command that runs every quality check in a pnpm
monorepo through moon, judges the run, and keeps every task's timing across every run on the
machine. It also builds and lands merges into `main` as a checked transaction.

These pages describe **dalbo as built** (v0, December 2026), for people and agents who use it,
change it, or are considering it for another repo (bfg-mono-repo first).

| Page                                     | Read it when you want to know                                                    |
| ---------------------------------------- | -------------------------------------------------------------------------------- |
| [intent.md](./intent.md)                 | Why dalbo exists, its goals and non-goals, and the rules it enforces on itself.   |
| [usage.md](./usage.md)                   | How to run it, what it writes, how a package states its policy, merges, history. |
| [data.md](./data.md)                     | Every piece of data, current and historic, how each flows into the next, aborted runs and the cache, in diagrams. |
| [coordination.md](./coordination.md)     | Slices, agents, roles, hand-offs, messages with acks, slots and locks: the facts agents coordinate through. |
| [best-practices.md](./best-practices.md) | How to work with it well, as a person or an agent: do's, don'ts and why.         |
| [adding-a-check.md](./adding-a-check.md) | How to add or change a check, with its must-fail fixture.                        |
| [for-bfg.md](./for-bfg.md)               | How dalbo maps onto bfg-mono-repo, and where it falls short of what bfg runs.     |
| [roadmap.md](./roadmap.md)               | The plan to close those gaps: stages, ratchets, a load lock, and the rest.       |
| [../contracts/reports/](../contracts/reports/README.md) | The report objects' contracts (JSON Schema) and examples, for charts and status pages. |
| [design/](./design/README.md)            | The design docs for review: why each piece is the way it is, and the questions still open. |

The design record, with the moon spike's results and the turbo fallback, is
[the origin record](./design/000-origins.md). Where it and these pages differ, these pages describe the
code, and the origin record what was planned and why.

## In 30 seconds

```sh
pnpm check                       # every check in every package, then the verdict
pnpm check --force               # the same, ignoring moon's cache
pnpm exec moon run lab-brute-force-transfer:lint  # one check in one package
pnpm check:times                 # how long each task takes, across every recorded run
pnpm dalbo runs                   # every run: how it ended, or that it never did; its cache share
pnpm check:exceptions            # every package's exceptions, with their reasons
pnpm dalbo slices                 # the slices and the roadmap, from the store
pnpm dalbo comms wait --author me    # block until a message comes for you
pnpm dalbo claim deploy --author me  # take a lock (release it with: pnpm dalbo release deploy)
```

Exit codes: **0** every check passed (some may be skipped by a reasoned exception; a skip is never
counted as a pass), **1** a check failed, **2** dalbo couldn't do what was asked
(no workspace root, an invalid `package.json` policy, a missing report).
