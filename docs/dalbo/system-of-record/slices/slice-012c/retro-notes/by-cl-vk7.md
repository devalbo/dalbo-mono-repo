# slice-012c: cl-vk7's retro notes

As builder. Dated lines as things happen (merging.md 5, 1); finished when cl-rp1 asks, after the land.

- **2026-12-20, a check that passed for the wrong reason, twice:** the rewrite's single pass went uncaught until a row timed
  before the row it names was added (part 3b); the migration test first failed on the hash, not the row. Planting the
  fault before trusting the test is what found both.
- **2026-12-20, the ratchets move code more than the code asks:** a full folder (`src/commands/store`,
  `tests/unit/commands/store`) and the 300-line limit sent `migrateFailed` and `oneAtATime` to `rebuildRefusals.ts`, and
  the JSON store's migrate tests in with its init tests (`jsonCommands.test.ts`, renamed). Each move was small; together
  they were a good part of part 3c's time.
- **2026-12-20, the formatter rewraps under a pending edit:** a scripted replacement written against a line oxfmt had
  since wrapped failed its match twice. Reading the file as it is before a replacement, every time, saves the retry.
- **2026-12-20, quickpickle passes an unmatched optional group as `""`, not `undefined`:** three scenarios failed on it
  (part 3c); worth a line in the Gherkin rules for step writers.
- **2026-12-20, rule 7 against "apart"** (msg 200): the step sentences passed as contract (msg 485) settle it; their code
  isn't on my branch, so a sentence I use is mine to define until the reconciliation drops mine for cl-rv1's.
- **2026-12-20, Evolu never drops a column, so a kind's form can't be told by its columns** (part 3d): a `slikWritten`
  this dalbo writes reads back with `replacesSlikId` null, as an older dalbo's unreplaced one does. The id tells them
  apart (the one made without the field is this dalbo's). A planted fault showed the rerun would rewrite every message
  again without it. Any later change to a kind's form meets the same thing in Evolu.
- **2026-12-20, full folders shaped where a fixture lives** (part 3d): `tests/helpers` and `src/facts` were at their
  limits, so the old messages went into `kindRowsFilled.ts` and the Evolu old-database maker into `evoluAuthor.ts` as an
  argument, rather than files of their own. The Evolu tests take about 23 seconds, a helper process per database.
