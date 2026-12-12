# slice-003a: notes for its subslices' plans

Associations recorded as they were seen ([P41](../../../../guide/practices.md)): pointers for the
plans of 003a1 to 003a4 and those after, each a pointer, not a decision.

- **003a3, the JSON store's renderings: formatted as they're written.** bfg's merge tool writes its
  record file, runs oxfmt over it, and only then takes its blob (`tooling/scripts/src/merge/build/objects.ts`,
  `recordBlob`; bfg-mono-repo at `7ce6e0de0`), so a tool-written file never fails the format check. The JSON store's `.md`
  renderings, and its `.log.jsonl` if the formatter reads them, are the same: rendered, formatted,
  then committed (devalbo, 2026-12-12: "leverage what bfg has already done around formatter
  checks").
- **003b, `dalbo handoff`: a docs-only hand-off checked by the formatter alone.** bfg's `pnpm
  hand-off` runs `oxfmt --check` on a docs-only branch's changed files in place of the full check,
  and filters out files that are gone (`tooling/scripts/src/handOff/handOff.ts`, `handOffGit.ts`;
  bfg's AGENTS, "A docs-only branch is checked by nothing but the formatter"). Weighed with
  formats.md's `check-passed-at-head` guard, which a docs-only hand-off would then pass by the
  formatter's check: an amendment, if taken. And whoever hands off runs the formatter before it
  does (devalbo, 2026-12-12: "i think the one doing the handoff runs the formatter before the
  handoff happens"): `dalbo handoff` checks, never formats; a failure is the sender's to fix.
