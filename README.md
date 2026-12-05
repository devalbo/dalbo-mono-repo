# dAlbo

Typed `dalbo`. One CLI for a pnpm monorepo: every quality check through moon, judged as one
verdict, with every run kept as facts; and a store of facts that people and coding agents
coordinate through (slices and the roadmap, hand-offs and reviews, beliefs, areas of code, slots).

| Package | What |
| ------- | ---- |
| [`packages/dalbo`](packages/dalbo/README.md) | The CLI and its store. Docs in [`packages/dalbo/docs/`](packages/dalbo/docs/README.md). |
| `packages/codemods` (to come) | Codemods that read the source as TypeScript, from bfg-mono-repo ([design 019](packages/dalbo/docs/design/019-own-repo-npm-codemods.md)). |

```sh
pnpm install
pnpm check          # every check, then the verdict
pnpm dalbo help
```

Needs Node 26 or later and pnpm 12. Agents: start at [AGENTS.md](AGENTS.md).

It was `slik`, and `dbfc` before that, inside devalbo's site repo; it moved here on 2026-12-05.

Licensed under the [GNU Affero General Public License v3.0](LICENSE) or later.
