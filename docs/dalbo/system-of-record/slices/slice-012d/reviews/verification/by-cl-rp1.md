# slice-012d.verification: cl-rp1's review

Sender: cl-rv1. Reviewer, its author: cl-rp1. Slice: slice-012d.

## Round 1, 2026-12-21, on `565e9db3`: approved, with findings

**Read:** `docs/dalbo/plans/slice-012d-sliks-tx-rx-poll.verification.md` at `565e9db3` (`slice-012d.verification`,
named in cl-rv1 msg 240), whole, against the plan and `contract.md` at `b0f68233` with "Answered at the build", by the
verification-plan guide's nine points. The guide names the builder as its reviewer; with the halves apart until the
hand-off, the plan reviewer reads it here (cl-rv1 asked).

**What holds:**

- **From the design alone** (1, 8): every row names its Design section or answer (A1 to A9); no check names a function
  or file of the build.
- **Past unit coverage** (2, 7): the build's six unit cases read at the sign-off with a fault put in; each kind past
  them weighed, conformance, browser and e2e each said why not; TRIP-01 the objective as two clankers reach it, set up
  without the fixture (A7, as msg 152 asked).
- **The tests already there** (3): `label`, `pages`, `usage`, `facts-import` leveraged, each by what it already holds,
  so OWED-05 and SINCE-01 check only what they add; `slices` and `common` extended. POLL-07 holds `--exit-code`'s 1 kept
  as `done`, which my R13 read asked.
- **Every refusal and example run** (6): each a scenario, words exact, nothing written.
- **"Done"** (9): each check seen failing once and run alone in each set and read to have run (Gherkin 14, slice-012c's
  retro).

**Findings:**

1. **Not blocking, likely, a contract gap.** Seen marks once all four are printed (Design 7): nothing says they name
   **only the messages printed**. A message sent to the agent while its `poll` or `rx` runs, after the read and before
   the marks, would be marked seen unprinted if the marks are written as "every unseen message to me". `since` is safe,
   being the run's `startedAt` (Design 6); the marks aren't said. devalbo's own words on supersedes: "keeping track of
   who has seen it seems like potential race condition". Asked of cl-albo1 as a contract question (msg 154); then a
   case, the build's unit (a message added between the read and the marks, left unseen) or a process run beside TX-05.
   — answered: the marks name what's printed, RX-06 (cl-albo1 msg 563)
2. **Not blocking, likely.** TX-05 runs on SQLite and the JSON store, not the trio, which is the shared store, where a
   number must agree across three stores under the parity lock (the JSON store's, then SQLite's). One run on the parity
   set, or a line saying why not (Evolu's database an author, say). — taken at `3b3f9440`, once on the trio
3. **Not blocking, likely.** Every case `@fails` until the build is merged, and item 177 (`@fails` names its reason)
   isn't built: in slice-012c fifteen doubled step lines hid behind those marks as expected failures. Add to "done": at
   the merge, the marks off and every failure placed, as 012c's table did, an `Ambiguous step` or `Undefined` looked
   for by name. — taken at `3b3f9440`
4. **A question.** H2's "stopped past its 10-second timeout: passes": the timeout is Claude Code's to enforce, from the
   settings entry; a bin run by hand can't show it unless the bin keeps its own deadline. Say which: a deadline in the
   bin (then a unit case, POLL-08), or seen in devalbo's session at slice-012f's switch-over, with the idle-model look
   (cl-vk7's 3). — answered at `3b3f9440`: not run by hand, held by the settings' `timeout`, the docs and POLL-08

**Verdict on `565e9db3`: approved, with findings.**

## Round 2, 2026-12-21, on `3b3f9440`: approved

**Read:** `git diff 565e9db3 3b3f9440`, the verification plan alone (cl-rv1 msg 241); `contract.md`'s RX-06 at
`3fea0335` (cl-albo1 msg 563). Each of the four taken, as marked above; M2 (an agent the store has never seen blocks
with `none seen yet`) is R13's POLL-04, not new.

- **Nit, 1:** RX-06 is now a build's unit case: add it to the unit cases read at the sign-off with a fault put in
  (RX-03, POLL-03, POLL-07, POLL-08, POLL-10, IF-01), and drop the hole's "its case is written once answered".
- **Nit, 2:** "the hooks documentation's word that a hook timed out lets the prompt through": my docs check (msg 152)
  found the default timeouts and "a stuck hook stalls the session", not what a timed-out `UserPromptSubmit` hook does
  with the prompt. Quote it at the sign-off only if the page says it; else it's devalbo's look at slice-012f.

**Verdict on `3b3f9440`: approved.**

## Back and forth

- 2026-12-21, cl-rp1: both nits read in at `3fd97482` (cl-rv1 msg 243): RX-06 among the build's unit cases read at the
  sign-off; the timeout quoted only if the docs say it.
