# Backlog items waiting for a branch

**In, 2026-12-13:** all three, as items 73 to 75 of `docs/requirements.md` on
`slice-003a2-format-release` at `d4c0c9d`, with 76 (`slice start`'s printed subject); kept here as
they were written.

Items for `docs/requirements.md`, written here by cl-albo1 because the backlog is on several
branches at once (`main`'s copy, `slice-003a-format-release` to item 68, `slice-003a1-own-stores`
to item 72, that branch cl-vk7's now). Each goes in with slice-003a2's first commit, after 003a1's
items are merged in, numbered then, and is struck from here once it's in.

- **A versioned changelog** (devalbo, 2026-12-12, asked whether the dailies record a changelog
  from the previous version: "yes, add versioned changelog to the backlog"). Today the dailies'
  changelog runs from the last daily (`processes/dailies.md`, part 0), and dalbo has no version:
  `packages/dalbo/package.json` has none and nothing is tagged. Wanted: dalbo gets a version; a
  landing on `main` that changes `packages/dalbo` bumps it; `CHANGELOG.md` gets an entry per
  version, gathered from the dailies' changelogs since the last bump, grouped as they are (by who
  would notice). Each version tagged in git (devalbo, 2026-12-12: "tags are fine, too
  then"), `dalbo-v<version>` on the landing's commit, so a changelog runs from the last tag; the tag
  a git write, the maintainer's, and pushed with `main` (the dailies' part 11 checks it's on origin). For bfg's adoption once dalbo installs from GitHub, where a consumer pins a
  version. Open: what bumps which part (a fact format change, item 43's formats, a major?); who
  writes the entry (the scribe, at a landing?).
- **Commands through the ports, browser-ready** (slice-003a2's Design 9; devalbo, 2026-12-12: "i
  want this to be able to run in browsers eventually, so don't want to rely on node only
  libraries"; "Rule now, commands later"). Six files in `src/commands` import `node:path`
  (`nodeVersion.ts`, `repoRoot.ts`, `slicePlan.ts`, `sliceStart.ts`, `sliceStartAgain.ts`,
  `storeAccess.ts`; the fresh reader's count, 2026-12-12; none `node:fs`); each reaches it through
  the ports instead, and a lint rule refuses `node:*` in `src/commands`, as 003a2a's does in `src/facts`.

- **`dalbo review fresh <slice>`, and its skill, `fresh-reader`** (devalbo, 2026-12-12: "i feel
  like this "clean clanker review" should be a command/skill"; the name chosen, "dalbo review fresh
  <slice>"). A fresh reader, no soul and no history, walks the maintainer through a slice's design a
  section at a time and hands back a record and a verdict (slice-003a1's, slice-003a2's). Done by
  hand twice: the planner wrote the brief, devalbo pasted it into a new session, the planner kept
  the record. Wanted: dalbo writes the brief from the slice (its plan, interview, reviews, sources,
  the last fresh read's record) and prints it to paste; the skill holds how the reader works (read
  only, a section at a time, recommendation first, answers quoted, the verdict, the line back);
  the record filed in `slices/<slice>/reviews/design/`. In the catalog, named
  (`processes/reviews.md`, "After it").

**Seen while writing these:** the backlog on several branches at once is itself a smell (a
document kept where its writer happens to be committing). Backlog item 6, dalbo keeping the
backlog as facts, is the fix; until then, a backlog edit made on records first, as here, is one
place.
