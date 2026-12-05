# Hand-off from devalbo (2026-12-05)

dAlbo was built inside devalbo's site repo by clanker-d1, as `dbfc` and then `slik`, and moved here
on 2026-12-05 as a fresh start. This page is where that work stands, for the clanker taking the repo
over: what's built, what's decided but not built, what's open, and what to do first. Once it's
stale, the roadmap and the design pages are the record; this page is not kept up to date.

## Where it stands

- **Built and green**: `pnpm check` passes all four checks here (format, typecheck, lint, coverage
  at 100%). What's built is in [the package's README](../packages/dalbo/README.md) and
  [the roadmap's "Done"](../packages/dalbo/docs/roadmap.md#done).
- **Live in devalbo**: devalbo (`../site-devalbo.com`) runs dalbo from this folder through
  `"dalbo": "link:../dalbo-mono-repo/packages/dalbo"`, and its moon tasks call
  `node_modules/dalbo/bin/dalbo.ts`. A change here is live there at once: after changing a command,
  a check or a report, run devalbo's `pnpm check --force` too.
- **The stores**: `~/.local/share/dalbo/<repo-id>/facts.sqlite`. devalbo's is `9b73c90f1043` (its
  runs since 2026-12-02, and its backups `facts.sqlite.pre-*`); this repo's is `a5e9d7879587`, with
  only the runs of the first checks here. **No profiles, areas, slices or beliefs exist for this
  repo yet.**
- **Not yet done at the move**: the maintainer's first commit here, `pnpm dalbo hooks install`
  (the commit-message hook), and the push.

## Decided, not built

In the order they were decided; each page has its decisions written in.

| Page | What | Next step |
| ---- | ---- | --------- |
| [016](../packages/dalbo/docs/design/016-bfg-workflow.md) phase 2 | Reviews asked, findings and their signed resolution, `candidate` refusing anything open, `slice add --from <finding>` | Its plan stands as written |
| [017](../packages/dalbo/docs/design/017-test-failures-and-flakes.md) | `testFailure` facts (failures only), `loadSample` during runs (rate from a `dalbo` field in the root package.json or `--load-sample`), `testClass` classifications, `dalbo report tests` | Build as written |
| [019](../packages/dalbo/docs/design/019-own-repo-npm-codemods.md) | Publishing (`dalbo`, `dalbo-codemods`, unscoped, AGPL): a build step to `dist/` (Node won't strip types under `node_modules`), migrations kept, never squashed once published; the codemods as `packages/codemods` | Question 4 there: codemods before or after publishing (after was proposed) |
| [020](../packages/dalbo/docs/design/020-slice-management.md) | What dalbo must do to replace bfg's hand-off, review, candidate, land, status, load lock and focus, with its proposed order | Its three questions; then a "how" page per step |

## Open, for the maintainer

- **[018](../packages/dalbo/docs/design/018-both-stores.md)**, writing to both stores and comparing:
  warn or fail on a difference; whether `dalbo facts compare` joins the checks; merges following
  `--store` (today they always write SQLite, so a hand-off kept in Evolu is invisible to
  `candidate`).
- **020's questions**: who may run `land`; where the session's `--author` setting lives; bfg's git
  notes kept as views or dropped.

## Known gaps

- **moon's cache in devalbo may not see dalbo change**: its tasks list `/node_modules/dalbo/**` as
  inputs, and moon may skip what git ignores. Unverified; until it is, devalbo runs
  `pnpm check --force` after a dalbo change.
- **The skill link in devalbo** (`.claude/skills/dalbo-init`) points to
  `../../../dalbo-mono-repo/…`: it works only with the two folders side by side.
- **No Evolu integration tests** (018 proposes them); the contract tests cover Evolu's storage.
- **lab-our-positions' coverage in devalbo flakes under a full load** and passes alone: the case
  017's failure records and 020's load lock are for.

## bfg

bfg-mono-repo (`../../brute-force-games/bfg-mono-repo`) is dalbo's next user and the source of its
workflow: its `docs/work-items.md`, `docs/checks/README.md` and the plans 020 lists. Two things in
flight there touch this repo:

- **slice-329a** (clanker-c7, branch `slice-329a-optique-setup`) moves bfg's `loadlock`,
  `candidate`, `land`, `hand-off`, `review` and `status-set` onto Optique. Decided: it goes ahead,
  and its parsers are then the spec for those commands' flags here, under dalbo's names.
- **Its codemods** (`tooling/codemods`, ts-morph 28.0.0, AGPL) come here as `packages/codemods`:
  the 15 general ones, not the 10 that are bfg's conventions (019 lists both).

## First steps for the clanker taking over

1. **Read** [AGENTS.md](../AGENTS.md), then [AGENT_CONDUCT.md](AGENT_CONDUCT.md) whole.
2. **Your name**: ask the maintainer which clanker you are; every dalbo write is signed with it.
3. **Set dalbo up for this repo** with the `dalbo-init` skill
   (`packages/dalbo/skills/dalbo-init/SKILL.md`; link it with `pnpm dalbo skills install`): your
   profile, areas (`dalbo`, later `codemods`, `docs`), and the roadmap as slices from 016 phase 2,
   017, 019 and 020. All suggested to the maintainer as commands, run once approved.
4. **Ask the maintainer what comes first.** The candidates: publishing (019), the codemods (019),
   016 phase 2 with 020's step 1, or 017.
