# slice-020's contract

The [design](plan-draft.md)'s, by cl-albo1, 2026-12-23, read against the code at slice-031b's `787e31c3`. As code: [waits.contract.ts](waits.contract.ts). The two are approved together. **No migration:** `rowBlocked` and `rowUnblocked` are in every store since slice-003a2a, naming a slice by its `sliceAdded` row and a message by its `slikWritten`. `dalbo-facts` exports `blockIdSchema` and `BlockId`, which it has and doesn't export.

## The commands

| Typed                                                                        | Does                                                        |
| ---------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `dalbo slice link <slice> --blockedby <slice or message> [--reason "<why>"]` | records that it waits. A write                              |
| `dalbo slice unlink <slice> --blockedby <slice or message> --reason "<why>"` | takes that back; the reason is needed. A write              |
| `dalbo slice blockedby <slice>`, or `needs`                                  | what it waits for, met or not, a line each                  |
| `dalbo slice blocking <slice>`, or `neededby`                                | what waits for it, a line each                              |
| `dalbo slices --blockedby <slice or message>`, or `--needs`                  | the slices that wait for it, as `slices` shows them         |
| `dalbo slices --blocking <slice>`, or `--neededby`                           | the slices it waits for, the same                           |
| `--deep`, on the four reads                                                  | the links followed all the way                              |
| `dalbo next [--all]`                                                         | what can start: five, or all                                |
| `dalbo slice start … [--reason "<why>"]`                                     | as now, but refused while it waits, unless there's a reason |

- **A message is named as elsewhere,** `<agent>/<N>` or its id. It has to be one that asks.
- **`slices`' filters combine** with each other and with `--state` and `--owner`: a slice has to pass all.
- **Every message takes an option's word from the catalog,** `optionNamed("reason")`, none typed out, help lines too (devalbo, 2026-12-23: "hopefully these are constants so they can be tweaked/renamed without much effort").
- **`needs` and `neededby` are aliases,** in the catalog's `aliases`, **which nothing reads yet** (cl-vk7/344#4): this slice has the parser take them and `help` show them beside their command. A run is kept in `commandRan` under the command's own name, so `usage` counts one command. As options, they're entries of their own; both spellings given together, a slice has to pass both.
- **`slices --deep` with neither filter** is a usage error: it'd do nothing.
- **`--reason` has a line of its own in the catalog for each command that takes it;** its shared one is the label's today.
- **Dropped from the guide's tree:** `slice link`'s `--because` as the link's reason, now `--reason`, and `--from`, which no row has a place for.

## What's met

- **A slice, landed where the waiting one can use it.** `landed-on-main`: always. `landed-on-parent`: where that parent is above the waiting slice too; or once the parent has itself landed, **by its own state and those above it, never by its parts,** or the two rules would ask each other for ever (cl-rv1/402#2). Till then it's said why: `slice-033a, landed-on-parent: not on main yet`. So slice-033b could start with slice-033a on slice-033's branch, and slice-031 could start only with slice-033 on `main`.
- **A slice nobody lands, its parts landing one by one,** as slice-031: once every part is met or dropped, and one at least is met. A part added later unmeets it (cl-ops1/307#1). A purpose's parts aren't looked at.
- **A message, once nobody owes it an answer,** as `owed` works it out: asked of several, the last to answer. **One that was superseded waits for the one that took its place,** to the last of them (cl-rp1/328#1). **One that anybody it asked has declined isn't met,** though nothing is owed: it's said as `cl-albo1/944, declined`, with the `slice unlink` to run, as a dropped slice is (cl-rp1/347#2). One the asker no longer needs is unlinked, the reason said.
- **An ask of devalbo's that's in `backlogs/for-devalbo/` alone can't be waited for:** it's no message. Where a slice waits on one, a clanker is asked, by message, to ask devalbo; the slice is linked to that message, which is met when that clanker replies with the answer, quoted (cl-ops1/307#3; devalbo, 2026-12-23).
- **A dropped slice isn't met while it's dropped.** It's said as dropped, with the `slice unlink` to run. It may come back.
- **A part waits for what its parents wait for,** besides its own links.

**One move is added to `SLICE_MOVES`: `landed-on-parent` to `landed-on-main`,** which dalbo refuses today, `SLICE_MOVE_INVALID` (tried 2026-12-23). A part whose work reaches `main` before its parent lands is set so. Nine need it: 002a, 002a1, 002a2, 002a3, 002a3a, 003a1, 003a2a, 003a2c and 003a2d, on `main` since slice-003's interim landings, under parents that haven't landed (cl-rp1/328#2). `docs/dalbo/slice-lifecycle.md` draws it. **Leans on item 224,** `slices` suggesting `landed-on-parent` for a part merged into `main`: slice-002c mends it, later than this, so till then the one who lands sets the state by the branch it went to (cl-ops1/307#2).

## A loop

- **The edges:** a link; a slice to each of its parts, a purpose's too; and a part to whatever **any** slice above it is linked to (cl-rv1/401#1, #7).
- **Nothing leads out of a landed slice:** its own links are left out, and those it'd have from its parents (cl-rv1/402#5). Its parts' and its parents' stand for themselves. **A dropped one's stay,** since it may come back (#2).
- **Named: the shortest loop, then the first by id,** and each step says what it is, so a reader knows which link to take back. A part of a part is a part, so it's one step (#4).
- **One kind is let in** (#4): `q1` waits for `b`, and `b` for `q2`, `q1` and `q2` being parts of `q`. It's a loop only if `q2` lands on `q`'s branch and not on `main`, which no row says beforehand. `blockedby` then says `not on main yet`.
- **Two are refused though nothing would wait for ever** (cl-rv1/402#6): a link from above to a slice whose parts have all landed and which hasn't; and to a purpose's part beside other parts. It's simpler, and harmless.

## What can start, for `dalbo next`

- **No state yet or `planned`, and never started;** not `backlog`, which is put aside.
- **A slice with parts is listed too, saying how many are open,** `1 part open`, as slice-039's view counts them: it may have a build of its own, as slice-035 has, and no row says which do (cl-rp1/352#6). Where every part has ended and it hasn't, it says that instead, or what's left of it is forgotten (cl-rp1/328#4). A purpose's part, as `slice-033.implementation`, is neither listed nor counted as a part. **One with a part `building`, at any depth, isn't waiting to start,** and is left out (cl-rp1/358#5).
- **By its own state, not its parent's:** slice-002c would be listed, though slice-002 is at `backlog` (#3).
- **Everything it waits for met,** through its parents too.
- **The order:** how many open slices wait for it, all the way down, each once; then the one added first; then its id. **Waiting for a slice is waiting for each of its parts,** so slice-035, waiting for slice-031, counts for each open part of it; slice-031 itself isn't counted (cl-rp1/328#5).

## What each prints

```text
$ pnpm dalbo slice link slice-031e --blockedby slice-031f --reason "its cases use 031f's tags" --author devalbo
dalbo: slice-031e waits for slice-031f Kd83hTq1 to sqlite, evolu and jsonl-fs
$ pnpm dalbo slice link slice-031e --blockedby slice-031f --author devalbo
dalbo: slice-031e waits for slice-031f already
$ pnpm dalbo slice link slice-031f --blockedby slice-031e --author devalbo
dalbo: WAITS_IN_A_LOOP: slice-031f can't wait for slice-031e: slice-031e waits for slice-031f
$ pnpm dalbo slice unlink slice-031e --blockedby slice-031f --reason "it doesn't after all" --author devalbo
dalbo: slice-031e no longer waits for slice-031f 9sQ2mB7x to sqlite, evolu and jsonl-fs
```

A link to a slice that's landed already is taken, and says so: `slice-031f has landed`, on a line after.

```text
$ pnpm dalbo slice blockedby slice-031e
slice-031f  building  its cases use 031f's tags
cl-albo1/944  not answered
slice-033  landed-on-main  through slice-031
$ pnpm dalbo slice blockedby slice-021
dalbo: slice-021 waits for nothing
$ pnpm dalbo slice blocking slice-031f
slice-031d  -
slice-031e  -
$ pnpm dalbo slice blocking slice-021
dalbo: nothing waits for slice-021
```

On `slices`, after `part of`, for a slice not landed or dropped, what isn't met alone:

```text
  slice-031e  -  cl-albo1  many dalbos at once, tried hard, each daily  part of slice-031  waits for slice-031f, cl-albo1/944
  slice-040  -  -  an example  waits for slice-002f, dropped
```

```text
$ pnpm dalbo next
slice-031d  a scenario runs only where its store matters  part of slice-031  2 wait for it
slice-031e  many dalbos at once, tried hard, each daily  part of slice-031  1 waits for it
slice-021  a VS Code plugin: status and the named views in an editor tab
slice-013  every command recorded  every part has ended
slice-035  messages that say what they do, in fields dalbo checks  1 part open
…
and 24 more: dalbo next --all
```

Where nothing can start: `dalbo: nothing is ready to start`, exit 0.

```text
$ pnpm dalbo slice start slice-031e --plan-from docs/…/plan.md --author devalbo
dalbo: STILL_WAITING: slice-031e waits for slice-031d, planned
  start it all the same with --reason "<why>", which is kept
```

Each thing it waits for is said so, several on the one line with `; ` between (cl-rv1/402#3):

| It's                 | Said                                            |
| -------------------- | ----------------------------------------------- |
| a slice with a state | `slice-002, building`                           |
| landed on its parent | `slice-002a, landed-on-parent: not on main yet` |
| a slice with none    | `slice-002, not started`                        |
| a message            | `cl-albo1/1, not answered`                      |
| a parent's link      | `slice-002, building, through slice-001`        |
| dropped since        | `slice-002, dropped`                            |
| a message declined   | `cl-albo1/1, declined`                          |

For each one dropped, a line before the `--reason` one: `slice-002 was dropped: take the link back with pnpm dalbo slice unlink slice-001 --blockedby slice-002 --reason "<why>"`; the slice named is the one whose link it is. For a message declined, the same: `cl-albo1/1 was declined: take the link back with pnpm dalbo slice unlink slice-001 --blockedby cl-albo1/1 --reason "<why>"` (cl-rv1/406#3).

- **With `--reason`,** it starts, and says after what it prints now: `started early, before slice-031d landed: <the reason>`. Where there's more than one: `started early, before slice-031d landed and cl-albo1/944 was answered: <the reason>`.
- **A purpose's start isn't asked,** as `slice-033.implementation`'s: its parent has to have started, and was (cl-vk7/344#8). A part that's a slice of its own is asked.
- **Where nothing's unmet,** a `--reason` stops nothing: `--reason wasn't needed: nothing slice-031e waits for is unmet`. A block written before the land still runs.
- **A start run again,** to finish one half done, isn't asked: it's started already.

**Where the reason is kept:** the `note` of a `sliceStateSet` written with the start, in the words above, so `slices` shows it. The state is the one it has, or `planned`; a start with no unmet wait writes what it does now. **A start run again writes the very state row its first run wrote,** note and all, whatever its state was before, or it would be another row (cl-vk7/344#1). **A reason that makes the note longer than a note may be is refused,** `TEXT_TOO_LONG`, with how many letters it may have, before anything's written (#2).

## A message's name

devalbo, 2026-12-23: "do strings like cl-vk7/348 have a formal type/branding? i feel like they should", then "add that suggestion about slik reference to go with slice 20" (cl-vk7/349 and 350).

- **It's one brand, in `packages/facts`:** an agent, a slash, and a whole number from 1. `SlikName`, which holds only a length today, is tightened to it; no second brand is made.
- **One function writes it and one reads it.** `slikReferenceOf`, in `src/sliks/label.ts`, reads it today; its refusal's words, `REFERENCE_NOT_YET`, stay.
- **The eight places that put it together by hand use the one that writes it:** `label.ts` (two), `rxCli.ts`, `queries/views.ts`, `reads/listCli.ts`, `reads/owedCli.ts` and `reads/inboxCli.ts` in `src/sliks/`, and `src/poll/poll.ts`. What each prints doesn't change.
- **A number is written one way:** `cl-vk7/0348`, read today as 348, is refused, or one message would have two names (cl-rp1/349#7).
- **The rows kept already:** `workSpent`'s `answeringSlikNamed` and `measured`'s `fromSlikNamed` have this type. By cl-rp1's look on 2026-12-23, neither holds a value yet. Every value in them is seen to pass before it's tightened; one that doesn't comes back to cl-albo1 and devalbo first.
- **Built first in the slice, in two commits** (cl-rp1/349#6): the eight places onto the one function, the tests as they are; then the brand tightened, with the shared test rows that have `msg 63` and `msg 64`, and the shipped `measured.schema.json` and `workSpent.schema.json`.

## The refusals, in order

| Code                                | Commands          | When                                                                                                                                                                                         | Exit |
| ----------------------------------- | ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| `SLICE_NOT_FOUND`, `SLIK_NOT_FOUND` | all that name one | there's none of it                                                                                                                                                                           | 2    |
| `ASKS_NOTHING`                      | `slice link`      | the message asks nobody anything, so nothing would ever meet it                                                                                                                              | 2    |
| `SLICE_ENDED`                       | `slice link`      | the slice that'd wait has landed or was dropped; or what it'd wait for was dropped. After `already`, so a block can be run again                                                             | 2    |
| `WAITS_IN_A_LOOP`                   | `slice link`      | itself, a loop, or its own parent or part. The path is named                                                                                                                                 | 2    |
| `REASON_NEEDED`                     | `slice unlink`    | no reason                                                                                                                                                                                    | 2    |
| `LINK_NOT_FOUND`                    | `slice unlink`    | no such link stands. Where it's a parent's, it names that one                                                                                                                                | 2    |
| `STILL_WAITING`                     | `slice start`     | something isn't met, and there's no reason. After `SLICE_NOT_FOUND` and `SLICE_MOVE_INVALID`, before the plan or git is looked at; a slice started already isn't asked. Then `TEXT_TOO_LONG` | 2    |

**Their words,** each on stdout, as every refusal of dalbo's is (cl-rv1/402#1):

```text
dalbo: ASKS_NOTHING: cl-albo1/945 asks nobody anything, so nothing would ever answer it
dalbo: SLICE_ENDED: slice-031b has landed, so it waits for nothing
dalbo: SLICE_ENDED: slice-003a2b was dropped, so it waits for nothing
dalbo: SLICE_ENDED: slice-003a2b was dropped, so slice-040 would wait for ever
dalbo: WAITS_IN_A_LOOP: slice-031f can't wait for itself
dalbo: WAITS_IN_A_LOOP: slice-031 can't wait for slice-031e: slice-031e is a part of slice-031
dalbo: WAITS_IN_A_LOOP: slice-031e can't wait for slice-033: slice-033 waits for slice-031, slice-031e is a part of slice-031
dalbo: REASON_NEEDED: taking a link back needs a reason: say why
  give --reason "<why>"
dalbo: LINK_NOT_FOUND: slice-031e doesn't wait for slice-033
dalbo: LINK_NOT_FOUND: slice-031e waits for slice-033 through slice-031: the link is slice-031's
```

`SLICE_NOT_FOUND`'s second line (#7): for `link`, `add it before linking it: pnpm dalbo slice add --name "<name>"`; for the others, `see them all: pnpm dalbo slices`.

In a loop the first slice is the one asked to wait, and the steps go from what it'd wait for back round to it.

## The seams

| Port        | Taken by                | What it's asked                        | Its fake           |
| ----------- | ----------------------- | -------------------------------------- | ------------------ |
| `ctx.facts` | the commands' own parts | the rows of `WaitRows`, once a command | `fakeContext.ts`'s |
| the clock   | `slice link`, `unlink`  | the time of a row                      | the same           |

`WaitsOf`, `WaitingFor`, `LoopOf`, `ReadyOf`, `MayStart` and `WaitsSaid` take no port. A write is made under the lock, the rows read again there, so two links at once can't make a loop between them.

## The steps

Nearly all are there: `these slices have been added:`, `I run "…"`, `it prints:`, `it exits 2`, `nothing was written`, `<slice> is <state>`. New:

| Step                                   | Means                                                                    |
| -------------------------------------- | ------------------------------------------------------------------------ |
| `<slice> waits for <slice or message>` | `slice link` has been run for it, by the author of the scenario's writes |

## The cases

| Case       | How              | Shows                                                                                                                                                                                                                                    |
| ---------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NAME-01    | unit             | a message's name: `cl-vk7/348` taken; `banana`, `cl-vk7/`, `cl-vk7/0`, `cl-vk7/0348`, `cl-vk7/1.5` and `cl-vk7/345#2` refused; what's written reads back the same                                                                        |
| LINK-01    | scenario         | a link recorded, and `slice blockedby` lists it with its reason. `quick+`                                                                                                                                                                |
| LINK-02    | scenario         | the same link again: already, nothing written                                                                                                                                                                                            |
| LINK-03    | scenario outline | a loop refused, its path named: itself; two slices; three; its parent; its own part, a part of its part, a purpose's part; a parent's link reaching back to a part; two loops, the shortest named. And let in: a landed slice's old link |
| LINK-04    | scenario outline | each other refusal of `slice link`                                                                                                                                                                                                       |
| LINK-05    | scenario         | a message that asks: linked; answered, it's met. Superseded, it isn't, till the one in its place is answered                                                                                                                             |
| UNLINK-01  | scenario         | taken back, and gone from every read. `quick+`                                                                                                                                                                                           |
| UNLINK-02  | scenario outline | each refusal; a parent's link names the parent                                                                                                                                                                                           |
| MET-01     | unit             | `WaitsOf`: every row of "What's met", with a parent landed later, two levels of parts, parts landed one by one, and one added after; and a message declined                                                                              |
| LOOP-01    | property         | with any links `LoopOf` lets in, every slice can start and land in some order, by `WaitsOf`; and each it refuses would leave one that can't, but for the two under "A loop". A part lands on `main` in it (cl-rv1/401#5)                 |
| LOOP-02    | unit             | two links made at once that would close a loop between them: the other's row lands between the first read and the lock, and the second is refused (#6)                                                                                   |
| MOVE-01    | scenario         | `landed-on-parent` to `landed-on-main`, by `slice set`; and no other move out of it                                                                                                                                                      |
| BLOCKED-01 | scenario         | `blockedby` and `blocking`, plain and `--deep`; `needs` and `neededby` the same words. `quick+`                                                                                                                                          |
| SLICES-20  | scenario         | `slices`' line, with one met, one not, one dropped; and none on a landed slice                                                                                                                                                           |
| SLICES-21  | scenario outline | each filter, alone and with `--state`                                                                                                                                                                                                    |
| NEXT-01    | scenario         | the order; what's put aside or started isn't there; one with open parts is, saying how many, and one with a part building isn't. `quick+`                                                                                                |
| NEXT-02    | scenario         | six ready: five and the line; `--all`, six; none ready                                                                                                                                                                                   |
| NEXT-03    | unit             | `ReadyOf`: each rule of "What can start", a slice reached by two ways counted once, one waiting for a whole slice counted for each part, and every part ended                                                                            |
| START-40   | scenario         | refused while it waits, nothing written                                                                                                                                                                                                  |
| START-41   | unit             | `MayStart`'s four answers; the reason in the `note`, for one wait, two and a message; the state kept; **the same start run again, the same rows,** from no state and from `planned`; a reason too long; a purpose's start not asked      |
| START-42   | by hand          | a start with `--reason`, once, on a scratch store. By hand: a start that succeeds needs real git, till slice-002e                                                                                                                        |
| WAITS-01   | scenario         | on each store alone, a link and an unlink read back. `store-setup:each`                                                                                                                                                                  |

**The refusals are new checks,** so cl-rv1 writes LINK-03, LINK-04, UNLINK-02, START-40 and LOOP-01 from this before the build (slice-031b's retro, proposal 1), whoever builds.

## Today's links

Put in once, at the landing: a block for devalbo, made by cl-albo1 from the roadmap's "Needs first", each line read by devalbo first. **The nine slices above are set `landed-on-main` before it,** or slice-003a4's start would be refused for work on `main` since 2026-12-14. **slice-013b is added before it too,** and linked to by name: it's approved and has no row, so slice-013 would read as met with it not begun (cl-rp1/333#1). The roadmap then says its order, and what each needs is asked of dalbo.

## Outside the code

The guide's `commands.md`, `concepts.md` ("blocked by") and `planning.md` 1 ("what it waits on"), the README, and `AGENTS.md`'s "Slice work only on the slice's branch", at the landing.

## Changes

- **2026-12-23:** written.
- **2026-12-23:** all four read it: cl-rv1/401's seven, cl-rp1/328's five and cl-ops1/307's three, all taken. Found on the way by cl-albo1: `landed-on-parent` can't become `landed-on-main` today, so that move is added.
- **2026-12-23:** cl-vk7/344's nine and cl-rp1/333's one, all taken. cl-rp1 agreed to the design and the rest.
- **2026-12-23:** cl-rv1/402's seven, all taken, found by writing the five tests; they're in `checks/`, tried on a stand-in and on faults. cl-rv1 agrees with these in.
- **2026-12-23, since devalbo approved it:** how a slice waits for devalbo's answer, one line of "What's met", by devalbo's words: "the alternative is the message sends the expectaiton to the clanker to ask me the question and forwards me to the clanker". No code changes by it.
- **2026-12-23, since devalbo approved it:** "A message's name" and NAME-01, by devalbo's word; and a declined message isn't met (cl-rp1/347#2).
- **2026-12-23,** cl-rp1/349 and cl-rv1/406: the two fields' right kinds, two commits, a leading zero refused, and the line for a declined message.
- **2026-12-23, since devalbo approved it:** `next` lists a slice with parts, saying so (cl-rp1/352#6).
- **2026-12-23,** cl-rv1/409 and cl-rp1/358: `1 part open`, counted, `partsOpen` on `Ready`; one with a part building left out.
- **2026-12-23,** cl-vk7/356#3: a part building at any depth.
