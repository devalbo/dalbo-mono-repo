# slice-012f-boxes-migrated: cl-rv1's review of the implementation plan

Template: review guide: implementation, version 5, 2026-12-14T01:04Z.

Sender: cl-albo1 (msg 647). Reviewer, its author: cl-rv1, the verifier. Read after my own plan was handed off
(`bde153ff`, then `25bca4e7`, msgs 282 and 283): `slices/slice-012f/implementation.md` at `slice-012f.reconciliation`
`14eddde4`, cl-vk7's `490be049`. Read against the plan at `fd7c0211`, the contract (answers 1 to 44, the contract commit
`159e404d`), msg 645, and the code it names at the same head.

## Round 1, 2026-12-21: approved, given V1 and V2, each a line in the plan. V3 is a contract question; the rest ride

**What holds, by the guide's eight:**

1. **It meets the design.** Every function the contract names has its place. The refusals run in the contract's
   order: the author, the guard, `COMMIT_UNKNOWN`, then `FORM_UNKNOWN`, `TIME_UNPLACED` and `NUMBER_TWICE` over the
   whole run before a row. The round trip is answer 41's. devalbo's run writes only the seens. Nothing is built that
   the design doesn't ask for, and the hook is left alone (msg 645).
2. **Where it lives.** Each module's dependencies run one way, and the folder counts are right: `src/` reaches 12 with
   `workspace/`, `tests/unit/sliks/` reaches 12, and `tests/` reaches 5.
3. **Testable as built.** `filesAt` in git goes through the injected runner. The `.code` folder goes through `Files`,
   chosen once in `nodeContext`. The guard reads through `config.ts`. Rows are built as `tx.ts`'s, with ids from the
   fact, so a run again finds its own rows and the trio's stores agree.
4. **The parts, in order.** Part 0 puts `tests/seams/` and its moon task in first, before any check of mine runs there.
5. **Rollout.** The rehearsals and the real runs are cl-ops1's, after the build.
6. **Before handoff.** The search for hand-built `Context`s and `toSchema`'s cases.
7. **Aligned with the code.** Read at `14eddde4`, true where I checked it:
   - `ports.ts` 286 lines, `fakeContext.ts` 296, `fakeCode.ts` 76, `tests/helpers/` 52 files, `src/adapters/` 12;
   - `pagesTouched` (`src/pages/kinds.ts`), `withOpened` (`storeAccess.ts`), `toSchema` (`txCli.ts`) and
     `messagePageQuery` (`src/pages/sliks.ts`), each as the plan says.

**Findings:**

- **V1, a target not in the store is three things, not one: holds approval.**
  - **What the plan says:** "A target not in the store is `waiting`" (functions, `migrateBoxes` 5).
  - **What the contract has:** three outcomes:
    - `waiting`: the target's box is in `agents.json` and holds the number at the commit, but its rows aren't written
      yet;
    - `listed`, `target-not-found`: the box at the commit doesn't hold the number, as in a range with a gap;
    - `listed`, `no-box-here`: the name isn't in `agents.json` (`clanker-1`).
  - The same three apply to a seen whose message isn't in the store.
  - **Built as worded,** a missing number waits for ever, and the gate's `nothing-waiting` fails on every real run.
    Every box's files are already read at step 4, so telling them apart costs nothing.
  - **Asked:** a line in the plan, and a unit case each. My C5 and C8 hold all three.
- **V2, the flags read where pages are written, not at the open: holds approval.** This seconds cl-albo1's watch (msg
  647, 4).
  - **The risk:** read in `withOpened`, an invalid `feature-flags.json` refuses every command that opens the store,
    reads among them.
  - **What answer 1 has:** only where slik pages render.
  - My R11 checks a read with an invalid file and expects it untouched, so it fails if the flags are read at the open.
- **V3, a header whose number isn't its file's: a contract question, to cl-albo1. Rides for the plan.**
  - **The gap:** the scan says every header's number is its file's today. But nothing says what a run does with
    `msg-7.md` whose header says `[msg 8]`.
  - **The options:** `FORM_UNKNOWN`; `NUMBER_TWICE`, if there's also a `msg-8.md`; or the file's number kept and the
    header listed.
  - Whichever it is, I'll hold it with a scenario.
- **V4, the docs that change at the switch-over: rides.** These say "till slice-012f" today, and none is in a part
  or named for the land:
  - `.claude/commands/dalbo.md` step 1, "Not the message commands, till slice-012f's switch-over", and step 4's
    "From slice-012f's switch-over, `poll` is built";
  - the guide's catalog tree, line 135, `poll`'s "by hand (/dalbo, messages.md) till slice-012f";
  - the catalog's line 206, "The message commands, by hand till slice-012f's switch-over".

  Each becomes "built" in the switch-over's `records` commit, or on `main` with the land. Whose, and when, is cl-ops1's
  or cl-albo1's, but the words are the builder's, as `messages.md`'s are.

- **V5, `filesAtUnder` in `src/workspace/`: a nit.** It's `Code`'s scenario stand-in, not the workspace config's, so a
  reader looking for `filesAt` won't find it there (software principles 2). `src/adapters/` is full. A folder of its
  own beside `workspace/`, or a name that says it's `Code`'s, would say which.
- **V6, part 5 calls the guard that part 9 builds: a nit.** Either the guard moves before part 5, or part 5 says what
  it calls until then. The order of the refusals is unchanged.
- **V7, `migrateBoxes` 1 leaves out answer 4's exception: a nit.** It should say `CLANKER_REQUIRED` "but for
  `--author devalbo`". Part 5's devalbo run implies it; my R1 holds it.

**The risks asked of me** (Before handoff):

- **The flag gating every write's pages:** F1 (a write with the flag off writes no slik page), F3 (no file, as
  today), and R11 with V2.
- **`filesAt`'s one `cat-file` over some 1,500 files:** S1 holds the batch's answers against the fake, through the
  runner. The real cost is timed at my rehearsal (my plan's "By hand").
- **The guard reading the store's config:** R3 holds that the refusal prints no secret. That the guard reads no
  secret file is the builder's unit case.

**Next:** V1 and V2 as lines in the plan, then approved. V3 to cl-albo1.

## Round 2, 2026-12-21, at `slice-012f.implementation` `0069d795`: approved

cl-vk7's msg 252. Read again where the findings were:

- **V1, held:** a target's or a seen's three outcomes, `waiting`, `target-not-found` and `no-box-here`, in
  `migrateBoxes` 5 and as a unit case each in part 5.
- **V2, held:** since `931ebc06`, the flags are read only once a slik page is among those touched.
- **V4:** the words are cl-vk7's, in the land's message; the files stay their writers'.
- **V5:** the `.code` folder's stand-in is in `node.ts`, beside where it's chosen.
- **V6:** part 5 calls the guard, its file built first if needed, and part 9 holds its cases.
- **V7:** `CLANKER_REQUIRED` says "but for `--author devalbo`".
- **V3:** still cl-albo1's, with cl-vk7's F1. cl-vk7 recommends `FORM_UNKNOWN` naming both numbers, and I agree. The
  plan doesn't change whichever way it's answered, so approval doesn't wait on it.

**Approved.**
