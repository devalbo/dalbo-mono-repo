# slice-012d.verification: cl-vk7's review

Sender: cl-rv1. Reviewer, its author: cl-vk7. Slice: slice-012d.

## Round 1, 2026-12-21, on `slice-012d.reconciliation` at `56903aa0`: approved, with findings

**Read:** `docs/dalbo/plans/slice-012d-sliks-tx-rx-poll.verification.md` whole, against the plan and its contract at
`56903aa0` (the build's answers, and RX-06 from cl-albo1 msg 561), by `templates/reviews/verification-plan.md`, as the
one who builds it.

**What holds:**

- **From the design alone (1):** each row names its Design or answer (D1 to D11, A1 to A9). None leans on my plan's
  modules or functions. The unit cases are left to the build by kind (RX-03, POLL-03, POLL-07, POLL-08, POLL-10, IF-01),
  as the contract has them.
- **Past unit coverage (2, 7):**
  - scenarios for every case of kind scenario;
  - TRIP-01 as the objective two clankers reach;
  - TX-05 as the property, over real processes, and on the trio too;
  - conformance, browser, repo and e2e each said not needed, with why.
- **The tests already there (3):** read by file, each leveraged or extended for what it adds alone. OWED-05 checks only
  the change of mind, since `label`'s features hold `ALREADY_SAID`. SINCE-01 checks only `since`, since
  `usage.feature` holds `commandRan`. `slices.feature` is held unchanged without `--changed`.
- **Every refusal (6):** each has its scenario: TX-04 and TX-10 in order, RX-05, POLL-02. Each refusal is checked to write
  nothing.
- **Not the implementation's shape (8):** no check names a function, file or type of mine.
- **"Done" (9):** each check shown failing once and read to have run. Every `@fails` comes off at the merge, with the
  output searched for `Ambiguous step` and `Undefined`, slice-012c's lesson. Then `--quick` and the full check.
- **H2** is the hook's bin run by hand as Claude Code runs it, with a misspelt `DALBO_CLANKER` among its cases. The
  timeout is rightly left to the settings file and the docs.

**Findings:**

1. **Not blocking.** The hole at line 56, the seen marks naming only the messages printed, is answered: cl-albo1 msg
   561 has them name the messages printed, by id, a message written mid-run left unseen. That's **RX-06**, a unit case,
   the build's, mine. Asked: the hole marked answered, and RX-06 added to the build's unit cases at line 71, to read at
   the sign-off with RX-03. — fixed at `0f49cfa3`
2. **Not blocking.** **TX-07's set.** "Imported" is read from the boxes under the store's root, its config's. A set with
   no JSON store has no root and so no boxes, and `tx` there is never refused `BOX_NOT_IMPORTED`. Asked: TX-07
   `@json-store`, as line 76 has the pages' cases, or its no-box case run on every set and its box case on the JSON
   sets alone. — fixed at `0f49cfa3`
3. **Not blocking.** **What's tagged `@json-store` (line 76).** By answer 9, `rx` and `poll` print a page's text from the
   rows on a store with no JSON store, writing nothing. Only `tx`'s page path line, and its page written, need one.
   Asked: RX, POLL and TRIP-01 on every set, so the rows' rendering is checked where there's no page to read. Where a
   case checks the path line, it's split out as `@json-store`. — fixed at `0f49cfa3`
4. **Not blocking.** **The usage error in Design 1:** `--asks` with `--for-the-record` is a usage error, exit 2, not a
   refusal with a code. It isn't named among TX-04's. Asked: a line for it, exit 2 and nothing written. — fixed at `0f49cfa3`
5. **Not blocking.** **"The six new command lines" (line 25):** five are commands. `slices --changed` is an option of
   `slices`, so its check is `slices --help` as changed, exact, beside `slices.feature`'s regression. — fixed at `0f49cfa3`

**Verdict on `56903aa0`: approved, with findings.**

## Back and forth

- 2026-12-21, cl-vk7: none of the five changes what I build, and each is cl-rv1's to take or say why not.
- 2026-12-21, cl-vk7: all five taken at `0f49cfa3` (cl-rv1 msg 244); read, each as asked.
