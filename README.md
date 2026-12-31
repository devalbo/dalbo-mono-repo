# dAlbo

Typed `dalbo`. One CLI for a pnpm monorepo: every quality check through moon, judged as one
verdict, with every run kept as facts; and a store of facts that people and coding agents
coordinate through (slices and the roadmap, hand-offs and reviews, beliefs, areas of code, slots).

**Its theme: manual processes, moved into the tool and recorded by it** (devalbo, 2026-12-06: "i think the theme of dalbo is going to be \"migrating manual processes to
automated/tool recorded\""). Each slice takes
something people and agents do by hand (a branch made, a plan approved, a decision written down)
and has dalbo do it, or record it as it's done. What's still by hand, and what dalbo takes over
next, is in the guide's processes, mapped by [the slice lifecycle](docs/dalbo/slice-lifecycle.md).

| Package                                                                                                                                                    | What                                                                                                                                    |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| [`packages/dalbo`](packages/dalbo/README.md)                                                                                                               | The CLI and its store, promoted from the archive a slice at a time: the slice commands so far.                                          |
| [`packages/facts`](packages/facts/README.md)                                                                                                               | What a fact is, and what a store of facts is, whichever store it's in; and the one test every store passes.                             |
| [`packages/store-sqlite`](packages/store-sqlite/README.md), [`store-json`](packages/store-json/README.md), [`store-evolu`](packages/store-evolu/README.md) | Each store, a package of its own that knows nothing of commands.                                                                        |
| [`packages/store-interface`](packages/store-interface/README.md)                                                                                           | What dalbo asks of a store, naming none.                                                                                                |
| [`packages/store-combined`](packages/store-combined/README.md)                                                                                             | The stores together, as one store. It's given its stores, and knows none of their packages.                                             |
| [`packages/version-control`](packages/version-control/README.md), [`version-control-git`](packages/version-control-git/README.md)                          | What's asked of version control, naming no system; and git, behind it.                                                                  |
| [`packages/store-tests`](packages/store-tests/README.md)                                                                                                   | The tests of the stores together.                                                                                                       |
| [`packages/brands`](packages/brands/README.md)                                                                                                             | `dalbo-brands`: branded types, for dalbo and for bfg to install.                                                                        |
| [`archive/`](archive/)                                                                                                                                     | All of dalbo as it moved here, a snapshot; its docs in [`archive/dalbo/docs/`](archive/dalbo/docs/README.md).                           |
| `packages/codemods` (to come)                                                                                                                              | Codemods that read the source as TypeScript, from bfg-mono-repo ([design 019](archive/dalbo/docs/design/019-own-repo-npm-codemods.md)). |

```sh
pnpm install
pnpm check          # every check, through moon, each run again only when something it reads has changed
pnpm check:all      # every check from no cache, and each scenario on every store it could differ on: before a land
pnpm daily          # every kind of test, more tries than a check's, and many dalbos at once: once a day
pnpm check:direct   # the same checks with no dalbo, for when dalbo is what's broken: --before review, main or next-day
pnpm workers:tidy   # frees the workers of test suites that have stopped, whosever they were
pnpm dalbo help
```

Needs Node 26 or later and pnpm 12. Agents: start at [AGENTS.md](AGENTS.md). What's wanted next:
[the backlog](docs/requirements.md).

**How dalbo is defined, in layers:** a command catalog (what's possible), the guide (what each
means), the shared definitions (the system: states, concepts, formats), the contracts (case by
case), the code (tied to the catalog), and the other requirements (how well). A functional bug
names a catalog entry. The guide's [README](docs/guide/README.md) sets them out.

**Want dalbo in your own project?** [Installing dalbo](packages/dalbo/INSTALLING.md) has the steps, for
somebody who doesn't know this one. The way of working it was made for is the skill it ships,
[dalbo-init](packages/dalbo/skills/dalbo-init/SKILL.md).

## Where it came from

It was `slik`, and `dbfc` before that, inside devalbo's site repo; it moved here on 2026-12-05,
and was promoted into `packages/` a slice at a time.

On 2026-12-10 it got its system of record's [principles](docs/guide/principles.md),
in one conversation between devalbo and cl-albo1, kept whole as a skein in
[`sliks/`](docs/dalbo/system-of-record/sliks/README.md). The same day, its command line came
ahead of its code: devalbo types any dalbo command through `/dalbo`, built or not (devalbo: "is
there a way to create a command interface where i use dalbo command structure and if it's not
handled, a clanker handles it?"). What dalbo has, it runs; what it doesn't, a clanker does by
hand, as the command is designed, and logs, so the commands asked for most show what to build
next (devalbo: "we should make it part of the origin story of the project").

Licensed under the [GNU Affero General Public License v3.0](LICENSE) or later.
