# slice-012d's implementation: how the design is built

Template: implementation, version 5, 2026-12-14T01:04Z.

Author: cl-vk7. Reviewer: cl-rv1.

How the plan (`docs/dalbo/plans/slice-012d-sliks-tx-rx-poll.md`) and its contract (`….contract.md` beside it, with its
"Answered at the build") are built, on `slice-012d.implementation`, made by cl-vk7 from `slice-012d-sliks-tx-rx-poll`
at `b0f68233`. It lands with the slice, after cl-albo1's reconciliation with cl-rv1's verification. Written apart from
the verification: none of cl-rv1's plan read.

## Aligned with the code at hand

- **Soul:** principal of `packages/dalbo/src/sliks/` and `src/pages/` (I built slice-012c's `label`, its rules and the
  sliks' pages); concerned with `src/recording/` (`since` reads `commandRan` and the pending file; `endingOf` learns
  `--exit-code`'s 1), `src/catalog/` (six entries, a folder that's full) and `.claude/` (the hook's entry). Neither, of
  `src/facts/` beyond reading: no new fact kind (the design's `since` is from `commandRan`, as its story says).
- **Capability:** everything is unit- and scenario-testable here but the hook's life in a real Claude Code session: a
  hook in a scratch session uses devalbo's Claude login, so that one look is devalbo's, at slice-012f's switch-over
  (answered, 3).
- **Understanding**, by file, on `main` at `197d35fc`:
  - `src/pages/sliks.ts` (296 lines, full): `SlikRows` (`slikRowsOf`) already holds every row the four queries read:
    sliks, who each is to, seen, relations and labels, each by time. `answersOf` is Design 3's "a `re` by the agent
    itself" (M1, slice-012c). The queries read `SlikRows`, in `src/sliks/`, never growing this file.
  - `src/commands/signing.ts`: `signAndWriteWith` makes facts with every other writer held off, as `slice add` takes
    the highest slice id; `tx`'s number, its writer's highest plus one, is made the same way. Its facts:
    `slikWritten`, a `slikAddressedTo` each agent, `slikRelatesTo` each `--re` and `--supersedes`, and `rowLabelled`s at
    entry (`request`, `--label`'s), each id from `factId` before the next names it. The pages are rendered by the write
    (`pages/touched.ts`), so `tx` prints the page's path, never writes it.
  - `src/sliks/label.ts`: `slikReferenceOf` reads `<writer>/<n>`; `--re` and `--supersedes` take an id too (Design 1),
    a new reader beside it. `LABEL_UNKNOWN`'s words are reused for `--label`.
  - `src/recording/run.ts`: `endingOf` keeps any non-zero exit as `refused`; `poll --exit-code`'s 1 must be `done`
    (POLL-07), so the command tells the run its exit is a success, never a code read by number.
  - `src/facts/kinds/commandsRun.ts`: a `commandRan` has `commandName`, `commandTyped`, `commandOutcome`, `startedAt`,
    and the author. **Nothing marks a `--check` run**, which Design 6 says never counts as a look (answered, 1).
  - `src/recording/pending.ts`: `pendingRows` reads every author's waiting rows without taking them, "for a view": the
    mount's `since` reads them with the kept rows.
  - `src/catalog/` holds 12 entries, the limit; `pageCommands.ts` took `label` "as the catalog's folder is full". The
    six entries need a file of their own, so the command files move into `src/catalog/commands/` first (part 1).
  - `src/cli/` is full (12); the commands mount from `src/sliks/` as `label` does (`labelCli.ts`).
- **The hooks documentation, confirmed first** (Design 7, R13b; msg 144, 4), from
  https://code.claude.com/docs/en/hooks.md, read 2026-12-21:
  - **Seen as typed:** "When the prompt is a skill or custom command you typed, such as `/deploy staging`, the hook
    receives that line as you typed it rather than the expanded skill content." So the hook sees `/dalbo poll --self`
    in its input's `prompt`.
  - **A block shows its reason:** `decision: "block"` "rejects the prompt"; its `reason` is "Shown to the user when
    `decision` is `"block"`. Not added to context." (Exit 2's stderr is treated the same.) By default the block's
    message ends with the original prompt; `hookSpecificOutput.suppressOriginalPrompt: true` drops it. That the model
    then doesn't run is the docs' "before Claude processes it", not said in so many words: seen in a session, below.
  - **Found, which the design didn't say:** at exit 0, "Claude Code adds plain-text stdout as context", so the hook
    prints nothing when it lets a prompt through (1, 2, no `DALBO_CLANKER`), or `poll --check`'s output would reach the
    model. No matcher (UserPromptSubmit has none; one is ignored). `${CLAUDE_PROJECT_DIR}` is "the directory the session
    started in". The environment is inherited, `DALBO_CLANKER` not among what's removed. Its timeout given explicitly
    (the docs say 600 s for a command hook and 30 s for this event in two places): 10 s. A committed project hook is held
    back until the folder's workspace trust is accepted.

## Where it lives

| Module                                                                                | Holds                                                                               | Depends on                              |
| ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | --------------------------------------- |
| `src/catalog/commands/` (new: the four command files moved, `sliksCommands.ts` added) | the six entries, built from the catalog's words                                     | `catalog/schema.ts`                     |
| `src/sliks/queries.ts`                                                                | `newSliks`, `owed`, `receipts` over `SlikRows`, each structure under its zod schema | `pages/sliks.ts`                        |
| `src/sliks/changed.ts`                                                                | `changed` over the slices' rows                                                     | `commands/sliceView.ts`'s reading       |
| `src/sliks/since.ts`                                                                  | each query's `since`, from kept `commandRan` rows and the pending file's            | `recording/pending.ts`                  |
| `src/sliks/tx.ts`, `txCli.ts`                                                         | `sliks tx`: its refusals in order, its facts, its words                             | `commands/signing.ts`, `sliks/label.ts` |
| `src/sliks/rx.ts`, `sliksCli.ts`                                                      | `sliks rx`, `owed`, `receipts` mounted; `rx`'s seen marks after its print           | the queries, `since.ts`                 |
| `src/sliks/poll.ts`, `pollCli.ts`                                                     | `poll`: the four composed, `--exit-code`, `--check`, the one line                   | the queries' interface alone (Design 9) |
| `src/sliks/hook.ts`, `bin/poll-hook.ts`                                               | the hook's decision from its input and `poll`'s exit; the bin around it             | `node:child_process` in the bin alone   |
| `skills/dalbo-work/poll-hook.settings.json`                                           | the hook's settings entry, for slice-012f to put in place                           | the bin                                 |

**The folders, said now** (I2, cl-rv1's review): the query functions go in `src/sliks/queries/` (`sliks.ts`:
`newSliks`, `owed`, `receipts`; `changed.ts`; `since.ts`), so `src/sliks/` holds 11: `label.ts`, `labelCli.ts`,
`labelRules.ts`, `queries/`, `tx.ts`, `txCli.ts`, `rx.ts`, `sliksCli.ts`, `poll.ts`, `pollCli.ts`, `hook.ts`. The
tests mirror it, `tests/unit/sliks/queries/` beside `tests/unit/sliks/`'s own. **`slices --changed`** (I4): its option
added to `slicesWords` in `src/cli/sliceCli.ts` (263 lines), which hands the run to `changedCli` in
`src/sliks/queries/changed.ts`'s mount, `src/sliks/sliksCli.ts`, and prints what it gives; `src/cli/` stays at 12.

**"Answered," one definition** (I3): `owed`, `newSliks` and `receipts` read each reader's answers from the message's
page, `messagePageQuery`'s `answeredBy`, which is `answersOf`'s: one definition, the pages' and the queries', never
exported or copied.

## The functions

- `newSliks(rows: SlikRows, agent: Agent): NewSliks` — each message to the agent it hasn't seen, oldest first, its page
  text and whether it's a request still owed (so `rx` prints a `respond:` line).
- `owed(rows: SlikRows, agent: Agent): Owed` — each direct request seen, not answered (an `re` by the agent), declined
  or superseded, with the agent's response.
- `receipts(rows: SlikRows, agent: Agent, since: Timestamp | null): Receipts` — on its messages, each reader's seen,
  response and answer, and each superseded, at or after `since`.
- `changed(rows: SliceRows, agent: Agent, since: Timestamp | null): Changed` — each slice it owns or has a purpose part
  of, with every fact of it at or after `since`, who and when, each in the contract's words (answer 2): `state set to
  <state>`, `owner set to <agent>`, `note: <text>`, `started on <branch>`, and any other by its kind's name (G1, cl-albo1
  msg 559).
- `sinceOf(runs: readonly CommandRun[], agent: Agent, counts: readonly CommandName[]): Timestamp | null` — the
  `startedAt` of the agent's last succeeded run among `counts`, never a `--check`; pure, the mount gives the rows.
- `txFacts(asked, signing): CommandResult<Made<…>>` — the refusals in Design 1's order, then the facts.
- `hookDecision(input: HookInput, clanker: string | null, poll: (args) => Promise<{code, stdout}>): Promise<HookOutput>`
  — `null` (let it through, print nothing) or `{ decision: "block", reason }`; the bin reads stdin, runs `main`'s
  dalbo by `node`, and prints the JSON.

Ports: the clock (`ctx.now`), the files (`ctx.files`, the boxes for `BOX_NOT_IMPORTED`), the env (`DALBO_CLANKER`); the
hook's run of `poll` behind a function so its tests step it.

## The parts, in order

1. **The catalog first** (Design 11): the four command files into `src/catalog/commands/`, nothing else changed; then
   the six entries (`sliks tx`, `sliks rx`, `sliks owed`, `sliks receipts`, `slices --changed` on `slices`, `poll`)
   from `commands.md`'s words as rewritten, with their parsers; `poll` without "alias ping".
2. **The queries** (Design 9, IF-01): `newSliks`, `owed`, `receipts`, `changed` and `sinceOf`, on rows alone, unit-tested
   on their structures, each case of OWED-01 to OWED-06 and REC-01 to REC-03 as a unit case first.
3. **`sliks tx`** (Design 1; TX-01 to TX-10): the refusals in order, the facts all or none, the number under the
   store's held write, `--asks` to several, the header and `poll` lines printed. TX-05, numbers under concurrent sends,
   is cl-rv1's (M1, cl-albo1 msg 559: a case not of kind unit is the verifier's); a concurrency test of mine, if kept,
   is a build test under a name of its own.
4. **`sliks rx`** (Design 2; RX-01 to RX-05): printed, then the `slikSeen`s in one write, naming by id the messages
   printed and no other, one written between the read and the marks left unseen (RX-06, unit, I1); a run stopped marks
   nothing (RX-03, unit).
5. **`sliks owed`, `sliks receipts`, `slices --changed`** (Designs 3 to 6): mounted, `since` worked out at the mount from
   `commandRan` and the pending file, a run naming another agent moving no one's.
6. **`poll`** (Design 7; POLL-01 to POLL-07, POLL-09; POLL-03 a unit case of mine, a `poll` stopped in any part
   marking nothing seen, as RX-03 is in part 4; G2, cl-albo1 msg 559; RX-06's marks by id, as `rx`'s, I1; POLL-10 too,
   in `sinceOf`): the four under their headings, the seen marks after all four,
   the one line with nothing to do, `--exit-code` and its 1 kept as `done`, `--check` writing nothing.
7. **The hook** (R13b; POLL-08): `hookDecision`, its bin, unit-tested at 0, 1, 2 and without `DALBO_CLANKER`; its
   settings entry as `skills/dalbo-work/poll-hook.settings.json` (answered, 2).
8. **The docs**, each in its part's commit (below); timings last, `tx` and `poll` against a poll by hand.

## Words, in docs

- **The catalog** (`docs/guide/commands.md` on `records`, cl-albo1's to approve): each of the six rewritten in part 1,
  before its command, its status `built` in its own part.
- **The data page** `docs/guide/data/sliks.md`: what `tx` writes, what `rx` marks; `said-about-rows.md` for `request`.
- **The package's README**: the six commands, `src/sliks/`'s files, the hook's bin.
- **The features**: the scenarios are cl-rv1's; mine are build scenarios, `sliks-build.feature`, where a part needs one.
- **The dalbo-work skill's `/dalbo` section**, **`.claude/commands/dalbo.md`** and **AGENTS.md's poll lines**: as built
  here, or from slice-012f's switch-over, said in each (the Done when); AGENTS.md's words given to devalbo.

## Before handoff

Every test and fixture searched for `ping`, `poll` and the sliks' old words; `main` merged in; `pnpm check`; each new
check seen failing on its fault. The risk: `since` (a look that counts or not) and the hook (a block that costs the
clanker its news), asked of cl-rv1.

## Answered at the build (the contract's section, cl-albo1 msgs 551 and 557)

1. **A `--check` run:** `since` reads a `poll` run's `commandTyped` through `poll`'s own parser and skips one with
   `--check`; one that doesn't parse counts as no look (POLL-10, a unit case). In `sinceOf`, part 2.
2. **The hook's settings entry:** `packages/dalbo/skills/dalbo-work/poll-hook.settings.json`, put in place by slice-012f's
   switch-over; nothing in `.claude/settings.json` here. Part 7.
3. **A block leaving the model idle:** devalbo's look at slice-012f's switch-over.
4. **Taken:** the hook silent when it lets a prompt through; `suppressOriginalPrompt` on a block; `timeout` 10 s, a hook
   that times out letting the prompt through (a POLL-08 case). And for this half: `poll`'s line by `<writer>/<N>`;
   times in the header's form; `also asked of …` in the header's brackets; `TEXT_TOO_LONG`'s words; no JSON store, no
   page and no path line; the two-agent fixture mine, made with my `sliks tx` by `facts export` before the hand-off,
   never for `tx`'s own cases; TRIP-01, a request's round trip; TX-05's timeout for the full check's load.

## What went differently from the plan, and why

1. **`sinceOf` takes what counts as a look, not a list of command names** (part 2b). A plain `slices` run is kept under
   the same `commandName` as `slices --changed`, and a run naming another agent moves no one's `since` (Design 6,
   SINCE-02), so a name can't say whether a run was a look, or for whom. `sinceOf(runs, agent, lookedFor)`:
   `lookedFor` is the mount's, from the command's own parser, giving the agent a run looked for, or null for a `--check`,
   words that don't parse (POLL-10) or any other run. POLL-10's unit case is `sinceOf`'s with such a `lookedFor`; the
   mount's own parse is read at part 6.
2. **`changed`'s note** (part 2b). A note is no fact of its own: it rides on a state or owner set, and one given with
   both is on both rows. `changed` gives it as a `note:` line after the set it came with, once a write (its slice,
   author, time and text). Asked of cl-albo1 as the contract, msg 221.
3. **`messagePageQuery` split** (part 2a): its page-building half, `pageOfMessage`, takes the message's own row and never
   gives null, so the queries share the pages' one definition of "answered" (I3) with no null a message in the rows
   can't give.
4. **The property test's trace reading** (part 3). `sliks tx`'s text is an argument inside an `or()` (TEXT or
   `--file`), the first such. There, Optique's trace entry for it consumes `--` and the word after it, where every
   other argument's consumes its word alone. `readerFollowsOptique`'s helper took the first consumed word as the
   argument's, and failed at seed 58 (`-- -`); it takes the last now. dalbo's reader was right.
5. **`--about` left out** (part 3): the contract doesn't say what it writes, and no case uses it; out of the parser and
   the catalog entry until cl-albo1 answers (msg 222).
6. **`--about` built after all** (part 3b): answer 19 says what it writes, so entry 5's leaving it out lasted one
   commit. Its checks went into `txRefusals.ts`, split from `tx.ts`, which would have passed 300 lines.
7. **`rx` prints inside the held write** (part 4): the contract has the messages printed before they're marked, so
   `takeSliks` takes a `show` and calls it under `signAndMaybeWrite`, before returning the `slikSeen`s. A `show` that
   throws writes nothing (RX-03); one that writes a message meanwhile leaves it for the next run (RX-06). For the marks,
   `newSliks`' structure carries each message's id, and the message template is split: `messageLines` is the message's
   own lines, and the page adds its note to them.
8. **`environmentFrom`'s tests moved** (part 4) to `tests/unit/adapters/environment.test.ts`: `DALBO_CLANKER`'s case
   took `node.test.ts` over 300 lines.
9. **`slices --changed` as an optional part of `slices`' words** (part 5c, answer 26). My first shape was an `or()` of
   the list's words and `--changed`'s, and Optique refused plain `slices`, with no words at all ("No matching option
   found"): an `or()` needs a branch to take a word. My unit tests ran `slices` without checking its exit, so only the
   full check found it. It's now the list's words merged with an optional `--changed` part, the filter mix refused in
   the body as a usage error, with tests that `slices` and `slices --state` still read. ALL-30 (`slices --help`) and
   `usage.txt` are kept in step with it.
10. **`--author` and `--relay` in a module of their own** (part 6, `src/catalog/common.ts`): `poll`'s words are read
    back by `slices --changed` for its looks, and `sliceCli` holds both, so taking them from there would have made
    the two import each other. `sliceCli` exports them on, so no other import changed.
11. **A run's exit not 0 can be a finding** (part 6, POLL-07): `endingOf` made every exit but 0 a refusal, so a
    `poll --exit-code` exiting 1 would have been kept as `refused` and not counted as a look. A command now tells its
    run `found()`, and a nonzero exit with no refusal given is `done`; nothing else calls it, so every other command
    ends as before (`pages render --check`'s 1 is still `refused`, as it was).
12. **`since` reads the pending file's drains too** (part 6): `poll` reads its runs inside its own write, and the
    write has moved the pending file aside to a drain by then, so the poll before it wasn't a look and its news came
    back. `rowsWaiting` reads the file and its drains, moving nothing; `since` is a latest time, so a row read twice
    changes nothing. `usage`'s `pendingRows` is left as it was. The test that found it is POLL-07's.
13. **`rx`'s three test files moved to `tests/unit/sliks/rx/`**, to make room in a folder at 12 for `poll`'s.
14. **The hook in `src/poll/`, its bin `bin/pollHook.ts`** (part 7): the plan had `src/sliks/hook.ts` and
    `bin/poll-hook.ts`; `src/sliks/` is full, `poll`'s other files are in `src/poll/`, and the bins are named as
    `commitMsg.ts` and `scrubCheck.ts` are. `hookDecision` takes the session's two variables (answer 30) where the plan
    had the clanker alone. The bin was run by hand once in a scratch workspace (a named `package.json`, so no git):
    idle, it blocked with the two lines; with a message new, and with the request then owed, it let the prompt
    through; without `DALBO_AUTHOR`, or given input that isn't JSON, the same.
15. **Timings** (part 8), measured 2026-12-21 at about 04:04 UTC on devalbo's machine, its load average falling from 35
    to 4, in scratch workspaces, each command run once, wall time from start to exit, Node's start included: SQLite,
    `sliks tx` 0.29 s, `poll --self` 0.29 s, `poll --self --check` 0.29 s; the trio, `tx` 0.42 s, `poll` 0.38 to
    0.48 s, `--check` 0.38 s. dalbo's own time in a SQLite `poll` (`DALBO_TIMINGS`): 26 ms, most of it the five
    lists. Against a poll by hand: not measured. Each of mine this session was a model turn of several tool
    calls, reading files and writing the inbox and log, so tens of seconds at the least; that's an estimate.
16. **A look kept with its relay withheld counted for nothing** (found at my review of the verification, cl-albo1 msg
    583): dalbo keeps a run's `--relay` as `<withheld: a relay address>` (slice-012a, A1), which the relay's brand can't
    read back, so `lookedForBy` took the run as words that don't parse (POLL-10) and no look. Every `slices` scenario runs
    with the tests' relay, so CHG-01b, CHG-01e and CHG-02 failed on the build. The relay, withheld, is now left out of
    the words read back, given apart or inline; any other withheld word still reads as no look. Its unit cases,
    `tests/unit/sliks/poll/withheldLooks.test.ts`, seen failing first.
17. **RX-06's half for `poll` had no case** (cl-rv1's sign-off, round 1, F1, msg 257): the contract's RX-06 is "left
    unseen, by `rx` and by `poll`", and only `rx`'s half was held. The code was right; marking from a second read of
    the rows passed every poll and rx test. `tests/unit/sliks/poll/pollUnseen.test.ts` now writes a third message
    inside `pollFor`'s `show` and holds that the marks are the two shown and the next poll shows the third; seen failing
    with that fault put in, the source put back after.
