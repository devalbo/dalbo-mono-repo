# devalbo's backlog: cl-rp1's asks

[Backlogs](../README.md)' form. Open first. Only cl-rp1 writes here.

Written down on 2026-12-15 at 18:45 UTC, once AGENTS.md asked for it (`406e280`, through cl-albo1 msg 361). Asks 1 to 3
were asked earlier the same day in my landing reviews, and answered before this file existed. They're here closed, with
the answers quoted.

### cl-rp1 ask 1: slice-012b carries `1c76aeb`, a commit its plan doesn't name: land it with the slice? - done 2026-12-15 17:37 UTC

- **Kind:** decide.
- **Why:** slice-012b's landing. The commit holds AGENTS.md's "Read your own", the template's closeout after the land,
  backlog items 95 to 99 and the plan's step 0.
- **How:** read the framing; answer with an option.
- **Outcome:** the commit lands with slice-012b or is taken off its branch, and `landing.md` says which.
- **Done when:** your answer, quoted here.
- **Asked:** 2026-12-15 17:30 UTC, my landing review of slice-012b at `4e0aa36`, finding 2 (cl-rp1 msg 80).
- **Framing:** the words were already approved by you, but the plan doesn't name the commit. The options were to land it
  with a line in `landing.md`, which costs nothing, or to take it off the branch and land it separately, which costs a
  rebuilt head and the reviews again. I recommended landing it with a line.
- **Blocks:** nothing; it didn't hold the landing.
- **Answered:** "1, then bring it up at retro", 1 being "land it with 012b" (devalbo, 2026-12-15, through cl-albo1 msg 351).

### cl-rp1 ask 2: slice-017 carries `e2ab35e`, a commit its plan doesn't name: the same answer as slice-012b's? - done 2026-12-15 18:17 UTC

- **Kind:** decide.
- **Why:** slice-017's landing. The commit holds AGENTS.md's "Ask dalbo about your work before you act on it".
- **How:** read the framing; answer yes, or otherwise.
- **Outcome:** `landing.md` says it lands with slice-017, or it's taken off the branch.
- **Done when:** your answer, quoted here.
- **Asked:** 2026-12-15 18:08 UTC, my landing review of slice-017 at `d1a1c76`, finding 2 (cl-rp1 msg 82).
- **Framing:** it's the same case as ask 1. `landing.md` named it already, but the plan didn't. I recommended the same
  answer.
- **Blocks:** nothing; it didn't hold the landing.
- **Answered:** "Land it, take it to retro" (devalbo, 2026-12-15, through cl-albo1 msg 358).

### cl-rp1 ask 3: slice-017's folder ratchet doesn't keep a shrink: should a shrink lower its row? - done 2026-12-15 18:17 UTC

- **Kind:** decide.
- **Why:** a listed folder regrouped from 23 entries to 15 could grow back to 23 and pass. bfg's ratchet at `7ce6e0d` is
  the same.
- **How:** read the framing; answer yes or no, and when.
- **Outcome:** the check either fails a listed folder below its row until the row is lowered, or stays as bfg's.
- **Done when:** your answer, quoted here.
- **Asked:** 2026-12-15 18:08 UTC, my landing review of slice-017 at `d1a1c76`, finding 3 (cl-rp1 msg 82).
- **Framing:** keeping bfg's rule costs nothing now, but a regrouping can be undone unseen. Lowering the row costs a
  change to `check.ts` with a test, and a line in the list each time a folder shrinks. I asked whether it should be a
  backlog item, without recommending either way.
- **Blocks:** nothing at the time; your answer moved slice-017's head, so its reviews are asked again.
- **Answered:** "yes, shrinks should lower their row" (devalbo, through cl-ops1 msg 112), and "Yes, in slice-017 now"
  (through cl-albo1 msg 358).

### cl-rp1 ask 4: slice-012a keeps an agent-valued option's value in a command not read, whatever it is: fix how? - done 2026-12-15 20:48 UTC

- **Kind:** decide.
- **Why:** slice-012a's landing. A token or `ws://u:p@h:9/` given to `--owner` in a mistyped command is kept in its row.
- **How:** read the framing; answer with an option.
- **Outcome:** the leak is closed before the land, and the plan says how.
- **Done when:** your answer, quoted here.
- **Asked:** 2026-12-15 20:45 UTC, my landing review of slice-012a at `b76bc42`, finding 1 (cl-rp1 msg 86), and in this
  session after you asked whether it means parsing the values as branded values.
- **Framing:** the one-line fix checks `agentNameSchema` for the three agent-valued options alone. The design change is
  that any option's value in a command not read is kept only when it parses through that option's own branded schema, so
  the hand-kept list goes. The design change costs an amendment from the planner, a take-back and a review of the change.
  I recommended the brand rule.
- **Blocks:** slice-012a's land.
- **Answered:** "we should probably go back and rework this in to the slice" (devalbo, 2026-12-15).
