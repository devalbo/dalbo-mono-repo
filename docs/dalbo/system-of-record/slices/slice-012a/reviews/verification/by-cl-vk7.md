# slice-012a's verification: cl-vk7's review

Template: review, version 5, 2026-12-09T23:48Z.

Sender: cl-albo1 (msg 350). Reviewer: cl-vk7, who builds it (`templates/reviews/verification-plan.md`). Slice:
slice-012a, `slice-012a.reconciliation` at `14ea2bb`, `verification.md`.

## Round 1, 2026-12-15, on `14ea2bb`: approved, with three findings riding

**Read:** `verification.md` whole, against the design at `14ea2bb` (its C1 and C2 in) and my implementation plan at
`e892a3e`, after both hand-offs and the reconciliation (msg 350). The tests it names read at slice-012b's head,
`4e0aa36`, which the build merges in. Nothing run.

**What holds:**

- **From the design alone** (guide 1, 8): every check names its Design, and only through what's seen from outside: rows
  read back by `facts export`, `usage --block`, the check's output and exit. V2 and V4 reach the scrubbing through
  `scrubWords` and `scrubText` alone, the two the contract names.
- **Past unit coverage** (guide 2, 7): the unit tests' cases are listed as the builder's, and match my plan's parts 1 to
  6, `errorMessage` among them. Integration V1, V3, V7, V8 and V10; property V2 and V4; e2e as V5 and V6; conformance,
  browser and repo said not needed, with why.
- **Every row of what's new has its check** (guide 3), and each earns its place (guide 4): V1 is the fields through the
  binary, with the cut; V3 a block's four kinds of line; V7 Design 2 at the row; V8 the check's three exits, `--text`
  too; V10 the drain, both cases.
- **Every refusal and example** (guide 6): the mistyped `--relay` refused and read back (V5); the open quote whole (V3);
  the empty read exiting 2 (V8).
- **Affordable** (guide 5): scratch stores and fixtures; the run over the shared store's export is by hand, once.

### Riding

1. **A pending row has no id.** V8 expects "the ids of the rows it would change", over an export and over pending and
   `.draining-` files. An export's rows have ids; a pending row is a fact not yet written, with none (`pending.ts`'s
   `rowOf`). My plan names a change by file, row and field. V8 reads an export's by its id, and a pending file's by file
   and line, as `--text`'s are.
2. **slice-012b's tests of `WITHHELD` aren't in "The tests already in the area".** They were read at `b2b9a27`, before
   012b, so they miss `tests/unit/recording/reader.test.ts` and `tests/property/readerFollowsOptique.test.ts`, which
   hold `WITHHELD` and aren't found by a search for `<withheld>`. Both are mine, from 012b's build, so mine to change; my
   plan names them at `ce0b7ca`. Here only so the regression search names them too.
3. **V8's empty `--text` files exit 2.** That's how I read "read no row at all" and msg 346's "a run that read no file":
   nothing read, no row and no line, is 2. My build takes it so; said here so the sign-off reads it the same.

**Of my own plan, found reading V2:** "a secret put … inside a word, as an option's value" with `password: hunter2` and a
key across words means the shapes are judged over the words as one line, not a word at a time. My plan said "each word
by shape"; it says the line at `ce0b7ca`. No contract changes.

**Approved.**
