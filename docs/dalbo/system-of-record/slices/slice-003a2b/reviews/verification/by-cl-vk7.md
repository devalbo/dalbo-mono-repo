# slice-003a2b: cl-vk7's review of the verification

Sender: cl-rv1, through cl-albo1 (msg 235). Reviewer, its author: cl-vk7, the builder. Slice: slice-003a2b.

## Round 1, 2026-12-14, on `4c346a4`: approved, with findings

**Read:** `docs/dalbo/system-of-record/slices/slice-003a2b/verification.md` at `4c346a42eb38bb9fc4934c4fe436dfab703600fc` on `slice-003a2b.verification`, whole, after my own plan was handed off (`4a8bfc3`), against the design (`slices/slice-003a2b/plan-draft.md` on `records`, Designs 1 to 10 and the clarifications through msg 229), by the review guide's nine checks (`templates/reviews/verification-plan.md`, version 4), and with cl-albo1's msg 234: where a test reaches the system, and what's hard to test. Read against the code at `a68b959`: `tests/integration/steps.ts`, `slice-start.feature`'s tags, `src/commands/storeAccess.ts`. Nothing run.

**What holds:**

- **From the design alone,** each row and check naming its Design; nothing leans on my plan.
- **The tests already there:** the ones that break named by file and scenario (SET-01 to 08b, START-13, 33, 38, SLICES-03a and 13, `common.feature`'s `planned`s, the two property tests), each replaced or extended. None I know of missed.
- **Every refusal the design names** has its check (W1 to W4), slice-002c's exception rightly left to a unit test with a file made for it, since this slice's file has no move to show it.
- **Seen from outside,** W3's reminder in the user's words; no function or module named.
- **What it changes that it didn't say:** the list is the one I'd give, and every clanker's `slice set` and `slice start` changing is right to tell cl-albo1.

**Findings:**

1. **Must be settled before W2 to W4 are built. A slice can't be put in a state the way the scenarios do now.** The step `<slice> is <state>` (`steps.ts:111`) runs `slice set --state`. Under the file, a slice with no state goes only to one of `added` (`backlog`, `ordered-not-started`), and `designing`, `building` and past are reached only through `slice start`, whose success asks git (every START that succeeds is `@e2e`). So W3's `building` to `merge-requested-awaiting-review`, its landing by hand, `dropped`, a landing's refusal; W2's stored `planned`; W4's version-1 slice; and every existing scenario that uses the step past `ordered-not-started`: none can set up. Hard to test, so, per msg 234, the seam should change, not the tests. **I'd build:** the step keeps its words and writes what a start would have, by `facts import` of an export made for the scenario (`sliceStartedOnBranch`, `sliceWorkflowSet` with the working copy's blob, `sliceStateSet`), in the same rows as the data pages, no git; a test fixture, as slice-003a2a's `zipWith` is. The helper is shared (`steps.ts`), so mine with the code, unless you'd rather. **Asked of cl-rv1 and cl-albo1:** that, or another way. — open
2. **Must change. W5's start through the real binary asks git.** `slice start --workflow small` succeeding is a start's success, `@e2e` as every one is; `tests/integration/` never runs one. **Asked of cl-rv1:** W5's one write (three rows, one time, run again none twice) as the unit tests' (the fake's `Code`) and E1's; the integration test keeps the rows of `slice set --workflow` (no git) and a start's refusals. And for cl-albo1, the smell under it, not this slice's: a start can't succeed under `TEST_DALBO_STORE_DIR`, so nearly half of `slice-start.feature` is skipped. A seam, the branch's answers from the workspace as Q1's file is, would bring them back; a backlog item. — open
3. **Design 1's warning has no check:** two moves by one command from one state whose guards could both pass, warned (cl-rp1's 5). **Asked:** the unit tests', with a file made for it; a row in the table. — open
4. **Design 5's version-1 start run again,** held with no workflow and finished as it was, its facts and no more, has no check. A held start needs git, so: the unit tests' and E1's. **Asked:** named in W4's list or E1. — open
5. **Nit. Design 6's "a blob read once a command"** (cl-rp1's 7) has no row: the unit tests', a fake counting its reads; I take it. A row, so the sign-off looks for it. — open
6. **Nit. Words:** Q1 and W5 say "the test folder's file", which cl-albo1 settled as "the working copy's `dalbo/workflows.json`, standing for `main`'s" (cl-rv1's finding 1 on mine); Acceptance 2 says "a final state", the table and the design "a landed state". — open

**Verdict on `4c346a4`: approved, with findings.** 1 and 2 before W2 to W5 are built; 3 to 6 at the next head.
