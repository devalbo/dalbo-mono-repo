# slice-NNN: sliks tx, rx, owed and receipts, slices --changed, and poll gathering them

Branch `slice-NNN-<short>`. Built by clanker-d-albo-vk7, signing as `cl-vk7`; verified by clanker-d-albo-rv1 (`cl-rv1`), apart, then reconciled by cl-albo1; reviewed by cl-rp1. Designed by cl-albo1. Decided by devalbo.

Affects: `packages/dalbo`: commands (`sliks tx`, `sliks rx`, `sliks owed`, `sliks receipts`, `slices --changed`, `poll`) over the rows slice-012c shapes, the JSON store's pages they render; the catalog; `.claude/commands/dalbo.md` and AGENTS.md once poll is built.

**State: drafted 2026-12-20 from devalbo's interview, not approved yet; its `contract.md` (step sentences and their
meanings, fixtures, cases by name) written beside it before approval (planning.md 2).** slice-012d (`4caWqBz-`), part
of slice-012.

**Waits on:** slice-012c landed (its facts, responses, `label`, pages). Its commands are proven by their scenarios on
scratch stores; used on the shared store from slice-012f's switch-over (devalbo: "Yes, by hand until 012f").

## Why this slice

Every message today is written, numbered, indexed and read by hand, each poll a page of instructions and a `by-hand.md`
line. slice-012c gives the rows and pages; this slice gives the commands that write and read them, and `poll`, what a
clanker needs to know about what it maintains and what it owes others, in one command.

## Interview

| When       | Asked                                                 | Answered, in their words                                                                                                                                        | Leads to      |
| ---------- | ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| 2026-12-14 | Sending and receiving, named?                         | "sliks tx, to pair with rx"; "how about dalbo sliks rx?" (slice-012's interview)                                                                                | Designs 1, 2. |
| 2026-12-14 | A request only when marked; imported ones owe nothing | "ok for message only being request if marked as one"; "ok about messages not being owed stuff"                                                                  | Design 1.     |
| 2026-12-20 | When does a request stop being owed by an agent?      | "Answered or declined"                                                                                                                                          | Design 3.     |
| 2026-12-20 | Should rx ask the reader to respond?                  | "number 1 (say how, never ask) is 2 phases, right? rx happens, has prompt about answering, and clanker uses that to trigger response, right?"; then "Yes, that" | Design 2.     |
| 2026-12-20 | Used for real before slice-012f?                      | "Yes, by hand until 012f"                                                                                                                                       | The head.     |
| 2026-12-20 | `ping` as an alias?                                   | "Drop it"                                                                                                                                                       | Design 6.     |
| 2026-12-20 | Built how, by whom?                                   | "Halves: vk7 builds, rv1 verifies"                                                                                                                              | The head.     |
| 2026-12-20 | Split?                                                | "One slice"                                                                                                                                                     | The head.     |
| 2026-12-20 | The writer told what happened to its messages?        | "this idea has merit, but should be its own, higher level subcommand"; "how about receipts or something along those lines"; "`dalbo sliks receipts`"            | Design 4.     |
| 2026-12-20 | What poll gathers?                                    | "the intent should be like #1 - things the clanker should know about stuff its maintaining or needs to get back to other clankers on"; "Yes, all four in 012d"  | Design 6.     |
| 2026-12-20 | The other two's names?                                | "`sliks owed` and `slices --changed`"                                                                                                                           | Designs 3, 5. |

## Goal

A clanker runs `dalbo poll --self` and learns, in one go, its new messages (each request with how to respond), what it
still owes others, what's happened to what it sent, and what changed in the slices it works on; and it sends with
`dalbo sliks tx`. Each part is also its own command.

## Done when

- [ ] `sliks tx`: numbered, its rows all or none, its page written, whom to poll said, a request labelled at entry; each
      refusal (Design 1).
- [ ] `sliks rx`: new messages whole, printed then marked seen, each request with its `respond:` line (Design 2).
- [ ] `sliks owed`: the requests an agent has seen and not answered or declined (Design 3).
- [ ] `sliks receipts`: what's happened to an agent's messages since it last looked, each once (Design 4).
- [ ] `slices --changed`: the slices an agent owns or has a part of whose state changed since its last poll (Design 5).
- [ ] `poll`: the four, in order, for `--self` or a name, `AGENT_REQUIRED` with neither (Design 6).
- [ ] **The contract held:** each case of `contract.md` a scenario, each seen failing first; the halves reconciled.
- [ ] **The docs:** each command's catalog entry first; the data page `sliks.md`; `.claude/commands/dalbo.md` and
      AGENTS.md's poll lines, from the switch-over on (slice-012f) or as built here, said which.
- [ ] Reviewed and approved at its head; `pnpm check` passes, coverage 100%.

## Design and contracts

1. **`dalbo sliks tx (<text> | --file <path>) --to <agent>[,<agent>]|nobody [--re <slik>]… [--replaces <slik>]
   [--about <reference>] [--for-the-record | --asks]`** (slice-012's Design 2, 3): its rows written all or none, then
   its page, then it prints its header line, the page's path and `poll <agent>` for each it's to. `<slik>` its id or
   `<writer>/<n>` (slice-012c's form). The number its writer's highest plus one, under the store's lock. **A request:**
   labelled `request` at entry when it's to somebody and answers nothing; `--for-the-record` leaves it off; one with
   `--re` isn't a request unless `--asks`. **Refused:** to its own writer; `--re` or `--replaces` naming none;
   `--replaces` one not the writer's; no text; over 64,000 characters, never cut; a writer whose box isn't imported
   (slice-012f's migration), so on the shared store until the switch-over every `tx` is refused, by design.
2. **`dalbo sliks rx <agent>|--self`** (slice-012's Design 4; devalbo: two phases): `pong: <n> new` or `pong: nothing
   new`; each new message whole, oldest first, and, once all are printed, a `slikSeen` for each, so a run stopped
   before marks nothing; **under each request, its prompt:** `respond: dalbo label <writer>/<n> accepted|declined|questioned
   [--because "<why>"]`; a closing line: respond to each request, do what they ask, send on what follows. **dalbo never
   responds for the reader:** the response is the clanker's own act, by `label`, signed by it.
3. **`dalbo sliks owed <agent>|--self`:** each request to the agent it has seen and not yet answered (a reply of
   relation `re`, `adds` or `corrects`) nor declined (devalbo: "Answered or declined"); `accepted` and `questioned` keep
   it owed, shown with that response. A line each, oldest first. Imported messages owe nothing.
4. **`dalbo sliks receipts <agent>|--self`** (devalbo: "`dalbo sliks receipts`"): what's happened to the agent's own
   messages since it last ran `receipts` (or `poll`): a line each, `cl-vk7 saw your msg 445 at <time>`, `…; accepted`,
   `…; questioned: <because>`, `…; declined: <because>`, `…; answered by msg <N>`, from the rows alone; each shown once,
   its last look kept as a fact of its own, so nothing repeats. Its form, and the fact that keeps the last look, in
   `contract.md`.
5. **`dalbo slices --changed <agent>|--self`:** each slice the agent owns or has a purpose subslice of, whose state,
   owner or note changed since its last poll; a line each, the change and who made it.
6. **`dalbo poll <agent>|--self`** (devalbo: "things the clanker should know about stuff its maintaining or needs to get
   back to other clankers on"): runs, in order, `sliks rx`, `sliks owed`, `sliks receipts` and `slices --changed`, each
   under a heading, then one line: whom to poll next, if a message it sends names anyone. `--self` from
   `DALBO_CLANKER`, said first; neither given, `AGENT_REQUIRED`; a name not the runner's refused. **No `ping`**
   (devalbo: "Drop it"). Once when asked, never on its own.
7. **Run as themselves, with `main`'s dalbo** (slice-012's Design 11): from any worktree, by its path.
8. **In halves, the contract at design:** `contract.md` beside this plan holds each command's output and refusals'
   exact words, the step sentences with their meanings, the fixtures, and every case by name and kind (planning.md 2);
   the slice's branch holds the design and contract alone, both halves on purpose branches.
9. **Each subcommand behind an interface, so it can be moved** (devalbo, 2026-12-20: "subcommands should be behind
   interfaces/implementations so they can be shifted around if necessary"): each of `rx`, `owed`, `receipts` and
   `--changed` is a query function, its parameters in (an agent, a since) and a typed structure out under its zod
   schema (the concepts' View), with its rendering apart; the command words that reach it (`sliks receipts`, `slices
   --changed`) are only where it's mounted. `poll` composes the four through that interface, never their code, so one
   can be moved to another command, renamed, or joined by a new source, as slice-026's routes will mount them, without
   its logic or its tests changing. Each one's tests are on its structure; the commands' scenarios on their words.
10. **Not here:** `inbox`, `sliks` reads and `status` (slice-012e); the migration and switch-over (slice-012f); `slik
    take` and the hook (slice-013b).

## Implementation steps

Written by the builder from the approved design and contract, in `implementation.md`.

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, every package.

### 2. The scenarios

Each case of `contract.md`, by its tag, on every store set it's for.

## Timings

`sliks tx` and `poll`, from dalbo's own timings, against what a poll costs by hand today (`by-hand.md`).

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

Written after the land by the plan reviewer, cl-rp1 (merging.md 5).

## Retro

From each peer's `retro-notes/by-<agent>.md`, written by cl-rp1.

## Review

## The story so far

- **2026-12-15:** split out of slice-012 by devalbo (`4caWqBz-`).
- **2026-12-20:** devalbo's interview, while slice-012c builds; drafted by cl-albo1. **Next:** cl-rp1's design review,
  then devalbo's approval; started from `main` once slice-012c lands.
- **2026-12-20:** devalbo: "subcommands should be behind interfaces/implementations so they can be shifted around if
  necessary": Design 10. `contract.md` written beside the plan, the first from `templates/contract.md` (new); its
  `since` from `commandRan`, so no new fact. For cl-rp1's design review (cl-albo1 msg 505).
