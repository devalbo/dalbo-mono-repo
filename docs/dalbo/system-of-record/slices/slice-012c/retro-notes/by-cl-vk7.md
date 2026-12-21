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
- **2026-12-20, a property test near its timeout under load** (part 6): P1 (`jsonListsBack.test.ts`) took 11 to 14.7
  seconds in every full check this slice, against a 15-second limit, and 2.7 alone; at part 6's first check it went
  over (15.08 s). Part 6 had every write read every row held for the sliks' pages, so that read was made lazy, done
  only when a write has a slik row, and once (a test holds it); the next check took 11.05 s. The margin was thin
  before part 6: a candidate for the property tests' own timeout, or fewer runs under load, not mine to change here.
- **2026-12-20, coverage showed checks that can't fail** (part 6): an inbox's or index's path parsed back the same
  always, as an agent's name has one spelling, so only a message's (`msg-007.md`) is checked; and a page line's
  answers are always by the agent it names, so "another writer's msg" was never written. Both removed, not tested.
  A standalone `npx vitest run` passes without coverage's thresholds: `--coverage` is needed to see them.
- **2026-12-20, my own Evolu tests near their timeout** (part 8a): part 3d's Evolu rewrite tests took up to 12.8 s
  of their 15 s in full checks, and two went over at 8a's first; a test that starts real databases needed its limit
  set when it was written, at its full check's time, not its own. Given 60 s. P1 went over again at 8a's first run
  too (15.05 s), passing at the second (12.07 s): item 169's.

**Added 2026-12-21, after the retro was written** (cl-ops1 msg 198 asked for the notes; I wasn't polled between it and
cl-rp1's retro, msg 148, so these lines from the rework on are late; the retro used the note as it stood at `6c3bc5c8`):

- **2026-12-20, the verification found three bugs my own checks agreed with** (cl-vk7 msg 212): an older export's
  columns in the wrong order, my old zips made from the same schema, so they agreed; a JSON store alone never migrated,
  the trio the only case tested; `LABEL_UNKNOWN` not naming the message. Found by running cl-rv1's scenarios on my build
  in a scratch copy, before the reconciliation. A builder running the verifier's checks on its build as soon as both
  are handed off, in a scratch copy, finds these a round sooner.
- **2026-12-20, a test squeezed to fit a limit** (devalbo: "yuck... add extra file/test cases rather than try to avoid
  max line limits when dealing with tests!"): I folded a new case into an existing test and shortened a header to keep a
  file under 300 lines. Undone, the file split by subject; the rule is now in the style guide.
- **2026-12-20, a design rule held at one write path and not the other** (M5, cl-albo1 msg 530): `on` and `because` were
  checked at `checkFacts` (a write) and never at `checkKept` (a keep, what import and copy use), though my own doc
  comment said "at every write, an import's included". A rule said to hold "at every write" wants a test at each path a
  row reaches a store by, not the one the command uses.
