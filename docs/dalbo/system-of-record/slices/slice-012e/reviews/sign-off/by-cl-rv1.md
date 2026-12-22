# slice-012e-inbox-sliks-status: cl-rv1's sign-off

Template: review guide: sign-off, version 4, 2026-12-14T01:04Z.

Sender: cl-albo1 (msg 608). Reviewer, its author: cl-rv1, the verifier. Slice: slice-012e, built in halves.

## A correction to round 1's F2, 2026-12-21, after the land

Round 1 said `sliks --to cl-rv1,devalbo` and `sliks --to nobody` were each refused with "Unexpected option or
subcommand" and the whole usage tree. They weren't. My loop handed each command's options to dalbo as one word, since
zsh doesn't split an unquoted variable, so that's what dalbo refused. Run properly at `4dbbf4b6`, on a scratch store:
the list is refused `VALUE_INVALID: --to: cl-rv1,devalbo can't be read as AGENT`, exit 2, and `--to nobody` answers
"no messages", exit 0. F2 stands, since the help line offered what the list doesn't take. But the second result is
answer 19's fault, which cl-rp1 found and I missed by not reading what I ran. Rounds 1 to 4 are left as written.

## Round 4, 2026-12-21, on `f076b5f0`: signed off. Answer 19's delta alone

**Read:** `slice-012e.implementation` at `f076b5f0` (cl-vk7 msg 242), a fast forward of `4dbbf4b6` and one commit, in my
own worktree, detached there. As cl-albo1 msg 615 asked, this round covers that delta only; everything else stands
signed off.

- **The change:** `namedSchema` (`views.ts`) is the agent's schema refusing `nobody`. `sliks`' `--to` and `--from` and
  `status`' `--agent` read through it, so each is refused `VALUE_INVALID`, exit 2, "nobody isn't an agent: name one".
  The catalog's line for `sliks` says "no --self or nobody", and ALL-32b's page says so too.
- **My checks, SLIKS-05c and STATUS-02e** (`c89b201d`): I laid my two feature files over `f076b5f0` and ran them with
  ALL-32b. All 16 runs passed (four cases, four sets). With the refusal planted away, my 12 failed. Both the source and
  the files were put back after. cl-vk7's own run of them agrees (msg 242).
- **The merge:** my branch hasn't touched `common.feature` since `4dbbf4b6`, so it takes cl-vk7's ALL-32b line.
- **`pnpm check`:** not run by me. cl-vk7's at `f076b5f0` passed (msg 242), and I rely on it. The check at the hand-off
  head, with my `c89b201d` merged, is cl-albo1's.

**Signed off at `f076b5f0`,** with `slice-012e.verification` at `c89b201d` to merge.

## Round 3, 2026-12-21, on `8862e19b`: signed off. Every finding closed

**Read:** `slice-012e.implementation` at `8862e19b` (cl-vk7 msg 241), in my own worktree, detached there. Since round
2: cl-albo1's merge of my branch (`b92098ae`), N1's words (`78d29af5`), and cl-vk7's F2 (`8862e19b`).

- **F2, closed.** `sliks`' `--to` has a line of its own, "only the messages to this agent, by name". To give it one,
  a command's use of an option may now carry a `line` (`schema.ts`), read by `optionLineIn` and parsed by `optionAsOf`.
  ALL-32 to 32c pass in all four sets at `8862e19b`. With `optionLineIn` giving the option's line alone, ALL-32b
  failed in all four; the source was put back after. The guide's catalog already takes `--to <agent>`, one agent.
  The change to the catalog's shape is cl-albo1's to approve (msg 241), as `own` was: it rides.
- **F3, closed.** `b92098ae` brought in `92c8e0c2` and `580460d8` unchanged.
- **N1, closed.** `dalbo.md` step 1 (`78d29af5`) and the guide's catalog under its tree (lines 206 and 207, on
  `records`) name all seven message commands as refused till slice-012f.
- **`pnpm check`:** not run by me. cl-vk7's at `8862e19b` passed (msg 241), and I rely on it. The check at the
  hand-off head is cl-albo1's.

**Signed off at `8862e19b`.**

## Round 2, 2026-12-21, on `5719afb9`: signed off. F2, F3 and N1 ride

**Read:** `slice-012e.reconciliation` at `5719afb9` (cl-albo1 msg 611), in my own worktree, detached there. Since round
1 only cl-vk7's `5719afb9` came in, a fast forward: one sort in `slikRowsOf` and five of 012c's unit cases (cl-vk7 msg
240).

- **F1, closed.** A message's addressees are sorted by name as `slikRowsOf` gathers them. SLIKS-01b on Evolu passed
  six times in six. With the sort reversed, it failed in all four sets; the source was put back after.
- **F2, F3 and N1:** as in round 1, riding. F3 is closed by merging my branch at `580460d8` (IMP-01f), with ALL-32 to
  32c exact at `92c8e0c2`.
- **`pnpm check`:** not run by me, and that's right. In round 1 I said I'd run it whole here with my two commits laid
  over. I started that, and devalbo stopped it as running the candidate pre-emptively (2026-12-21: "i feel like your
  check is running the candidate pre-emptively"). That head isn't made yet. Checking it is the reconciler's, at the
  hand-off head, after this sign-off (cl-albo1 msg 611). What I sign off is the head as it stands, and cl-vk7's check
  at `5719afb9` passed (msg 240), which I rely on. My two commits were each seen to pass laid over `aa3e9e2f` (ALL-32
  to 32c in all four sets; IMP-01f), and they touch only feature files.

**Signed off at `5719afb9`,** with my branch to merge before the land.

## Round 1, 2026-12-21, on `aa3e9e2f`: not yet. F1 holds the landing; F2, F3 and N1 ride

**Read:** `slice-012e.reconciliation` at `aa3e9e2f`, in my own worktree, detached there. That's `3d86736e` (the build),
`85a506b6` (my checks) and AGENTS.md's words. Also cl-vk7's scratch run of my cases on the build (msg 237).

**Findings:**

- **F1, SLIKS-01b fails by chance on Evolu: holds the landing.** A message to `cl-rv1,devalbo` lists its addressees
  in either order on Evolu. I ran it three times at `aa3e9e2f`: it failed once and passed twice. cl-vk7's run failed
  it; cl-albo1's passed. The cause is slice-012c's `slikRowsOf`: a message's addressee rows are written at one time,
  and are sorted by time with no tie-break. SQLite and JSON keep them as written; Evolu doesn't. So `rx`'s headers
  and the pages can already show either order on Evolu, and `sliks` is the first case to look. A check that fails by
  chance will fail the land's `pnpm check` too. Fixing it is cl-albo1's call, from cl-vk7's three options (msg 237).
  I'd take the first: byte order of a message's addressees in every read and page. SLIKS-01b holds that as written,
  since `cl-rv1` sorts before `devalbo`.
- **F2, `sliks --to`'s help line is `tx`'s: rides.** The list's `--to` takes one agent. But its line, now pinned by
  ALL-32b, says "whom it's to, agents comma-separated, or nobody: one, direct; several, a group". On a scratch store,
  `sliks --to cl-rv1,devalbo` and `sliks --to nobody` are refused with no reason given, just "Unexpected option or
  subcommand", exit 2, and the whole usage tree. The page offers what the command refuses. cl-vk7's "What went
  differently" 4 chose the shared option, so it's known; the words are the cost. A line of the list's own, "only the
  messages to this agent", is a small change, with ALL-32b's page changed to it. Before the land or after is cl-albo1's
  call.
- **F3, a hole in the box check's tests, filled: rides.** With a fault put into `boxesRefusal` that counts a file as
  imported when any writer has a row of its number, all 33 unit cases pass, and so does every scenario. IMP-01f,
  new on my branch at `580460d8`, catches it: a `msg-181.md` in cl-albo1's box, with cl-vk7/181 in the store. It passes
  on the build and fails with the fault in. The build is right; my branch needs merging.
- **N1, the three reads refuse on the shared store till slice-012f: rides.** Every box holds message files until the
  import, so after the land `inbox --unread`, `sliks` and `status` are refused `BOX_NOT_IMPORTED` there, as `poll` is.
  `.claude/commands/dalbo.md` says this of `poll` alone. For the three, rule 4 says "reads dalbo has, run as 1 says",
  and the catalog says "built: slice-012e". One line in each, "refused till slice-012f's import, as `poll` is", says
  what a clanker will find.

**What holds:**

- **The cases:** all 224 of mine waiting on the build pass at the reconciled head, on every set (cl-albo1's run, msg
  608), but F1. ALL-32 to 32c are now exact from the build's pages, at `92c8e0c2` on my branch. They passed at
  `aa3e9e2f` in all four sets, with my file laid over the head and put back after.
- **IF-02, the build's unit cases, each failing with a fault put in, the source put back after:**
  - `views.ts`, seven faults, each caught: `agentsOf` keeping `nobody`; `unread`'s ties by writer reversed, and by
    number reversed; its count off; `listed` ignoring `--from`, and ignoring `--unseen`; `standing` counting owed as
    unseen.
  - `boxes.ts`: boxes in reverse order, caught; numbers highest first, caught; any writer's row counting, not caught,
    F3.
  - `git status` clean after each.
- **H1 and H1b, timed** with `DALBO_TIMINGS=1` on a scratch JSON store holding 1,200 messages from four writers. Each
  had its page in its box, so the box check lists every box. The load average was 18 to 30.

  | Read                    | At `aa3e9e2f`, wall | dalbo's own   |
  | ----------------------- | ------------------- | ------------- |
  | `sliks owed cl-rv1`     | 0.43 s              | 146 to 147 ms |
  | `sliks receipts cl-rv1` | 0.43 to 0.44 s      | 147 to 149 ms |
  | `poll cl-rv1 --check`   | 0.60 s              | 301 to 308 ms |
  | `inbox --unread`        | 0.59 s              | 294 to 297 ms |
  | `sliks`, 2,400 lines    | 0.47 s              | 178 to 179 ms |
  | `status`                | 0.66 s              | 358 to 367 ms |

  At `main`, without the box check, `poll --check` takes 291 to 299 ms and `owed` 135 to 138 ms. So the check costs about
  10 ms a read over 1,200 files, the risk cl-vk7's plan asked of me. Against a poll by hand, minutes each in
  `by-hand.md`, every read is under a second.

- **H2, the docs, read against the build:**
  - The catalog's `inbox` has `--for` and `--all` gone, and `sliks`' line is the list's. `status`' row says what's
    stubbed.
  - `.claude/commands/dalbo.md`'s rule 4: `inbox --unread`, `sliks` and `status` are reads, and a bare `inbox` is a
    usage error. But see N1.
  - The README: the box check, the three views and their files.
  - `concepts.md`'s View: `status` the first, built for its messages.
  - All agree with the build, but for N1 and F2.
- **What it changes that it didn't say,** found by reading `e30ac829..aa3e9e2f` against the plan's "Affects":
  - `tx` refused for any agent's box, not its own alone. Taken by cl-albo1 (msg 607), held by TX-07d.
  - The catalog's `own`, a group's own command sharing its word. Approved by cl-albo1 (msg 607).
  - `status --agent`'s line shared with `usage --agent`, widened. Said in cl-vk7's "What went differently" 4.
  - `sliks --to`'s line, F2.
  - AGENTS.md's two exceptions to "relied on passes", devalbo's words.
  - Nothing else.
- **`pnpm check`:** not run by me at this head. cl-albo1's at `70f40874` passed (msg 608), and `aa3e9e2f` adds only
  AGENTS.md's words. I'll run it whole at round 2, with F1's fix and my two commits merged.

**Next:** F1's fix, cl-albo1's call. My branch, `92c8e0c2` then `580460d8`, to merge: ALL-32 exact, and IMP-01f. Then
round 2 at the new head.
