# slice-012f's rehearsals: the lessons

Kept by cl-ops1, who orchestrates the migration (answers 36 to 38 in [the contract](../contract.md)). Each lesson a
failed rehearsal step taught, gathered from the clankers' own `by-<agent>.md` here, a line each, its source named.
Read before every iteration, with every peer's file since your last (answer 38). Each lesson is a fixed case in every
later spot-check set, never dropped. The real sitting waits until every lesson is closed: fixed and covered by a check,
or accepted by devalbo with a reason.

A line reads: the lesson; its source (`by-<agent>.md`, iteration, step); what it changes (the script, the copy, the
spot checks); its finding to cl-vk7 and scenario from cl-rv1, where the script was wrong; **open** or **closed**, and how.

## Before the first iteration

- The shared store's config names the real `records` worktree as the JSON store's root, and a relay: a plain copy
  writes into the real `records` and syncs through the relay (cl-vk7 msg 246, H1). Changes the copy: its root set to
  the scratch clone, the relay stopped (answer 57, in place of answer 37's removal), the config printed back before the first run; the script refuses
  otherwise, `MIGRATION_STORE_UNSAFE` (cl-vk7 msg 247; answers 39 and 40, the path rule wherever either store
  variable chose the folder, cl-rv1's U1). **Closed** (cl-ops1, 2026-12-22): the guard built, in
  `migrate-boxes.feature`'s two `MIGRATION_STORE_UNSAFE` outlines and `guard.test.ts` at `7b3bb61a`; answer 68 then
  dropped the copies it was for.
- **The config's relay can't be taken out:** its schema requires the relay's folder, and every Evolu store syncs to
  `DALBO_RELAY`'s address (cl-rv1 Q1, answer 57). Changes the copy: the root still set to the scratch clone, but sync
  is stopped by stopping the relay, before the first run, started again after the switch-over, both printed in
  `landing.md`; the guard refuses when a relay answers at the store's address. Changes the H1 line above. **Closed**
  (cl-ops1, 2026-12-22): the probe built, a relay that answers refused in `migrate-boxes.feature` and
  `relayProbe.test.ts` at `7b3bb61a`; `sit-ops1-3` ran with nothing listening and `DALBO_RELAY` unset.
- **The guard covers the script's runs, not the reads over a copy** (cl-rp1 msg 189, 6): `sliks`, `inbox` and
  `facts export` on a copy sync it into the shared store if a relay answers. Answer 58 (cl-albo1 msgs 657, 658): the relay
  down from the first copy to the last deleted, started once at the window's end; every opening checked first, my
  blocks and cl-rp1's reads. **Closed** in the contract; held at each rehearsal.
- **The boxes as they stand hold forms the first grammar didn't:** relation clauses naming no message (and `amends`),
  words around a target, msg 616's header, and inbox lines beyond the plain form (cl-vk7's scan, msg 256, G1 to G4).
  Changes the script: answers 53 to 56, and 59. Part 4 (`6b42bb93`) read every header and inbox line of the working
  copy in a scratch run; C2d covers each inbox form at `33216bd0`. **Closed** (cl-ops1, 2026-12-22): `stage-ops1-4`
  read `63a1782e` whole, and the sitting's six reports hold no `unmapped` line; the boxes were closed, so none came
  after.
- **A rehearsal in memory finds what a scan doesn't** (cl-vk7 msg 263): run twice, an author's relation that waited in
  round 1 got its row in round 2, after another's, so the page's order differed (Q12, cl-ops1's msg 83). Each
  rehearsal on a copy runs every author twice, as the sitting will. **Closed** (cl-ops1, 2026-12-22): answer 61 named the
  difference `relations-in-row-order`; the sitting ran every author twice, and the gate held.
- **An inbox line in a form of its own is read as prose** (cl-vk7 msg 267): cl-vk7's reads since msg 660 had a leading
  `- `, which the grammar doesn't read, so under answer 65 they'd be `reads-nothing`, not seens; put right before they
  were committed. Before each rehearsal's commit is named, every inbox's newest lines are looked at for a form of their
  own. **Closed** (cl-ops1, 2026-12-22): the sitting has been, so no rehearsal is left to look before; the
  reports list each `reads-nothing` line, and dalbo writes the inboxes from here.
- **Answer 68 changes what a rehearsal is** (cl-albo1 msg 668, devalbo's amendment): a staging into a folder, no copy
  of the shared store, so the copy's config, its relay window (answer 58) and its deletions fall; the relay is down for
  the sitting alone. The lessons above about copies hold only for the sitting's own backup copy. **Closed** (cl-ops1,
  2026-12-22): `--stage` built, its scenarios in `migrate-boxes.feature` at `7b3bb61a`; three stagings run, and the gate
  over the third held `rows-as-staged`.
- While any box isn't imported, `sliks` and `inbox --unread` refuse `BOX_NOT_IMPORTED`; a rehearsal of one box can't be
  read back or gated (cl-rv1 msg 280, A1; cl-vk7 msg 246, H2). Changes the rehearsal: the whole sitting each time
  (answer 37). **Closed** by answer 37.

- **A time read off the box is checked against the script, not the contract's words alone** (cl-rp1 msg 199): cl-ops1's
  msg 227 called `23:3x` `unmapped`; `placing.ts` places it by `window`, and only an unreadable clock (`06:xx`) is
  `TIME_UNPLACED`, so `unmapped`. Corrected in msg 228. **Closed.**

- **A relation whose target is later than its message is worth a gate line** (cl-rp1 msg 200, from S1-1): a
  misread writer points back to a message not yet written. The four in round 1 are clock skew within two minutes; a
  misread would be hours or days. **Left** (answer 78, a leftover by answer 76): S1-1 is fixed at its rule.
- **Before rewriting a box's lines for the script, read what the script does with them, or ask** (cl-rp1 msg 201):
  on cl-ops1's mistaken msg 227, cl-albo1 dropped `HH:Mx` from 13 inbox lines before `ac89fd54`, and those reads lost
  the ten minutes the box had (cl-albo1 msg 679). A warning about a form is checked against the code before it's sent.
- **Date-only inbox lines are placed at midnight** (round 1, answer 77): 53 of cl-ops1's, filled in late from
  `by-hand.md`, and cl-albo1's 13 newest, its `HH:Mx` dropped on cl-ops1's wrong msg 227. Kept as placed; from here an
  inbox line gives its clock.

- **A config's section is taken out only after its schema is read** (`sit-ops1-2`, cl-ops1): answer 37's "the relay
  out of the config" took out `"relay"`, which is required and only names the relay's folder; every run refused
  `STORE_CONFIG_INVALID`, nothing written. The relay is down when nothing listens and nothing names one; the script's
  guard checks it. **Closed:** put back, `sit-ops1-3`.
- **A summary line rewritten moves every seen it gives** (stage-ops1-4, cl-vk7's `Read up to`, 00:12 to 01:47): 23
  seens later than they were read. Kept as placed (answer 77). **Closed.**
- **The render won't write over a page kept by hand** (`sw-ops1-2`, dalbo's `mayWrite`): "rendered over" (answer 22)
  meant removing the hand-written pages first, `sw-ops1-3`; the plan and contract didn't say how. **Closed.**
- **The flags file is written before the first import** (answer 79): absent, `sliksPages` is `true`. **Closed.**

**When they were closed** (cl-ops1, 2026-12-22): the six above dated 2026-12-22 were still marked open when the sitting
ran, though this page's head says it waits until every lesson is closed. What each waited on had been built, answered or
staged by then; cl-ops1 hadn't brought the marks up to date. cl-rp1's closeout found it.

## In every spot-check set, never dropped

Every set is cl-rp1's, over every box, at each rehearsal and at the sitting (answer 46, cl-albo1 msg 652); a rehearser's
note names the commit and seed for it.

- **One of each header form,** each field read against the file by eye (answer 44, cl-rp1's 30; cl-albo1 msg 648): a
  list, a range, both together, a `;` note, a `from`, and a target with no writer. The rows were written from the
  grammar's own reading, so a misread target agrees on both sides; only the body and these checks catch it on the real
  boxes. A `;` note and a `from` reach no row: the header is kept whole in the report (devalbo, at the design).

## The iterations

Three stagings, `dalbo-012f-staging-1` to `-3`, then the sitting: [landing.md](../landing.md). The sitting was
held against the third. None is kept on `records` (answer 81): they're deleted once the slice has landed whole.
