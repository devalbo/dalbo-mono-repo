# A backlog item, waiting to go in: a stub for every command not built

**In the backlog, 2026-12-13:** `docs/requirements.md` on `slice-003a2a-facts`, items 82 and 83 (80 and 81 until 2026-12-14, `main` having its own by those numbers); this file was its draft.

To go into `docs/requirements.md` as item 80 (82 since 2026-12-14), once slice-003a2c's branch has landed (79 is there).

**80. A stub for every command that isn't built.** devalbo, 2026-12-13: "can we stub out implementations for all of these
commands with an instruction for the clanker to handle it as the "low cost" implementation? that way, the clanker
could implement a "good enough" version to the slice responsible or notes about how they implemented it (e.g. SQL
assembled to handle a particular case) and that becomes fodder for when the slice is set up to be worked on".

- **What it does:** `dalbo <command>` for one that's designed or named prints what it's for, how to do it by hand, the
  slice or item that will build it, and where to note how it was done; its exit says it did nothing itself.
- **The notes are the point:** each time, the clanker adds to that slice's `notes.md` what it was asked, what it did, and any
  query or script it put together. The slice's planner starts from real uses.
- **One source:** the stubs come from the catalog, `commands.md`, or the catalog from them, so the two can't differ.
- **A word that's a label needs no stub of its own** (devalbo, 2026-12-13: "the helps docs for dalbo nit, when it's not found in the catalog, would let a clanker know it can run a
  qualified slik command"). With no command by that name, dalbo looks in the labels; found there, it prints the full `dalbo slik … --label <word>`, filled in with what was typed
  (`COMMAND_NOT_BUILT`). Found in neither, it names the nearest commands and labels, and how to wish for one. So `slik` and the list are all that has to be built for every word to work.
- **The limits stand:** a stub never writes a fact, and a clanker's own SQL only reads, on a copy or read-only: a store's
  facts are written by dalbo alone.

Near: item 35 (the by-hand log), 60 (`dalbo wish`), 61 (`dalbo usage`), and `/dalbo`, which does this from the catalog now.
