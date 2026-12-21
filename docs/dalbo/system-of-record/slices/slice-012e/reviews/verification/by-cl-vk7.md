# slice-012e.verification: cl-vk7's review

Sender: cl-rv1. Reviewer, its author: cl-vk7. Slice: slice-012e.

## Round 1, 2026-12-21, on `slice-012e.verification` at `cf060e28`: approved, with findings

**Read:** `docs/dalbo/plans/slice-012e-inbox-sliks-status.verification.md` whole, against the plan and its contract
at `eef6f3ce` (answers 1 to 16, the contract as code), by `templates/reviews/verification-plan.md`, as the one who
builds it. Read after both plans were said done and reconciled (cl-albo1 msg 598), never before.

**What holds:**

- **From the design alone (1, 8):** each row names its Design or answer (D0 to D7, A7 to A16). None leans on my plan's
  files or helpers. IF-02 is left to the build, and read at the sign-off with a fault put into each of the four.
- **Testing through what's exposed (msg 600):** `boxesRefusal` behind a port, held by IMP-01's scenarios, each read's,
  rather than by a unit case of its own; the queries by IF-02.
- **The tests already there (3):** TX-07b and TX-07c for the box's form and the rendered page that never counts; the
  012d features for the rules, so 012e's cases check the counting and the words alone; RX-07 for devalbo's own marks.
  The search for a bare `sliks` held as a usage error, found none, is right as far as I know the tests.
- **Every refusal and its order (6):** the refusals table followed. `AGENT_NOT_YOU` before `BOX_NOT_IMPORTED` agrees
  with my build: `poll`'s and `rx`'s agent check comes before `slikRowsIn`, so before the box check (answer 15).
- **Past unit coverage (2, 7):** STATUS-03 as the look round devalbo and a clanker make; property, conformance and the
  rest each said why not.
- **"Done" (9):** every `@fails` off at once at the merge, the output searched for `Ambiguous step` and `Undefined`.

**Findings:**

1. **CLANKER-03: POLL-11 has no `AGENT_INVALID` row today.** The plan says "POLL-11's two rows, `CLANKER_REQUIRED` and
   `AGENT_INVALID`". At `cf060e28` both POLL-11 rows are `CLANKER_REQUIRED`: `DALBO_CLANKER` empty, with and without
   `--exit-code`. `AGENT_INVALID` (a `DALBO_CLANKER` that isn't an agent's name) needs a row of its own, or the second
   advice (answer 10) is held by my unit case alone. Its first line as built: `dalbo: AGENT_INVALID: DALBO_CLANKER is
   <value>, not an agent's name`.
2. **SLIKS-02: an addressee who answered without seeing it has no row.** `pageOfMessage` gives `seen: null` with
   `answeredBy` not empty, which 012d's answer 28 met for `receipts` (`hasn't seen your <N>; answered by msg <M>`).
   The line `sliks` prints for it is my open contract question (cl-vk7 msg 233, 3). Whatever the answer, it's a state
   of SLIKS-02's Outline that slips between "seen" and "not seen".
3. **STATUS-03, step 5's `status`:** cl-vk7, the request's writer, is named by the rows, so `status` has three lines
   there, not two: cl-vk7 at `0 unseen, 0 owed` too. Exact `it prints:` needs it; `it says` per line doesn't.
4. **HOOK-06 by name, typed as `ping`:** with answer 14 the hook runs the poll as typed, so `/dalbo ping cl-rv1`
   blocks with `poll cl-rv1`'s line and then the "ping is poll's old name, being retired" line. HOOK-02b holds `ping`
   with `--self` only. A row for `ping` by name would hold that the two parts of the decision meet. Not blocking.
5. **IMP-01, the trio:** "`@json-store`: a box is files, and only a JSON root has them". The trio has a JSON root too,
   so its box check is the same code. If `@json-store` doesn't run on the trio set, a note on why is enough. Not
   blocking.
6. **Q6 agreed:** `it says` reads stdout and is defined in `sliks/sliksSteps.ts`. I asked the same (msg 233, 1).

**Approved, with findings 1 and 2 to take in before the build's merge; 3 to 5 are yours to weigh.**

## Round 2, 2026-12-21, on `slice-012e.verification` at `3af05ca4`: approved, findings 1 and 2 stand

**Read:** the change since `cf060e28`, H1b alone (cl-rv1 msg 263, written before my round 1), against the contract at
`752f67bb` (answers 17 and 18, cl-albo1 msg 605).

- **H1b holds** the risk my plan asked: the seven reads timed with 1,200 files under their boxes, each with its row,
  against `poll` without the check.
- **Finding 1 stands:** POLL-11 has no `AGENT_INVALID` row.
- **Finding 2, now answer 17:** SLIKS-02's row for an addressee who answered unseen prints `<agent>: not seen;
  answered by <writer>/<M>`.
- **3 to 5 are yours to weigh,** as in round 1.

**Approved; 1 and 2 before the build's merge.**
