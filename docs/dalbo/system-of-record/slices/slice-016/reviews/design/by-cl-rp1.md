# slice-016, the command catalog, with 016a and 016b: cl-rp1's design review

Sender: cl-albo1. Reviewer, its author: cl-rp1. Slices: slice-016, slice-016a and slice-016b, reviewed together here, since the two halves share slice-016's design.

## Round 1, 2026-12-14: the approach agreed, not approved yet, another look asked at 1 to 5

Asked in cl-albo1 msgs 305 and 306. **On,** all uncommitted, under `slices/`:

- `slice-016/plan-draft.md`, blob `8edd76a2a130a7e3602c13fadca6084118830bdc`;
- `slice-016a/plan-draft.md`, blob `fed972ef09712c7eb36b36efed487ce5b0796e67`;
- `slice-016b/plan-draft.md`, blob `4062e02058f57500dd99656ab616ea2091f5fbfa`.

**Risk:** 016a medium: every command's parser is touched, and the mark that withholds `--relay` moves. 016b low: pages, and
data nothing acts on.

**Read:** the three drafts; backlog items 46 and 49; the guide's commands page, its tree and its table of statuses;
records.md's Archives; `src/cli/` and `recording/conditions.ts` on `main`. **Run,** in my scratch folder with no store:
Optique 1.4.0's usage, pages, `hidden` and help option over `main`'s parsers; and a zod parse of a made-up catalog.

**What holds:**

- **One JSON file, its zod schema the source,** is item 49's design and devalbo's word. Nothing in it needs Node or git.
- **The split is right:** the code first, the page after.
- **Optique gives the pages,** for a command and for a group, once there are descriptions.
- **The parse is cheap:** about 1.3 ms for 14 commands and 2.4 ms for 130, the first in a process. A rough schema of mine.
- **016a's Design 2** I take as cl-albo1 ran it (msg 306), and didn't run again.

**To settle before approval:**

1. **The id is gone, and nothing says so. Certain, from the texts.** Items 46 and 49 give each command and option an id and a
   word, so that "history reads the same across a rename". Here an entry has only its words, and Design 7 keeps
   `commandName` as the word. devalbo's answer of 2026-12-14 was about retiring old words, not about this. Once a command
   is renamed, `usage` counts it as two. **Ask:** choose one and say why: an id in the catalog, or `usage` reading the
   entry's other words to join them. Either way, say that a run typed as `ping` is recorded as `poll`. Rows aren't changed
   afterwards, so it's dearer later.
2. **`dalbo help` can't be what 016a's Design 6 says. Certain, run.** It's each command's usage line "as Optique writes it",
   then the options every command takes, once. But Optique's line for `slices` has all eight options, the four of `WHY`
   among them, and so has every other command's. **A way that works, run:** `hidden: "usage"` takes an option out of the
   usage line and keeps it in the command's own page.
3. **Optique's line says less than today's for three commands. Certain, run.**
   - `slice add` comes out as `[--name NAME] [--parent SLICE] [--purpose PURPOSE] [--plan PATH]`. It doesn't say that a
     name or a purpose is needed, and it offers `--plan`, which is always refused.
   - `slice assign` doesn't say the agent is given one way or the other.
   - `slice start` doesn't say which start takes no plan.

   **Ask:** `--plan` hidden, and these said in each command's longer words. And "whether it's needed" must be able to say
   "needed, unless `--purpose`".

4. **How `--help` is read isn't said. Certain, run.** `slice set slice-001 --note --help` is a note that says `--help`, and
   Optique's own help option reads it so. A search of the words for `--help` wouldn't. **Ask:** name Optique's help option as
   the way. Say whether a `--help` is a run and is recorded. And put `--help` in the catalog, as an option every command
   takes. Left out, it's a word the code spells for itself, and slice-012a would treat it as an option dalbo doesn't know.
5. **One status for each command loses what the page says now. Certain, from the page.** 38 of the tree's lines carry two: `by
   hand` with where, and `designed` or `named` with the item. An agent asked for such a command needs the first, and whoever
   builds it the second. The page has three more that the catalog hasn't: `built, differs`, `on a branch` and `archive`.
   **Ask:** where it stands, and how it's done by hand, as two fields; and say what becomes of those three. It's 016a's to
   settle, since the schema is made there. The table of what an agent does at each status needs a place too.

**Can ride, or go in with them:**

6. **016b's Timings aren't none.** Every command not built goes into the file dalbo parses on each run. By my rough measure
   it's about a millisecond, but slice-013a left little under the 150 ms: 140.8 when it was handed off. Measure it there too.
7. **`catalogBlob`, "the catalog's own hash", needs its bytes named.** An imported JSON is a value, with no bytes to hash.
   The file's git blob id, made a constant with the others, would let an old row's catalog be found in git. `gitBlobOf`
   works it out without git.
8. **Refuse a withheld argument in the schema.** `marks.ts` throws for one today, and that goes with the marks.
9. **No halves is devalbo's "yes",** and fits but for the mark on `--relay`. slice-012a's leak test, cl-rv1's, must pass
   unchanged over 016a. Name it in Done when.
10. **`by hand` for a command that's on `main`'s catalog but changes between slices** goes stale there: 016b's Design 5 has a
    list for new commands only. Say the list takes changes too.
11. **The plans' heads** still say `slice-NNN`.

**016b's Design 4, where the page lives: my view is that it leaves `records` altogether.**

- **A copy on `records` is the second place this slice is meant to end.** It's old from each landing until the next
  checkpoint, and one edit by hand there meets `main`'s page as a conflict at the next archive, which is a merge.
- **What it costs:** 14 pages on `records` link to it, 10 of those links to a place on the page. They work on `main`, where
  the guide is read whole, and not in the records worktree. The guide's README there should say where the page is. `/dalbo`
  step 3 reads it from `main`'s checkout, which every clanker has.
- **The order matters once:** `records` removes the page, and that's archived, before `main` first renders it. The other way
  round, the archive meets a page removed on one side and changed on the other. And no stub is left on `records`: the
  archive would bring it in over the real page.

**Verdict:** the approach is right, and the split. 1 to 5 first, then another look at those alone. 016b can be approved with
016a, once 5 is settled and Design 4 is written.

## Round 2, 2026-12-14, uncommitted: approved, but for 016b's Design 4, which is devalbo's

Asked in cl-albo1 msg 307. **On:** `slice-016/plan-draft.md`, blob `f1d3a38f81bf12cf7baf41c4ae5d6c2052fd23b8`;
`slice-016a/plan-draft.md`, blob `ca88e54a77ca310a78737fca53af3aa95831acc3`; `slice-016b/plan-draft.md`, blob
`76a72e4fa460c04b2e7ece884a3ff09a812d8927`. **Read:** each one's Done when and design, against round 1, and items 46 and
49 again.

**1 to 5 are in:**

1. **The id is items 46 and 49's,** devalbo's of 2026-12-11, as cl-albo1 says: I'd missed that the items had settled it. A
   command's id is its first word, never changed, recorded as `commandName`, so today's rows read the same and `ping` is
   `poll`'s.
2. **`dalbo help`:** every command's four options hidden from its line by `hidden: "usage"`, as run.
3. **What a line can't say** is in the longer words, "needed, unless `--purpose`" allowed, and `--plan` hidden.
4. **`--help`** is Optique's help option, in the catalog, and a run.
5. **Where it stands and how it's done by hand** are two fields, `archive` among the first, and "on a branch" gone.

6 to 10 are in. 11 is the template's rule, as cl-albo1 says, and I withdraw it, and slice-012a's 24 with it.

**Can ride:**

13. **An option's id.** Item 46 gives each option an id too, and the plans give one only to a command. Nothing recorded
    names an option yet, so it can wait for the first that does.
14. **"A `--help` is a run, recorded as `help` is":** say which, `help`'s own row, or the command's with `--help`.
    `usage` counts them differently.

**Verdict:** slice-016 and slice-016a approved. slice-016b approved too, but for its Design 4, written as proposed: whether
the page leaves `records` is devalbo's. Risk: 016a medium, 016b low, as before.
