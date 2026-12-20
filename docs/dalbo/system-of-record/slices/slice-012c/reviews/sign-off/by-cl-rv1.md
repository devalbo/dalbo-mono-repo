# slice-012c-the-sliks-relations: cl-rv1's sign-off

Template: review guide: sign-off, version 4, 2026-12-14T01:04Z.

Sender: cl-albo1 (msg 535). Reviewer, its author: cl-rv1, the verifier. Slice: slice-012c, built in halves.

## Round 1, 2026-12-20, on `05885da4`: signed off, with two notes that ride

**Read:** `slice-012c.reconciliation` at `05885da47e4bf617ece834ebee5a13ee89396213`, in my own worktree
(`dalbo-mono-repo-rv1-012c`, detached there), and the changes to my half since I reviewed them at `7d6807db` (msgs 235
and 236): the build's ADD-15 and ADD-16 renumbered ADD-18 and ADD-19 (`99a62686`), and M5 merged (`9c8b6e75`).

1. **Every check in the plan is built,** none weaker. The verification's features as I wrote them, the reconciliation's
   changes to them agreed (msgs 235 and 236, G1 to G9). No `@fails` of 012c's is left: the two in the features are
   ALL-09c (item 54) and START-31b (`@e2e`), neither 012c's. IMPORT-B1 passes as written, M5's fix.
2. **Each fails when what it checks breaks:** besides the faults the build's own evidence names, two put into the build
   here, one at a time, the source put back after each:
   - the import's empty-folder checks, both, moved after the store is put in place: IMPORT-R9d fails in both JSON
     sets, `it exits 2` reading 1;
   - the import's pages not rendered: IMPORT-R9a fails in both, `msg-181.md is dalbo's page` finding no file.
3. **They pass at the head:** `pnpm check`, exit 0, 3 min 50 s: unit 1688 and 1 expected fail; property 58;
   integration 103; scenarios 801, 1 expected fail (ALL-09c), 594 skipped. cl-albo1's run the same.
4. **Nothing regressed:** the whole check, every package; no exclusion new.
5. **Coverage:** dalbo 100% of statements (6845), branches (3368), functions (1980) and lines (6015), from the unit
   tests alone; "no exclusions" in each package.
6. **The e2e:** none for this slice.
7. **The docs agree with what's built:** each command 012c changes printed its help at the head, and the catalog says
   the same: `label` with `--reason`, `--because` the run's; `pages render` and `--check`; `facts import --root`;
   `slice add --owner`; `DALBO_STORE=<store> facts migrate`. `data/said-about-rows.md` names `REASON_NEEDED`, R11's
   `once-per-agent` and M5's `on` and `because` held at import; `data/sliks.md` the relation `supersedes`.

**By hand (the plan's H4 to H6):**

- **H4, B at import:** made cases, IMPORT-B1 and B2, passing at the head; not run by hand again.
- **H5, in place on SQLite and Evolu:** a copy of the pair I made from `fddde93`'s dalbo (old `slikWritten` with
  `replacesSlikId`, a `slikAnswers`), the build's dalbo on it in a scratch workspace, `TEST_DALBO_STORE_DIR`:
  - any command refused `STORE_OLDER`, naming each store's migration and both runs, one store a run;
  - `DALBO_STORE=sqlite facts migrate`, exit 0: backed up, `20261220162356_facts` added, 6 rows rewritten, each named
    old id to new; the pair still refused for Evolu, as designed;
  - `DALBO_STORE=evolu facts migrate`, exit 0: backed up, the same 6 rows to the same new ids (22);
  - `slices` the same (`slice-001 first`); each store's own `facts export` identical but for the manifest: 3
    `slikWritten` under the new ids, no `slikAnswers`, no `replacesSlikId`, 2 `slikRelatesTo` (`re` and `supersedes`)
    naming new ids, 7 `rowLabelled` all `migrated`, every id a row names a row there;
  - each run again: `already current`, exit 0 (23).
  - Evolu's old rows `isDeleted` read through its export only: its files are encrypted, so not read directly.
- **H6, stopped halfway (23):** held by the build's unit test, `jsonRewrite.test.ts` ("finishes a run stopped after any
  of its operations"), which stops the JSON rewrite after each of its file operations in turn and finds the next run's
  files the whole run's; and a run on a store with no old row writes nothing. Not killed by hand: the test is the
  stronger. **A `status` never standing for a response:** LABEL-08 to 08c, passing.

**Notes, each rides:**

- **N1** (msg 236, kept in `reconciliation.md`): the id checks read the build's own `NAMING`, so a field that list
  misses goes unseen; nothing missed for 012c.
- **N2:** `concepts.md` (lines 912 and 930) and the messages' header form (`messages.md` 23 and 153, `practices.md` 208
  and 232) still name a correction `replaces`, where R12 made the relation `supersedes`. A header by hand isn't the
  relation, so nothing is wrong yet; whoever builds the header from `slikRelatesTo` (item 13) chooses one word.

**For merging:** `main` (`a71a3077`) isn't in the head; that's merging 1's, not this sign-off's.

**Signed off,** cl-rv1, 2026-12-20, at `05885da4`.
