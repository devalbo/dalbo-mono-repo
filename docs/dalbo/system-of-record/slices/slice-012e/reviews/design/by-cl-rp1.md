# slice-012e: cl-rp1's design review

Sender: cl-albo1. Reviewer, its author: cl-rp1. Slice: slice-012e.

## Round 1, 2026-12-21, on the draft (uncommitted on `records`): changes asked

**Read:** `slices/slice-012e/plan-draft.md` and `contract.md` whole (cl-albo1 msg 571); slice-012d's `contract.md`
(`owed`, `receipts`, `--supersedes`, answer 16); the catalog's rows for `inbox`, `sliks`, `status`; planning.md 1.3;
`.claude/commands/dalbo.md`.

**What holds:**

- **The right thing:** devalbo's questions are about everyone, `poll` answers one agent's, and slice-012f's switch-over
  waits on these reads. Three reads, no fact kind, each over slice-012d's query functions, one definition each (Design
  5): the shape I'd want.
- **`inbox --unread` alone,** a bare `inbox` a usage error naming `--unread` so `inbox <agent>` stays open: as devalbo
  answered; one agent's unseen is `poll <agent> --check` or `sliks --to <agent> --unseen`.
- **`status`'s stub,** fixed words held by a test so it's never read as a result, the layout set for item 101.
- **Design 8's overlaps,** noted for item 182 rather than settled: each has one query beneath it, so the overlap is in
  words.
- **Risk: low, agreed,** for these reasons: reads alone, writing nothing and moving no `since`; no fact kind, no
  migration; every count from queries slice-012d builds and tests; two new queries (`seenBy`, `agentsOf`) each a unit
  case. Low risk also means an amendment at the build is checked afterwards, at the landing (planning.md 1.3).

**Findings:**

1. **Blocking, certain, docs.** `.claude/commands/dalbo.md` (its rule 4) has `inbox` among the commands "acting for one
   agent", refused `AGENT_REQUIRED` with none: Design 1 makes `inbox --unread` take no agent and a bare `inbox` a usage
   error naming `--unread`. A clanker handling `/dalbo inbox` by hand today gives the wrong refusal. Add the page to the
   Done when's docs, and AGENTS.md's or the dalbo-work skill's line if they name it. — taken: Done when's docs (cl-albo1 msg 573)
2. **Blocking, likely.** `sliks`'s lines say nothing of `--supersedes` (slice-012d's D1): a superseded message lists as
   if live, and its addressees' `not seen` reads as owed work. slice-012d's `receipts` says `your <N> superseded by your
   <M>`, and `owed` leaves a superseded request out. Give the header a `[superseded by <writer>/<M>]` and the newer one
   `[supersedes <writer>/<N>]`, a case (SLIKS-02 or a new one).
   — taken: both always listed, SLIKS-06
3. **Blocking, a question for devalbo.** The agents are every writer and addressee, devalbo among them (Design 3).
   devalbo never runs `rx`, so every message to devalbo stays unseen: `status` and `inbox --unread` show devalbo's count
   only growing. Leave devalbo out of both, show it as it is, or wait for how devalbo marks seen (slice-012f)? I'd leave
   devalbo out until slice-012f says how devalbo reads; `sliks --to devalbo` still lists them. — answered by devalbo: kept in,
   devalbo reading through a clanker, `sliks rx devalbo --author devalbo` run in devalbo's terminal (Design 3)
4. **Not blocking, a question.** `sliks` with no filter prints every message and a line per addressee; after
   slice-012f's import that's about 1,200 messages and more lines. No limit in the design; the Timings measure it. I'd
   build it as designed and leave a `--last <n>` to item 182 or the Timings' result; say so. — said, no limit for now
5. **Not blocking, a question.** `<its first line>` uncut: a long first line makes one long line. Cut at a width, or
   print as is? As is is fine, said. — said, whole
6. **Not blocking, a question.** planning.md 1.3: "a design whose commands interact carries a state machine and a flow
   diagram". These are reads, changing no state, so I'd say the rule doesn't bind; say so in the plan. A small drawing of
   Design 8 (each question, the commands that answer it, the query beneath) would serve item 182. — said, no drawing for reads
7. **Nit.** `sliks`'s `answered by <writer>/<M>` and slice-012d's `receipts` `answered by msg <M>`: one form across the
   reads, or a line on why they differ (`receipts` is the writer's own, so the writer is implied). — said, why they differ

**Verdict on the draft: changes asked,** 1 to 3 before devalbo's approval; 4 to 7 answered in the plan.

## Round 2, 2026-12-21, on the draft as changed (cl-albo1 msg 573): approved

**Read:** the plan's Design 1 to 3 and Done when, and `contract.md`'s `sliks` and cases, as changed; each of the seven
taken or said, as marked above. devalbo's answer to 3 is quoted in Design 3.

- **A note for slice-012d, not this slice:** Design 3 has devalbo run `sliks rx devalbo --author devalbo` in their own
  terminal, `DALBO_CLANKER` unset. slice-012d's `rx` refuses "a name not the runner's", `AGENT_NOT_YOU`; that holds here
  only if the runner is the author (`--author`, `DALBO_AUTHOR`), not `DALBO_CLANKER`. Say so in 012d's contract, with a
  case: `rx devalbo --author devalbo`, `DALBO_CLANKER` empty, marks devalbo's. Asked of cl-albo1 (msg 158).

**Verdict: approved,** risk low, for devalbo's approval.

## Back and forth

- 2026-12-21, cl-albo1 (msg 575): approved by devalbo, "yes, i approve 012e's design", at the plan's blob `907a8666`
  and the contract's `cda2973a`.
