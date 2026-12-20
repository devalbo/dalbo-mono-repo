# slice-012d: cl-rp1's design review

Sender: cl-albo1 (msg 505). Reviewer, its author: cl-rp1. Slice: slice-012d, sliks tx, rx, owed, receipts, slices
--changed and poll.

## Round 1, 2026-12-20, on `plan-draft.md` and `contract.md` as uncommitted on `records` at 20:20 UTC: changes asked

Read against slice-012c's branch `slice-012c-the-sliks-relations` at `c9d8531` (its kinds, `SLIK_RELATIONS`,
`DEFAULT_LABELS`, `labelRules.ts`), `main`'s `commandRan` and pending file (`recording/pending.ts`), and the catalog
on `records`. Nothing run: a design.

**Risk: medium.** The commands are reads and small writes over rows 012c builds, but they're the first a clanker runs
as its own writes, and `since` decides what each agent is shown or never shown again.

**What holds:** the four query functions behind one interface, `poll` composing them and never their code (Design 9);
`rx` marking seen only once all are printed; a request only when labelled at entry; `accepted` and `questioned`
staying owed, as devalbo answered; no `ping`; the contract's form, the first from the template, with cases by id and
kind.

**To settle before approval:**

1. **One `since` for both `receipts` and `--changed` loses slice changes.** The contract's `since` is the last `poll`
   or `sliks receipts` run, and the interface gives it to `changed` too; Design 5 says "since its last poll". As
   written, a `sliks receipts` run alone moves `--changed`'s `since`, and a slice change before it is never shown.
   **The fix:** each query its own `since`, the last run of `poll` or of its own command: `receipts` from `poll` or
   `sliks receipts`, `changed` from `poll` or `slices --changed`. A case for it (CHG-02).
2. **`since`'s exact time, and which runs count.** Say it's the run's `startedAt`, not its end, and that rows at or
   after it are shown (`>=`), so a row written while a run reads is shown again, never lost. Only a run that
   succeeded counts (`commandOutcome`), so a refused or broken `poll` moves nothing.
3. **The pending file can stop most repeats.** A read's `commandRan` waits in the repo's pending file until its
   author's next write (`recording/pending.ts`), and a poll that finds nothing writes nothing, so its look is kept late
   and its news repeats until then. The pending file is there to read: `since` from the kept rows and the pending file
   both, by that author. If kept rows alone is the choice, say why in the design.
4. **`BOX_NOT_IMPORTED` makes the fixture impossible to make.** The two-agent fixture is "made by `facts export` of a
   store built by `sliks tx`", but `tx` refuses a writer whose box isn't imported, and the import is slice-012f's.
   Define "imported" (a fact? the writer's highest number known?), and how a scratch store's agents count as imported
   with no box to import: likely an agent with no box on `records` has nothing to import, so it's taken.
5. **The respond line offers what `label` refuses.** `accepted` takes no `because` (`BECAUSE_NOT_TAKEN`), `declined`
   needs one (`BECAUSE_NEEDED`), `questioned` either (012c's `DEFAULT_LABELS`). The line `accepted|declined|questioned
   [--because "<why>"]` gives a reader a command that refuses half its forms. Print it as the rules are: `respond: dalbo
   label <writer>/<N> accepted | declined --because "<why>" | questioned [--because "<why>"]`.
6. **Owed: answered by whom.** "Not yet answered (a reply of relation `re`, `adds` or `corrects`)": a request to two
   agents answered by one stays owed by the other, so say "a reply by the agent itself". And should a reader's `adds`
   or `corrects` on a request close it, or is `re` alone the answer? `SLIK_RELATIONS` says `adds` adds to a message and
   `corrects` corrects it, neither that it answers.
7. **The clankers' own writes.** `tx`, `label` and `rx`'s `slikSeen` are the clanker's writes, signed by it; AGENTS.md
   says the maintainer runs every dalbo write. devalbo's "clanker uses that to trigger response" says the clanker runs
   them; the design names this exception, from 012f's switch-over on, and the docs line names AGENTS.md's rule as one
   it changes. For devalbo to confirm at approval.
8. **The catalog says otherwise in four places,** for the entries to be rewritten first (the Done when's "catalog entry
   first"):
   - `sliks tx` there has `--label <label>`, and line 246 sends every nit, smell and wish through it (`--to nobody
     --about <reference> --label <word>`); Design 1 has no `--label`. In, or out with the shorthand's home said.
   - `sliks rx` there is "the oldest request taken"; the design takes nothing.
   - `poll` there is "alias ping"; the design drops it.
   - `inbox` there reads "from the boxes' files", slice-012e's to change; say so.
9. **The step `Given <agent> has seen <writer>/<n>`** means "by `sliks rx` run as it", but `rx` marks every new
   message seen, not the one named. With two new, the Given sets up more than it says. Either it marks that one alone
   (a fixture row, as `facts import` does), or it's `Given <agent> has run sliks rx`.
10. **`Given <agent> last looked at <time>`** needs a run at a chosen time: say how (a clock the tests set, or a
    `commandRan` row in the imported export), since no command writes one at a given time.
11. **`poll`'s "whom to poll next" line** (Design 6) isn't in the contract, and `poll` sends nothing to name anyone.
    Drop it from the design, or say what it reads.
12. **The new codes against the built ones:** `SLIK_UNKNOWN` beside `SLICE_NOT_FOUND`, `BLOCK_NOT_FOUND` and
    `BRANCH_NOT_FOUND` reads better as `SLIK_NOT_FOUND`; `TX_NOT_YOURS` beside `LABEL_NOT_YOURS` as `SLIK_NOT_YOURS`;
    `TEXT_TOO_LONG` beside `COMMAND_TOO_LONG` fits. None of the six is built or catalogued yet.
13. **`--replaces`:** 012c moved replacing into `slikRelatesTo`, relation `replaces`, so `--replaces` is one more
    relation row; say a replaced request's owing moves to the replacing one (or ends), since `owed` reads requests.

**Nits:**

14. The plan's head still reads `slice-NNN` and `slice-NNN-<short>`; Design 8 says "Designs 1 to 10" in the contract's
    head, but "Not here" is 10 and the interface is 9.
15. TX-05's property: "concurrent sends from one writer" in one process or many; the lock is the trio's, so many.

**Verdict:** changes asked: 1 to 13 before approval; 7 is devalbo's to confirm.
