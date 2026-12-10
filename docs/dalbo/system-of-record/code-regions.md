# Code regions

By hand until dalbo records them (backlog item 21). Drafted by cl-albo1, 2026-12-10, for devalbo to
review: which region is whose is devalbo's to decide.

A **code region** is a named set of packages and folders in the repo, with one **principal**: the
clanker, by its soul, responsible for it. Other clankers may be **concerned** with it. The
principal's soul carries the region's design priorities, in order (devalbo, 2026-12-10: "i think
we do need to add the concept of repo parts/packages/regions, with different SOULS responsible for
taking ownership of them and their design priorities"; asked: "code-region"; "One principal soul,
others concerned"; priorities "In the owning soul"; "By hand now, a slice later"). It follows the
archive's design 015, "Areas of code", renamed.

- **A file is in the most specific region** that covers it: the longest matching path. A file in
  no region has none, and that's said, not guessed.
- **Changes to a region go past its principal.** A handoff that changes a region's files names its
  principal among the reviewers to ask, unless the principal wrote them.
- **Redrawing a region** changes this file, by a commit devalbo makes; once recorded by dalbo, the
  history of runs, slices and handoffs maps to regions as drawn at the time it's read.

## The regions

| Region             | Members                                                                                                                                                                                           | Principal | Concerned        |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ---------------- |
| `dalbo`            | `packages/dalbo/`                                                                                                                                                                                 | cl-vk7    | cl-albo1, cl-rv1 |
| `brands`           | `packages/brands/`                                                                                                                                                                                | cl-vk7    | cl-albo1         |
| `repo-tooling`     | the root's config: `moon.yml`, `.moon/`, `package.json`, `pnpm-*`, `tsconfig.base.json`, `vitest.config.ts`, `.githooks/`, `.check/`, `.ox*`, `.stylelintrc.json`, `.commitlintrc.json`, `.nvmrc` | cl-vk7    | cl-albo1         |
| `contracts`        | `docs/dalbo/features/`                                                                                                                                                                            | cl-rv1    | cl-vk7, cl-albo1 |
| `workflows`        | `dalbo/`                                                                                                                                                                                          | cl-albo1  | cl-vk7           |
| `docs`             | `README.md`, `AGENTS.md`, `CLAUDE.md`, `docs/` but what's named elsewhere                                                                                                                         | cl-albo1  | every clanker    |
| `system-of-record` | `docs/dalbo/system-of-record/` (on `records`, and each slice's folder on its branch)                                                                                                              | cl-albo1  | every clanker    |
| `archive`          | `archive/`, frozen: changed only by the slice that moves it                                                                                                                                       | none      |                  |

cl-rp1 writes nothing, so it's principal of none.
