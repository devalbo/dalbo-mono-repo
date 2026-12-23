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

**Behind the code, 2026-12-23:** slice-031b took `packages/facts/`, `store-sqlite/`, `store-json/`, `store-evolu/` and `store-tests/` out of `dalbo`, and `packages/limits/` and `packages/vitest-preset/` were never here. Backlog item 232 gives each its area and owner.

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

## What a clanker in each region is concerned with

Drafted by cl-albo1, 2026-12-13, for devalbo to review (devalbo: "area of code/souls should say what
concerns of clankers in there should be"). Whoever works in a region, its principal or not, holds to its
concerns; a soul names the regions it's principal of or concerned with and points here, rather than
copying them. Each is a rule already made, with where it's said.

| Region             | Concerns                                                                                                                                                                                                                                                                                                 |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dalbo`            | Browser-ready: no Node-only library in the core, Node and Evolu behind their fences (slice-003a2's 9). Every string branded, never cast. Coverage 100%, and no test runs real git. Facts never changed, a store gone wrong restarted, never patched. A command's words are its contract, in `contracts`. |
| `brands`           | No dependency but zod; every brand parsed, never asserted. A brand changed is a change to every fact that holds it.                                                                                                                                                                                      |
| `repo-tooling`     | A dependency added or upgraded only with devalbo's word, by exact version. Node 26, pnpm 12. `pnpm check` is the gate. Never the formatter over all of `tests/`.                                                                                                                                         |
| `contracts`        | Good Gherkin, to the guide's style guide: behaviour in the user's words, never the implementation's shape; a refusal's advice followed to success (rule 11). Each scenario is a command's contract, its id kept.                                                                                         |
| `workflows`        | A change is a slice's, like code, and judges a slice by the blob it started on. Strict: every step a move (devalbo: "let's be strict").                                                                                                                                                                  |
| `docs`             | Written to what's built, each thing marked built, designed or by hand. Every quote attributed and dated. Paths from the repo's root. Brought up to date by the step that changes what they say.                                                                                                          |
| `system-of-record` | Append-only: nothing sent or recorded is edited, a correction is a new entry. Each agent writes its own areas alone. Decisions in their context. Committed at checkpoints, by name.                                                                                                                      |
| `archive`          | Frozen: read, never changed, but by the slice that moves something out of it.                                                                                                                                                                                                                            |
