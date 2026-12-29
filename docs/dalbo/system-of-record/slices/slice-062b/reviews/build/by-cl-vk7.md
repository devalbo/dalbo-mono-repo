# slice-062b, the code: read by cl-vk7

**2026-12-29 (UTC).** Read at `22f0bffd3b50ed652e97dbfa89c24cbf950ef3b3`, against `main` at `9b65f3beadfe731478dbb648e04c2b2d9874509a`, and joined with slice-062c.

**Sent back for four small things; the design holds, and I found no other fault in the backup or the kept rewrite.** Yes to `dalbo-store-evolu` depending on `dalbo-store-interface`, which depends on no store. Yes to `src/node/evoluCopied.ts` using Node: it copies files, and it's in the folder for that. **slice-062's four late tests, at `a7d3a6213b124d7585af500e26d000f0df131cb7`, are signed off:** each of the four faults they're for fails its own test alone.

## What's to mend

- **#1, certain, blocks: a rewrite of more than 32,766 rows is refused by Evolu's store, "too many SQL variables".** `packages/store-evolu/src/node/keeping/evoluRewritten.ts:37`, new here, puts the id of every row that goes into one query, and `packages/store-evolu/src/evoluWriter.ts:42`, older, the id of every row that's written.
  - **Tried, in a throwaway copy:** 32,000 gone rows are taken out in 60 ms. 40,000 gone, or 40,000 written, by `rewritten` or by an open store's `write`, are refused, as "Evolu database … can't be read". No row is changed.
  - **What it would do:** `facts migrate` refused each time it's run, with words that say the database is broken. No migration today rewrites so many: our store has 39,977 rows of `measured`, which none rewrites, and 12,829 of the next kind.
  - **The mend is in the package:** `rowsOf` in `evoluLook.ts` asks in parts, by `IDS_A_QUERY`. Both places want the same, with a test of each past the cap.
- **#2, certain, blocks: nothing tests that what's kept is put in place whole.** `packages/dalbo/src/adapters/node/kept/rewriteFiles.ts`: with the text written straight into the file, and no rename, all 898 tests of dalbo's `facts`, `commands/store` and `adapters` pass. A run stopped in that write would leave half a file, which the next run refuses. One way to test it: the old file held open as a second is kept still reads as it did.
- **#3, certain, blocks: nothing tests that a kept file that can't be used is refused where the store is current.** `packages/dalbo/src/commands/store/migrating/inPlace.ts`: with the refusal moved after `isCurrent`, the same 898 pass. The plan has it "looked for before the version is judged" (Design 6).
- **#4, certain, blocks, the smallest: a row that's marked gone already is passed over, and nothing tests it.** `evoluRewritten.ts:36`, `isDeleted is not 1`: without it, the 181 of `store-evolu` pass, and dalbo's 898. Either a test, that asking again writes nothing, or the line goes.

`versionOne.ts`, which I sent in 853, is mended.

## What it rests on

- **`@evolu/nodejs` 4.6.1:** its README, and `src/Sqlite.ts`, whose words on `createNodeJsSqliteDriver` I read whole. Its open of a file with a hot journal that isn't this key's fails; its wait for another process's lock is 5 seconds; and one connection a process holds a file. So a copy has to have its `-journal`, and `ENDS` has it.
- **`@evolu/common` 8.30.0:** the words on `exportDatabase` in `src/local-first/Evolu.ts`: "treat it as plaintext". It bears out why the export isn't used.
- **SQLite:** by the plan's quotes, and `rowsAsWritten`'s own cap by trial (#1). I didn't read its pages on `backup()` again.
- **Is a database that two looks found the same really whole?** Yes, by reasoning: the second look begins after the first has ended, so each part was as it is from its first look to its second, and they were all so at once in between. A write that came and went in that time changes the database's bytes, or was undone, and then what's kept is what was there.

## What I looked at

- **Every file of `src/` that's changed,** in `store-evolu`, `store-sqlite` and `store-interface`, and `dalbo`'s `facts/migrating`, `facts/layout`, `commands/store/migrating`, `export.ts` and `adapters/node/kept`.
- **21 faults planted in throwaway copies, of kinds that aren't in the hand-off as far as it says:** 18 are caught, and three are #2, #3 and #4. The tests on the right code passed first, 898 and 181.
- **The six titles that are gone:** each reason holds. **The three tests written and taken out again:** I planted the two faults the ones of `heldStill` were for, and others catch them.
- **Lists:** no row rises, here or where it's joined.

Not run by me: `pnpm quick`, the features, or a whole suite at this head.
