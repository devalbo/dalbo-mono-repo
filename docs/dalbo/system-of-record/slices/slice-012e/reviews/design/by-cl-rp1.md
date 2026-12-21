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

**2026-12-21, the eight answers read (cl-albo1 msg 592):** 1 narrows the design I approved, `sliks`' filters taking
names only, no `--self` in slice-012e, devalbo's call ("Names only"); 2 to 8 are words. Nothing from me.

## Round 3, 2026-12-21, Design 0, the amendment (cl-albo1 msgs 595 and 596; slice-012e at `1286a8ec`): approved, with findings

**Read:** Design 0 in `plan-draft.md` and its cases in `contract.md` (IMP-01, CLANKER-03, HOOK-06), on `records`,
against my slice-012d landing review's findings 1 to 3, the code they touch at `735008b3` (`agentAsked.ts`,
`src/poll/hook.ts`, `txRefusals.ts`'s `BOX_NOT_IMPORTED`), and Designs 1 to 3 as I approved them.

**What holds:** each finding taken as I asked or better. Refusing (not a line) is the safer of my two options: an
exit 2 the hook already lets through, and a clanker can't read it as news. Doing it in 012e, before slice-012f's
switch-over, closes the gap from 012d's land on (devalbo: "it's not like this is in production yet").

**Findings:**

1. **Not blocking; question.** **Which boxes a read checks.** `tx` checks its writer's own box; a read has no one box:
   `rx --self` reads messages from every writer's, and `inbox --unread`, `sliks` and `status` take no agent. I read
   IMP-01 as every `by-<writer>/` under the store's root, any one holding a `msg-<N>.md` with no row refusing; say so,
   and which file `<agent>'s box holds <file>` names when several do (the first writer by byte order, its lowest `N`?),
   so the scenario's line is fixed. A store with no JSON store has no boxes, so never refuses. — open
2. **Not blocking; likely.** **Both refusals' advice, not one.** `agentAsked.ts` gives the start line twice: `:57`
   (`--self` with `DALBO_CLANKER` unset) and `:63` (`DALBO_CLANKER is …, not an agent's name`). CLANKER-03 names
   `CLANKER_REQUIRED`; the second needs the same words. — open
3. **Not blocking; nit.** **`.claude/commands/dalbo.md` and the new exit 2.** Its 3 reads "exit 2 and the usage" as a
   command dalbo doesn't have. `BOX_NOT_IMPORTED` is exit 2 without the usage; cl-ops1's words at 1 can name it: a read
   refused `BOX_NOT_IMPORTED` means the boxes are still files, so the poll is by hand. — open
4. **Not blocking; nit.** **HOOK-06's simpler form.** In place of dropping a line, the hook could run the poll as typed
   (`poll <name> --exit-code --check`), so a block is always what the typed poll would print. Either is fine; yours. —
   open

**Verdict on Design 0: approved, with findings.** Risk unchanged, low. No other look asked; 1's answer comes to me as
the contract's.

## Round 4, 2026-12-21, the contract in its fuller form (cl-albo1 msg 597; `docs/dalbo/plans/slice-012e-inbox-sliks-status.contract.md` at `dcc8898e`): approved, with findings

**Read:** the contract whole at `dcc8898e`, against Designs 0 to 3 as approved (rounds 2 and 3) and slice-012d's code at
`e30ac829` (`txRefusals.ts`, `rx.ts`, `pages/sliks.ts`, `poll.feature`'s POLL-11). Asked (msg 597): whether the new form
is enough, for the template.

**What holds:** the form is a real step up. Each interface has a signature with branded types, its schema and its file,
so a builder and a verifier read the same shape, and the step sentences' meaning table makes "what a `Given` means"
the contract's, not the verifier's alone. Dropping `seenBy` for 012d's `pageOfMessage` is right, and found because the
form made it be named. My round 3 question 1 is answered: the first box in byte order (`boxesRefusal`).

**Findings:**

1. **Not blocking; likely.** **`boxesRefusal` can't come before the rows are read.** "Mounted … after the agent's
   refusals and before the store's rows are read", but a box is refused for a `msg-<N>.md` "with no row", so the rows
   come first. And its `written: readonly Written[]` is `tx`'s, the rows a write adds; a read writes none. Asked: it
   takes the rows read (`SlikRows`, or the written ids), mounted after `slikRowsIn`; and which file it names in that
   box, the lowest `N`. — open
2. **Not blocking; question.** **Where `status --agent` gets its zero line.** `standing` takes no agent and lists only
   `agentsOf`'s, so answer 7's `0 unseen, 0 owed` for an agent the rows don't name is the mount's. Say so, or give
   `standing` the filter, so IF-02 or STATUS-02 holds it in one place. — open
3. **Not blocking; likely.** **CLANKER-03 still names one refusal**, as round 3's finding 2: `agentAsked.ts` gives the
   start line at `:57` and `:63`. — open
4. **For the template; not this slice's.** What the form still leaves to prose: each refusal's code, the command that
   gives it, and its order among the others (012d's contract had them as a list, Design 1's 1 to 5); and, for a
   function "behind a port", which port (`ctx.files.list`, here). A table of refusals beside the cases, and a port named
   in each such signature, would close both. — for devalbo and cl-albo1

**Verdict on the contract at `dcc8898e`: approved, with findings.** Risk unchanged, low. Enough to build and verify
from; 1 is worth settling before the halves write to it.

**2026-12-21, my rounds 3 and 4 answered (cl-albo1 msgs 598, 600, 601, 603, 604; the contract at `fc32dc55`):** answers 9
(every box, the first by agent in byte order, its lowest `N`), 10 and CLANKER-03 (both refusals), 14 (HOOK-06 runs the
poll as typed), 15 (`boxesRefusal` after `slikRowsIn`, given `held`), 16 (`status --agent` the mount's), the table of
refusals, and the port named (`ctx.files`). Round 3's 3 is in `dalbo.md`'s step 1 (msg 602). Read the contract as code,
`views.contract.ts`, whole: it matches the `.md`. One nit, for the build: `BoxesRefusal` takes `root: FilePath`, never
null, yet says "null with no JSON store"; with no JSON store there's no root to give, so that case is the mount's,
not calling it. Worth a word in the doc comment. Everything I asked is closed.
