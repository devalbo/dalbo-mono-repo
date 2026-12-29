# slice-049a: every refusal of messages is held by a scenario, word for word

Branch `slice-049a-refusals-in-full`. Decided by devalbo.

Affects: `docs/dalbo/features/`: `sliks`, `sliks-tx`, `sliks-rx`, `label`, `poll`, `status`

**State: approved by devalbo, "yes", 2026-12-28 (UTC); the third draft, agreed by both its readers, by cl-albo1,** read against `main` at `aad5fc58`. The first of slice-049's three steps for messages ([its design](../slice-049/design-draft.md), 6). slice-049a, `NONd9wsy`, a subslice of slice-049. Its branch is cut from `main` when its build starts. No contract: it changes no code.

## Why this slice

slice-049 takes messages out of `dalbo`, and has to print what's printed today. The scenarios are what would show it, and many hold a refusal by its code alone, or have "…" where its words are, which stands for anything. The words are in `dalbo`'s unit tests, and those are rewritten with the code.

## Interview

- devalbo, 2026-12-27, of slice-049's definition of done: "yes", with its fourth: "Every command behaves as it does today, its help and errors included".
- cl-rv1, 2026-12-28, of the draft: "Then the scenarios do hold them, for good, and whoever reviews sees that no word was chosen to fit."

## Goal

A word changed in any refusal of messages fails a scenario.

## Done when

- [x] **Each sentence messages can refuse with is in a scenario in full,** every line of it, as `main` prints it.
- [x] **No "…" stands for words of a refusal** of theirs. One that stands for a time, a row's id or a folder stays.
- [x] **Nothing else is changed:** no code, no test in TypeScript, and no scenario tries less than it did.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

1. **The words are `main`'s, printed and copied,** and never written from the code or from this plan: the command of each scenario is run, and what it prints goes in. A sentence that reads badly is copied all the same, and named at the hand-off for a slice of its own.
2. **The form is `label-build.feature`'s:** `it prints:` with every line, or a table's `says` and `todo` for those of two lines. `it says "…"` looks for one line among all that's printed, so a second line that went wrong gets past it. The code, the exit and "nothing written" stay as they're asked. **What this can't hold, the second step's own comparison of two dalbos does** (cl-vk7/799): which parts of a sentence are a value, which is what's coloured and kept whole as a line is folded; and what's said on stderr, as `it prints:` reads stdout alone.
3. **What's filled in,** by its scenario:

   | Feature           | Scenarios                                                         | Today                                                        |
   | ----------------- | ----------------------------------------------------------------- | ------------------------------------------------------------ |
   | `sliks-tx`        | TX-04, its eight rows                                             | three by the code alone, five by a code and a name or a part |
   | `sliks-tx`        | TX-07b, TX-07d, TX-11c's three                                    | a code and a name                                            |
   | `label`           | LABEL-06c and 06d; 07; 04's three                                 | "…" at the end                                               |
   | `label`           | LABEL-06e, 06f, 06g; 07b, 07c, 07d; 08b                           | a code and a name                                            |
   | `sliks-rx`        | RX-05d, its second line                                           | "…" at the end                                               |
   | `poll`            | IMP-01, IMP-01b, IMP-01c, IMP-01f                                 | the first of its two lines                                   |
   | `poll`            | POLL-20's `who had it: …` line, by an `it says` of its own        | nothing: taken out, no scenario fails                        |
   | `sliks`           | SLIKS-04d's three, `--unseen` or `--owed` with no `--to`          | a code and a name                                            |
   | `sliks`, `status` | SLIKS-05c's two and STATUS-02e, "nobody isn't an agent: name one" | a code and a name                                            |
   | `sliks-tx`        | TX-04h's three, `nobody` beside another                           | a code and a name                                            |

4. **The five in no feature:** "another wanted is a wish", "other references wait on item 27", "its messages are imported first" and "a message supersedes its writer's own alone" are second lines or ends of the above, and come in with them. **One needs a scenario of its own:** a poll that shows a single message and can't have the lock, "the 1 message above was shown and isn't marked seen", which says it in the singular. It asks for `who had it: …` as well. Each of its lines is an `it says`, since `it prints:` would take in the messages shown above them.
5. **Left as they are:** the parser's own sentences for a wrong use, in `sliks` SLIKS-05b, `sliks-tx` TX-04d and `inbox` INBOX-02, being Optique's; the folder in `STORE_LOCKED` and in "no file at …missing.md"; and TX-10's order of two refusals, which is about which comes first.

### What it rests on

Nothing outside our own code.

### What it changes, and what that reaches

- **Adds:** one scenario, and words. **Reworks:** the steps named in 3. **Takes out:** nothing.
- **Crosses:** nothing under way. The branches of slices 003a4, 031i and 060 change none of these files, looked at on 2026-12-28, nor does slice-033d2's.
- **The guide's pages, and their words:** `docs/guide/gherkin.md`: "**A refusal is held whole:** every line it prints, by `it prints:`. A `…` stands for a time, an id or a folder, and never for words."

## Implementation steps

1. `sliks-tx`.
2. `label` and `sliks-rx`.
3. `poll`, with the new one.

## Validation

- **A word changed in the code, a sentence at a time,** for each of messages' refusals: a scenario fails, by its id. The hand-off lists each sentence with the scenario that caught it, and one that none caught says so.
- **A second line taken out,** for one of each command: the same.
- **Every scenario there was is there,** by `pnpm tests:list` before and after, and one more.
- `pnpm check`.

## Timings

None: one scenario more.

## Verification record

| Step                                  | Commit                                     | Verified by                                                                                                                                                                                                                                      | Came back |
| ------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------- |
| the scenarios filled in, and one more | `798a9fc5cb2b520d1a42d0e3bd04e3a84a58114c` | the builder: a word changed in each of the 47 lines messages refuse with, 29 first and 18 second, in copies of it: each caught, by a scenario named below                                                                                        |           |
| every scenario still there            | `aef96746d6f61fe55239e1dfb050437c0e7cfacf` | the builder: `pnpm tests:list` beside `main`'s: one more, and three rows by a new id                                                                                                                                                             |           |
| `sliks owed` and `receipts` too       | `ef0d59aa5cd4bbb2f984a8918221a049bb183dbd` | the builder, in copies made from `31a227cd` with this commit's `sliks-receipts.feature`: a word changed in each of seven sentences, all 8 scenarios fail; each refusal switched off, the 5 that hold it fail; then the whole `pnpm check` passes |           |

**Which scenario caught each,** by the words changed:

- `sliks tx`: TX-04 no text, to its writer, `--asks` to nobody, a message not there, another's superseded; TX-04i a label not on the list, one not said at entry; TX-04b too long; TX-04f a command too long; TX-04g no file; TX-04h `nobody` beside another; TX-11c a slice, or a message, not there; TX-11d any other reference.
- a box not imported: TX-07b, TX-07d, IMP-01, IMP-01b, IMP-01c, IMP-01f.
- `label`: LABEL-06a a reason needed, one not taken, not an agent it's to; LABEL-06b no such message, a label not on the list, not a message; LABEL-04, 07, 07b and 07c responded already; LABEL-07d and 08b said already.
- who it's for: POLL-02b, RX-05 and RX-05b; POLL-11 and 11b `DALBO_CLANKER`; RX-05d no author.
- the lock not had: POLL-20, and POLL-20b of one message.
- `sliks` and `status`: SLIKS-04d no `--to`; SLIKS-05c and STATUS-02e `nobody`.

## What went differently from the plan, and why

- **`COMMAND_TOO_LONG` is filled in too,** `sliks-tx` TX-04f: the plan's table hadn't it, and its words were in no scenario.
- **TX-04 and TX-11c are each two outlines now,** as their rows print one line or two: the rows of two are TX-04i and TX-11d. Every row is still there, by its own words.
- **Two features the plan's table hadn't are filled in too,** `sliks-owed` and `sliks-receipts`, found by cl-vk7 (820): what `receipts` says at a held lock, and either with no agent named, OWED-07 and REC-06. Looking for more like them found one: `--self` with `DALBO_CLANKER` unset was asked of `poll` alone, and POLL-11 asks it of `sliks rx`, `owed` and `receipts` now. So it's three scenarios more, and three rows, where the plan has one.
- **POLL-20 and POLL-21 say `for 0.2 s`,** the wait the scenario sets, where "…" stood for it.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** from cl-rv1's find on slice-049's first draft (#4); drafted once slice-033d2 was seen not to touch it.
- **2026-12-28, the second draft:** cl-vk7/799's two, `sliks`' missing `--to` and `nobody`.
- **2026-12-28, the third draft:** cl-rv1/970's three, two of them cl-vk7's as well; with them in, its yes. cl-vk7 has nothing more (799).
- **2026-12-28, 22:47 UTC:** approved by devalbo and added, and handed to cl-ops1's build queue.
- **2026-12-28:** built by cl-rp1. Every refused command of the six features was run on `main`'s code in a copy, and what each printed was put in by a script, never typed from the code. `label`'s fifth refusal, `LABEL_NOT_HERE`, has no scenario: no label there is refuses a message, so the command can't print it.
- **2026-12-29 (UTC):** sent back by cl-vk7 for two gaps, both mended, and one more like them.
- **Next:** a word changed in each sentence, `pnpm check`, then cl-vk7's review.
