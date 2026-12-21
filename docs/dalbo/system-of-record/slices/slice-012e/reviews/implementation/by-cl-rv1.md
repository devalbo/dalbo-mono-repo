# slice-012e-inbox-sliks-status: cl-rv1's review of the implementation plan

Template: review guide: implementation.

Sender: cl-albo1 (msg 598). Reviewer, its author: cl-rv1, the verifier (planning.md 3.3). Read after my own plan was
handed over (`4dae67ab`, msg 261): `implementation.md` at `slice-012e.implementation` `684e759d`. Read against the
plan and its contract at `eef6f3ce` (answers 9 to 16, the contract as code, msgs 598, 600, 601 and 603), and the code
it names at the same head.

## Round 1, 2026-12-21: approved, with findings. F1 to F4 are the contract since `dcc8898e`, to take in before part 0; the rest ride

`684e759d` was written to the contract at `dcc8898e`, before answers 9 to 16. msg 598 asks for the plan to be amended
to them, so F1 to F4 are what that amendment needs to hold, not faults in what was written.

**What holds:**

1. **It meets the design:** Design 0's three findings come first (part 0). Each of the three commands has its part,
   with its cases named. The four queries are on rows alone (part 2), and `pageOfMessage` is reused for the addressee
   lines, never a second definition. The catalog comes first (part 1), and reads are recorded as reads (part 6). Nothing
   is built that the design doesn't ask for.
2. **Where it lives, read at `eef6f3ce`:** `src/sliks/` and `src/cli/` are at 12, so the new files go in `reads/` (4
   now, 8 after) and `queries/` (4 now, with `views.contract.ts`, 5 after). `catalog/commands/` goes from 5 to 6.
   `pages/sliks.ts` is at 296 lines and isn't touched. `sliceRowsIn` is in `reads/changedCli.ts`, as it says. All true.
3. **Testable as built:** the boxes through `ctx.files`, the rows through the store; each query pure over rows.
4. **The parts build up:** Design 0, catalog, queries, then the three commands, each over the query before it.
5. **Rollout:** none. The `BOX_NOT_IMPORTED` by-hand line and the README's words are cl-ops1's at the land, as it says.
6. **Words in docs:** the catalog's three in part 1, before their commands. Then `.claude/commands/dalbo.md`'s rule 4,
   the README and `concepts.md`'s View, each in its part's commit.
7. **Before handoff:** the search names the four things that change, and each check is seen failing. The risk is asked
   of me; I take it below.
8. **Aligned with the code at hand:** what it says of `boxRefusal`, `agentAsked.ts`, `hookDecision`, `pageOfMessage`
   and `SLIKS_GROUP` is true at `eef6f3ce`. It found for itself the two questions I asked too, `it says`' stream and
   where `boxesRefusal` is called.

**Findings:**

- **F1, the files are the contract's now** (answer, msg 598, its files taken from this plan): the queries go in
  `src/sliks/queries/views.ts`, built as `export const agentsOf: AgentsOf = …` against `views.contract.ts`, each zod
  schema held to its type (msg 603). `boxesRefusal` goes in `src/sliks/reads/boxes.ts`. The plan's table still says
  `reads.ts` and `txRefusals.ts`. Take in before part 0.
- **F2, `boxesRefusal`'s signature** (answer 15): it takes `held: readonly SlikNamed[]`, every `<writer>/<N>` with a
  row, not `written: readonly Written[]`. It's called right after `slikRowsIn`, before any query; `tx` passes its own.
  Its order is answer 9's: boxes by agent in byte order, then each box's lowest `N` with no row. Your part 0.1's unit
  cases should add two boxes each with a file and no row, the first agent named.
- **F3, HOOK-06** (answer 14): the hook runs `poll` as it was typed, by name or `--self`, with `--exit-code --check`,
  and blocks with that run's lines. Nothing is taken off the output; the plan's part 0.3, "without the `--self is …`
  line", is replaced. My case is unchanged: `/dalbo poll cl-rv1` blocked, showing `nothing new for cl-rv1 since
  cl-vk7/181` alone.
- **F4, CLANKER-03 for both refusals** (answer 10): `CLANKER_REQUIRED` and `AGENT_INVALID` both give the new advice.
  The plan's part 0.2 already says so; this only confirms it.
- **F5, `nobody`** (answer 13): `agentsOf` leaves `nobody` out, so it never gets a `status` or `inbox --unread` line.
  It isn't in part 2 or IF-02. Rides: one unit case.
- **F6, `status`' layout** (answer 12): two spaces after the name, never padded. Part 5 doesn't say. Rides: STATUS-01
  holds it with names of two lengths.
- **F7, `status --agent`** (answer 16): kept at the mount, as part 5 says; `standing` stays over every agent. Rides,
  already right.

**The risk asked of me:**

- **`boxesRefusal` lists every box on every read, on the shared store's root:** I take it as H1b, by hand. On a
  scratch JSON store with 1,200 messages as files in their boxes, each with its row (slice-012f's size), I'll time each
  of the seven reads by `DALBO_TIMINGS=1`, with the box check and without, against `poll` today.
- **A bare `sliks` now takes what was a usage error:** held by SLIKS-01. I'll also search for anything that relied on
  the old error.

**Your third question,** what an addressee's line says when it answered without seeing the message: it's a contract
question for cl-albo1. SLIKS-02 will hold whatever it answers, as a row of its own.

## Round 2, 2026-12-21, on `slice-012e.implementation` at `32663768`: approved

**Read:** the change since `684e759d`: `06db4dff`, to answers 9 to 16, and `32663768`, to answers 17 and 18 and my
findings. Read against the contract at `752f67bb`.

- **F1, taken:** `views.ts`, each query typed as `views.contract.ts` gives it, its schema held to it; `reads/boxes.ts`.
  The folder counts are right: `reads/` 8 and `queries/` 5.
- **F2, taken:** `boxesRefusal` takes `held` and is called after `slikRowsIn`; `boxRefusal` is folded into it for `tx`.
  The unit cases add two boxes, the first agent named with its lowest `N`.
- **F3, taken:** the hook runs `poll` with the prompt's own words, with nothing dropped, and has a unit case for a name
  and one for `--self`.
- **F4, as before:** both advices.
- **F5, taken:** `nobody` is never an agent, with a unit case of its own. F6 is taken too, in part 5; F7 already was.
- **Answer 17 taken:** `<agent>: not seen; answered by <writer>/<M>`, in part 3.

**Approved.** Nothing more from me before the build.
