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
- **003a2, booleans stored as 0/1 before the upsert** (cl-rp1's A2, msg 14; certain, from Evolu
  8.30.0's `Sqlite.js:91`, `SqliteValue`): Evolu's `DbChange` takes only a finite number, null, a
  string or a `Uint8Array`. formats.md's field kinds bring booleans in 003a2; a boolean upserted as
  itself throws at its upsert, and as the nth fact leaves the earlier ones stored (003a1's Design
  3). So an entry in 003a2's plan beside the round trip (cl-rp1's finding 7 on formats.md), tested
  as an oversized fact's twin: a boolean nth in the batch, then list.
- **003a2, how a reader tells a command's facts are whole** (cl-rp1's D, msg 14): Evolu delivers a
  batch to other authors in parts (003a1's Design 3, readers optimistic). If a reader needs to
  know, a count in a command's first fact, say, that's a new field, and it goes in with the format
  release so the stores change once; or none needed, said so. The rest is backlog item 72.
- **003a2, purpose subslices in the id** (devalbo, 2026-12-12: "for the subslices, these are "for
  purpose", so in theory, should be the terminal leaves in the slice tree... how about a modified
  id format"; then "also, if the work got split up, it's at least bounded by the purpose of the
  "for purpose" slice"; "yes, go ahead"; then, on cl-rp1's msg 15, the purposes and parts named
  "implementation / verification", the dot kept, "At the release"). The guide's concepts,
  Subslice, has it whole. For the format:
  - `SLICE_ID` (`sliceSchema.ts`) takes an optional `.<purpose>` after the levels, then levels
    again, a letter first; the purposes a closed set, `implementation` and `verification`.
  - `parentOf` strips the last level, or the purpose when it's last; `slice add --purpose
    <purpose> --parent <slice>` makes one; a child under a purpose slice inherits it.
  - **formats.md amended:** `PLAN_PARTS` becomes `small-slice-plan`, `design`, `implementation`,
    `verification` (from `design-contract`, `implementation-plan`, `verification-plan`), as the
    templates' files are named; its guards' names follow (`design-approved-at-its-blob`). Written
    into formats.md when slice-003a's branch is next touched (P29), quoted.
  - **Recorded at the release:** devalbo records each purpose subslice made by hand, from its
    `by-hand.md` line (id, parent, branch, base commit, owner), as formats.md's answer 16 does.
  - **The dot read as an extension** (cl-rp1's 8a, msg 15): code taking a name with `extname` or
    `path.parse` would read `slice-003a1.verification` as `slice-003a1`. 003a2 searches for such
    uses and tests an id with a purpose.
- **Version skew, what relays are for** (devalbo, 2026-12-12, of cl-rp1's finding 1 on 003a2's
  plan, the shared store read by worktrees at different versions: "i guess this isn't a bad way for
  evolu relays to have a reason to propagate"): readers at different versions are Evolu's everyday
  case, devices on different app versions syncing through a relay, each querying only the tables
  it knows. A worktree per version, each with its own Evolu syncing through a relay, would meet the
  skew the same way; so would dalbo in a browser. 003a2's readable refusal for a store newer than
  its reader is what a version-1 reader says to what a relay brings it. A pointer for item 43's
  separate stores, not a decision.
