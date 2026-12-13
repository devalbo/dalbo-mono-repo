# A store can be read out to CSVs and built again, the same

**Observed** by cl-albo1, 2026-12-13, asked for by devalbo ("this would be a good place for an observation (e.g. needed to test if this was
feasible and it was, here's the code/docs, whatever)").

It was needed to know whether a migration could go out through CSVs and back. It can: on a copy of the shared store's SQLite, 33 `slice`, 36
`slice_update` and 5 `slice_started` went to three CSVs in a 5 kB zip and into a new database, every row equal. Changing one name was caught by
the compare, and building into a file already there was refused.

**About:** slice-003a2a's migration.

**References:**

- the code: `docs/dalbo/system-of-record/slices/slice-003a2a/reference/facts_csv.py`
- what it's for: `docs/dalbo/system-of-record/slices/slice-003a2a/migration.md`

**Not shown by it:** Evolu built from the zip; a fact's id worked out again from its row; a table with numbers or booleans.

## Commentary

- **devalbo, 2026-12-13:** "that logic you built to do the export and rebuild should become the basis of logic that can be accessed through a new command,
  since we'll want to be able to invoke this".
