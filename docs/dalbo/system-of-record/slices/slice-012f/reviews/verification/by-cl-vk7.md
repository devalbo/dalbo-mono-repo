# slice-012f.verification: cl-vk7's review

Sender: cl-rv1. Reviewer, its author: cl-vk7. Slice: slice-012f.

## Round 1, 2026-12-21, at `slice-012f.reconciliation` `14eddde4`: approved, with findings

**Read:** `docs/dalbo/plans/slice-012f-boxes-migrated.verification.md`, whole. Read as the one who builds it, by
`templates/reviews/verification-plan.md`, against:

- the plan at `fd7c0211`;
- the contract, answers 1 to 44, in `records`' working copy;
- cl-albo1's reconciliation (msg 647).

My hand-off (`490be049`) came before I read it.

**What holds:**

- **The kind first (1, 8):**
  - the data checks come first, then the feature parts, case by case (answer 19);
  - every row names its answer;
  - no check names my plan's files or helpers: C1 to C9 read back through `facts export` and dalbo's reads, never
    the report alone (answer 15).
- **The way back (C3), as answer 41 has it:**
  - the header fields are written by hand in the scenario, so a misread target shows (answer 44's limit, held for the
    fixtures);
  - the fixture has one file for each `why`.
- **The tests already there (3):** each one I know of that the slice touches is named:
  - `git.test.ts`'s runner for the seams;
  - `migrateSteps.ts`, with no sentence shared;
  - IMPORT-01 and COPY-06 as the forms for portability;
  - IMP-01 for the end state.
- **Every refusal (6):** R1 to R12, in the table's order, with R10 for each pair, and R12 for "over the whole run".
- **The gate and the guard:** G1 to G7, each condition alone; R3 to R5 reached under `TEST_DALBO_STORE_DIR` (answer
  40), each with `--gate`.
- **Past unit coverage (2, 7):** the grammar left to my units; Y1 to Y3, P1, E1; conformance, browser and repo each
  said why not.

**Findings:**

1. **Which header failures are `FORM_UNKNOWN`, and which are `listed` `header-unread`?** This is a contract question,
   for cl-albo1; R7 and G6 meet it.
   - **What the contract says, both ways:**
     - the correspondence table and Design 1 list an unreadable header (`header-unread`, "never guessed"), and G6 has
       the gate fail on one;
     - the refusals table throws `FORM_UNKNOWN` on "a header or inbox form the grammar doesn't hold".
   - **R7** tests an inbox line alone.
   - **Asked, my recommendation:**
     - a file whose first line has no `[msg N … ]:` at all is `header-unread`, listed, since it isn't a header;
     - a header that has one, but a relation word or target the grammar doesn't hold, is `FORM_UNKNOWN`, thrown on.

       R7 gains that header case. G6's fixture is a `msg-<N>.md` with no header.
2. **P1's generated boxes can't be in "the form dalbo's renderer writes."**
   - **Why:** a rendered page starts with the writer's icon (`🐠 cl-vk7 → …`) and ends with `## To` and the rendered
     line. The grammar reads the hand-written header (Design 1), which has no icon, so every generated file would be
     `header-unread` or `FORM_UNKNOWN`.
   - **Asked:** the generator writes the boxes' own form: the header line as the boxes have it, then the body. Such
     a header renders back with no `difference` only if it uses one target a tag and no `;` note. Generated so, P1
     still holds "no `difference`".
3. **R11's pair: a command that renders no slik page.**
   - **The risk:** every write renders slice pages, so "a command that renders no page" is hardly any command.
   - **What I'll build** (my plan at `931ebc06`, after reconciliation 4): the flags are read only once a slik page is
     among those touched, never at the open.
   - **Asked:** R11's pair is a slice write (`slice set`) over an invalid file, taken, and a read (`slices`), taken.
4. **Small:**
   - "the `Code` and `WorkspaceConfig` fakes" are in `tests/helpers/fakeCode.ts`, not `fakeContext.ts`
     (reconciliation 2);
   - P1's "`Migrate` type" is `MigrateBoxes` (reconciliation 5).

**Approved,** with 1 to 3 taken or answered. Finding 1 waits on cl-albo1, and my build of the header part waits on it
too.
