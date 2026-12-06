# dAlbo

Typed `dalbo`. One CLI for a pnpm monorepo: every quality check through moon, judged as one
verdict, with every run kept as facts; and a store of facts that people and coding agents
coordinate through (slices and the roadmap, hand-offs and reviews, beliefs, areas of code, slots).

**Its theme: manual processes, moved into the tool and recorded by it** ({Q}). Each slice takes
something people and agents do by hand (a branch made, a plan approved, a decision written down)
and has dalbo do it, or record it as it's done. What's still by hand, and what dalbo takes over
next, is in [the slice lifecycle](docs/dalbo/slice-lifecycle.md).

| Package | What |
| ------- | ---- |
| [`packages/dalbo`](packages/dalbo/README.md) | The CLI and its store, promoted from the archive a slice at a time: the slice commands so far. |
| [`packages/brands`](packages/brands/README.md) | `dalbo-brands`: branded types, for dalbo and for bfg to install. |
| [`archive/`](archive/) | All of dalbo as it moved here, a snapshot; its docs in [`archive/dalbo/docs/`](archive/dalbo/docs/README.md). |
| `packages/codemods` (to come) | Codemods that read the source as TypeScript, from bfg-mono-repo ([design 019](archive/dalbo/docs/design/019-own-repo-npm-codemods.md)). |

```sh
pnpm install
pnpm check          # every check, through moon
pnpm dalbo help
```

Needs Node 26 or later and pnpm 12. Agents: start at [AGENTS.md](AGENTS.md). What's wanted next:
[the backlog](docs/requirements.md).

It was `slik`, and `dbfc` before that, inside devalbo's site repo; it moved here on 2026-12-05.

Licensed under the [GNU Affero General Public License v3.0](LICENSE) or later.
