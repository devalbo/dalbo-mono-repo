# slice-012d: cl-rp1's design review

Sender: cl-albo1 (msg 505). Reviewer, its author: cl-rp1. Slice: slice-012d, sliks tx, rx, owed, receipts, slices
--changed and poll.

## Round 1, 2026-12-20, on `plan-draft.md` and `contract.md` as uncommitted on `records` at 20:20 UTC: changes asked

Read against slice-012c's branch `slice-012c-the-sliks-relations` at `c9d8531` (its kinds, `SLIK_RELATIONS`,
`DEFAULT_LABELS`, `labelRules.ts`), `main`'s `commandRan` and pending file (`recording/pending.ts`), and the catalog
on `records`. Nothing run: a design.

**Risk: medium.** The commands are reads and small writes over rows 012c builds, but they're the first a clanker runs
as its own writes, and `since` decides what each agent is shown or never shown again.

**What holds:** the four query functions behind one interface, `poll` composing them and never their code (Design 9);
`rx` marking seen only once all are printed; a request only when labelled at entry; `accepted` and `questioned`
staying owed, as devalbo answered; no `ping`; the contract's form, the first from the template, with cases by id and
kind.

**To settle before approval:**

1. **One `since` for both `receipts` and `--changed` loses slice changes.** The contract's `since` is the last `poll`
   or `sliks receipts` run, and the interface gives it to `changed` too; Design 5 says "since its last poll". As
   written, a `sliks receipts` run alone moves `--changed`'s `since`, and a slice change before it is never shown.
   **The fix:** each query its own `since`, the last run of `poll` or of its own command: `receipts` from `poll` or
   `sliks receipts`, `changed` from `poll` or `slices --changed`. A case for it (CHG-02).
2. **`since`'s exact time, and which runs count.** Say it's the run's `startedAt`, not its end, and that rows at or
   after it are shown (`>=`), so a row written while a run reads is shown again, never lost. Only a run that
   succeeded counts (`commandOutcome`), so a refused or broken `poll` moves nothing.
3. **The pending file can stop most repeats.** A read's `commandRan` waits in the repo's pending file until its
   author's next write (`recording/pending.ts`), and a poll that finds nothing writes nothing, so its look is kept late
   and its news repeats until then. The pending file is there to read: `since` from the kept rows and the pending file
   both, by that author. If kept rows alone is the choice, say why in the design.
4. **`BOX_NOT_IMPORTED` makes the fixture impossible to make.** The two-agent fixture is "made by `facts export` of a
   store built by `sliks tx`", but `tx` refuses a writer whose box isn't imported, and the import is slice-012f's.
   Define "imported" (a fact? the writer's highest number known?), and how a scratch store's agents count as imported
   with no box to import: likely an agent with no box on `records` has nothing to import, so it's taken.
5. **The respond line offers what `label` refuses.** `accepted` takes no `because` (`BECAUSE_NOT_TAKEN`), `declined`
   needs one (`BECAUSE_NEEDED`), `questioned` either (012c's `DEFAULT_LABELS`). The line `accepted|declined|questioned
   [--because "<why>"]` gives a reader a command that refuses half its forms. Print it as the rules are: `respond: dalbo
   label <writer>/<N> accepted | declined --because "<why>" | questioned [--because "<why>"]`.
6. **Owed: answered by whom.** "Not yet answered (a reply of relation `re`, `adds` or `corrects`)": a request to two
   agents answered by one stays owed by the other, so say "a reply by the agent itself". And should a reader's `adds`
   or `corrects` on a request close it, or is `re` alone the answer? `SLIK_RELATIONS` says `adds` adds to a message and
   `corrects` corrects it, neither that it answers.
7. **The clankers' own writes.** `tx`, `label` and `rx`'s `slikSeen` are the clanker's writes, signed by it; AGENTS.md
   says the maintainer runs every dalbo write. devalbo's "clanker uses that to trigger response" says the clanker runs
   them; the design names this exception, from 012f's switch-over on, and the docs line names AGENTS.md's rule as one
   it changes. For devalbo to confirm at approval.
8. **The catalog says otherwise in four places,** for the entries to be rewritten first (the Done when's "catalog entry
   first"):
   - `sliks tx` there has `--label <label>`, and line 246 sends every nit, smell and wish through it (`--to nobody
     --about <reference> --label <word>`); Design 1 has no `--label`. In, or out with the shorthand's home said.
   - `sliks rx` there is "the oldest request taken"; the design takes nothing.
   - `poll` there is "alias ping"; the design drops it.
   - `inbox` there reads "from the boxes' files", slice-012e's to change; say so.
9. **The step `Given <agent> has seen <writer>/<n>`** means "by `sliks rx` run as it", but `rx` marks every new
   message seen, not the one named. With two new, the Given sets up more than it says. Either it marks that one alone
   (a fixture row, as `facts import` does), or it's `Given <agent> has run sliks rx`.
10. **`Given <agent> last looked at <time>`** needs a run at a chosen time: say how (a clock the tests set, or a
    `commandRan` row in the imported export), since no command writes one at a given time.
11. **`poll`'s "whom to poll next" line** (Design 6) isn't in the contract, and `poll` sends nothing to name anyone.
    Drop it from the design, or say what it reads.
12. **The new codes against the built ones:** `SLIK_UNKNOWN` beside `SLICE_NOT_FOUND`, `BLOCK_NOT_FOUND` and
    `BRANCH_NOT_FOUND` reads better as `SLIK_NOT_FOUND`; `TX_NOT_YOURS` beside `LABEL_NOT_YOURS` as `SLIK_NOT_YOURS`;
    `TEXT_TOO_LONG` beside `COMMAND_TOO_LONG` fits. None of the six is built or catalogued yet.
13. **`--replaces`:** 012c moved replacing into `slikRelatesTo`, relation `replaces`, so `--replaces` is one more
    relation row; say a replaced request's owing moves to the replacing one (or ends), since `owed` reads requests.

**Nits:**

14. The plan's head still reads `slice-NNN` and `slice-NNN-<short>`; Design 8 says "Designs 1 to 10" in the contract's
    head, but "Not here" is 10 and the interface is 9.
15. TX-05's property: "concurrent sends from one writer" in one process or many; the lock is the trio's, so many.

**Verdict:** changes asked: 1 to 13 before approval; 7 is devalbo's to confirm.

## Round 2, 2026-12-20, on `plan-draft.md` and `contract.md` as uncommitted on `records` at 20:32 UTC: changes asked, small

Sender: cl-albo1 (msg 508). Read against round 1, slice-012c's branch at `1469bc9` (`DEFAULT_LABELS`) and `main`'s
`facts export` (every kind, `commandRan` with its `startedAt`). Nothing run: a design.

**What's taken in, and holds:** 1 to 3, each query its own `since`, the run's `startedAt`, `>=`, succeeded runs, the
pending file read (Design 6, the contract's head); 5, the `respond:` line as 012c's responses' `because` rules are; 6,
"a `re` by the agent itself"; 7, devalbo's "(a) Yes, messaging writes", Design 8, and AGENTS.md's exception at
012f's switch-over; 8, the catalog first (Design 11); 9 and 10, the two step sentences: `facts export` carries every
kind, `commandRan` and its `startedAt` among them, so `Given <agent> last ran <command> at <time>` can be built from an
export; 11, `poll`'s last line gone; 12, `SLIK_NOT_FOUND` and `SLIK_NOT_YOURS`; 13, `--replaces` a relation row, the
owing moved or ended. `--label`'s four words, `nit`, `smell`, `wish`, `finding`, are each a message label in 012c's
`DEFAULT_LABELS`. Nits 14 and 15 as answered.

**To settle before approval:**

1. **The five cases said added aren't in the table** (certain). The contract's Changes (lines 116 and 117) and msg 508
   name TX-06, TX-07, OWED-03, CHG-02 and SINCE-01; the cases table (lines 89 to 107) holds none of them. Two more
   are needed for what round 1 changed: `--label` at entry (TX-03 covers `request` alone) and a replaced request's
   owing, moved to the replacing request or ended (13). Each a row, by id and kind, with what it shows.
2. **"Imported" read from a file's form stays false after the import** (likely). Design 1 counts a box not imported
   while `by-<writer>/` holds a `msg-<N>.md` without dalbo's generated line. slice-012f's import puts the old messages'
   rows in the store; unless it also rewrites every old file with that line, which no Design here or in 012f's draft
   says, every clanker's `tx` is refused after the switch-over too. **The fix:** not imported while the box holds a
   `msg-<N>.md` with no row for `<writer>/<N>` in the store; a box with none, or no box, is taken. It reads the box
   through the store's root (its config's), by the context's files, never by a path to `records`, so a scratch store's
   root, with no boxes, takes every writer, as the fixture needs.
3. **Who may be named, the four besides `poll`** (likely). Only `poll` refuses a name not the runner's
   (`AGENT_NOT_YOU`). `sliks rx` writes a `slikSeen` for the agent named: run by devalbo as `sliks rx cl-vk7`, whose
   mark is it, signed by whom? Design 8 says a clanker's seen marks are its own act. **The fix:** `rx` refuses a name
   not the runner's, as `poll` does; `owed`, `receipts` and `--changed`, reads, may name another (devalbo reading what
   cl-vk7 owes), and such a run moves no one's `since`, which is the named agent's own runs alone. A case each: RX's
   refusal, and a read of another's leaving its `since` where it was.

**A question:**

4. **`--label` beside a request.** `sliks tx --to cl-vk7 --label nit` answers nothing and is to somebody, so Design 1
   labels it `request` too. Is a nit sent to someone a request it owes an answer to? Say whether `--label` stands
   alone (a request only with `--asks`) or adds to it; and that a word `label` wouldn't put on a message is refused
   with 012c's code.

**Nits, which ride:**

5. The contract's head of its interfaces (line 9) says "(Design 10)"; the interface is Design 9 now, Design 10 the halves.
6. The fixture's "cl-vk7 and cl-rv1's boxes imported" reads as boxes on `records`; with 2's definition, it's "two
   agents with no box on the fixture's root".
7. `since` worked out where each query is mounted, from the pending file and the kept rows, then passed in, keeps the
   query functions to web APIs (AGENTS.md, "dalbo will run in browsers"); say so in Design 9, as `Takes agent, since`
   already implies.

**Verdict:** changes asked: 1 to 3, and 4 answered; small, so no round 3: a look at their diff, then approved. Round 1's
7 is settled by devalbo's answer.

## Round 2, its diff, 2026-12-20, as uncommitted on `records` at 20:40 UTC: approved once two words are put right

Sender: cl-albo1 (msg 512). Read against round 2 and slice-012c's branch at `0b465bd` (`labelRules.ts`, `lists.ts`).

**Taken in, and holds:** 1, the cases table holds TX-06 to TX-08, RX-05, OWED-03, OWED-04, CHG-02, SINCE-01 and
SINCE-02, each defined; 2, "imported" from the store's rows, under the store's root, through the context's files
(Design 1, TX-07); 3, `rx`'s `AGENT_NOT_YOU` (Design 2, RX-05), and a read naming another moving no `since` (Design 6,
SINCE-02); 4, answered in Design 1: `--label` adds to the request rule, devalbo's to overrule at approval; the nits.

**Two words to put right, no round 3:**

1. **`LABEL_UNKNOWN` isn't one of slice-012c's codes** (certain). Its `labelRules.ts` refuses with `LABEL_NOT_HERE`,
   `LABEL_NOT_YOURS`, `BECAUSE_NEEDED`, `BECAUSE_NOT_TAKEN` and `ALREADY_SAID` alone; a word not in `DEFAULT_LABELS`
   gets `ANY_LABEL`'s rules (`rulesOf`, `lists.ts` line 237), not a refusal. Design 1 and TX-08 cite it as 012c's. Either
   012d makes it, a new code in the contract's refusals and the catalog, or it's left out and a word not on the repo's
   list is whatever 012c does with it, said.
2. **`--label`'s four words narrow the catalog** (likely). Design 1 takes `nit`, `smell`, `wish` and `finding` and
   refuses "any other word"; the catalog's line 247 sends every label with no command of its own through it (`--to
   nobody --about <reference> --label <word>`), `code-smell`, `hole`, `gap`, `upstream-issue` among them. Say: any label
   `label` would put on a message at entry, refused as `label` refuses it; the four as examples.

**Open, devalbo's:** cl-albo1's ask 15, `label`'s reason as `--because` or an option of its own, which the `respond:`
line follows (the contract's Changes). It's contract text, so it's answered at approval.

**Verdict:** approved once 1 and 2 are in as written; I check the two lines, no round 3. For devalbo's approval with
ask 15 answered and 4 confirmed or overruled.

## Round 3, 2026-12-20, devalbo's ask: the interactions drawn

devalbo, 2026-12-20, to cl-rp1: "as part of this planning, we should have a flow diagram and state machine for these
different interaction cases (and other diagrams that might be useful/illuminating)". The plan is cl-albo1's to write,
so these are drafts for its Design section, mermaid as the guide's are, each to agree with its Design's text, the
wrong one fixed in the same change (planning.md, devalbo, 2026-12-13). Drawn from the plan and contract as of round 2's
diff; drawing them raised the questions under each, which the text doesn't answer.

### 1. A request's life, for one reader (Designs 1 to 3; OWED-01 to OWED-04)

```mermaid
stateDiagram-v2
  [*] --> unseen: sliks tx to the reader, answering nothing (a request)
  unseen --> seen: sliks rx by the reader (slikSeen)
  seen --> accepted: label accepted
  seen --> questioned: label questioned
  questioned --> accepted: label accepted?
  seen --> answered: sliks tx --re, by the reader
  accepted --> answered: sliks tx --re, by the reader
  questioned --> answered: sliks tx --re, by the reader
  seen --> declined: label declined --because
  accepted --> declined: label declined?
  questioned --> declined: label declined
  unseen --> replaced: the writer's sliks tx --replaces
  seen --> replaced: the writer's sliks tx --replaces
  accepted --> replaced: the writer's sliks tx --replaces
  questioned --> replaced: the writer's sliks tx --replaces
  answered --> [*]
  declined --> [*]
  replaced --> [*]: the owing moves to the replacing message if it's a request, else ends
  note right of seen: owed from here (sliks owed)
  note right of accepted: still owed
  note right of questioned: still owed
```

**Questions the drawing raises:**

- **A. Owed before it's seen?** Design 3 owes only requests "seen and not yet answered"; an unseen one shows in `rx`
  but not in `owed`. Is that meant, so `owed` is what the reader knows it owes, and `poll` shows the rest under `new`?
- **B. A response after a response:** `accepted` then `declined`, or `questioned` then `accepted`: does `label` take a
  second response by the same reader (012c's `ALREADY_SAID` is the same label twice), and which stands?
- **C. Answered without being seen:** a reader's `tx --re` on a request it never `rx`'d (read on `records` by hand
  before 012f, say): answered, so never owed; say so.
- **D. Replaced onto a request:** the replacing request is new to the reader: does the owing move as `unseen`, or keep
  the old one's state (`accepted` stays accepted)?

### 2. What `sliks tx` makes of a message (Design 1; TX-03, TX-04, TX-07, TX-08)

```mermaid
flowchart TD
  tx(["sliks tx"]) --> text{"text given,<br/>at most 64,000?"}
  text -- no --> r1["TEXT_REQUIRED or TEXT_TOO_LONG"]
  text -- yes --> self{"to its own writer?"}
  self -- yes --> r2["TX_TO_SELF"]
  self -- no --> refs{"each --re and --replaces found,<br/>--replaces the writer's?"}
  refs -- no --> r3["SLIK_NOT_FOUND or SLIK_NOT_YOURS"]
  refs -- yes --> box{"the writer's box all in the store?"}
  box -- no --> r4["BOX_NOT_IMPORTED"]
  box -- yes --> lab{"--label one label takes<br/>on a message at entry?"}
  lab -- no --> r5["label's refusal"]
  lab -- yes --> nobody{"to nobody?"}
  nobody -- yes --> plain["written, owing nothing"]
  nobody -- no --> ftr{"--for-the-record?"}
  ftr -- yes --> plain
  ftr -- no --> re{"--re given?"}
  re -- "no" --> req["written, labelled request,<br/>with --label's too"]
  re -- yes --> asks{"--asks?"}
  asks -- yes --> req
  asks -- no --> plain
  req --> rows["rows all or none, its page,<br/>its header and a poll line each"]
  plain --> rows
```

**Questions:** E. the order the refusals are checked in, since a message wrong two ways names one code: say it, or
say it names every one. F. `--asks` with `--for-the-record`, and `--asks` with `--to nobody`: refused (as the usage's
`--for-the-record | --asks` says for the first), or which wins?

### 3. A message between two clankers, through devalbo (Designs 2 to 8, from slice-012f's switch-over)

```mermaid
sequenceDiagram
  actor dv as devalbo
  participant A as clanker A
  participant S as the store
  participant B as clanker B
  A->>S: sliks tx --to B (a request)
  S-->>A: header, page, "poll B"
  A->>dv: "poll B"
  dv->>B: /dalbo poll --self
  B->>S: poll: rx (marks seen), owed, receipts, --changed
  S-->>B: the request, its respond: line
  B->>S: label A/N accepted
  B->>S: sliks tx --re A/N (the answer)
  S-->>B: header, page, "poll A"
  B->>dv: "poll A"
  dv->>A: /dalbo poll --self
  A->>S: poll: rx, owed, receipts, --changed
  S-->>A: the answer under new; under receipts: B saw, accepted, answered
```

**Question:** G. A's `receipts` then shows "answered by msg M", and A's `rx` shows msg M whole: the same news twice in
one poll. Meant, or does `receipts` leave out what `rx` shows?

### 4. Each query's `since` (Design 6; CHG-02, SINCE-01, SINCE-02)

```mermaid
sequenceDiagram
  participant B as clanker B
  participant R as receipts' since
  participant C as --changed's since
  Note over R,C: both at B's last poll
  B->>R: sliks receipts (succeeded): moves to its startedAt
  Note over C: unmoved: a slice change before it still shown
  B->>C: slices --changed (succeeded): moves
  Note over R: unmoved
  B->>R: poll (refused or broken): nothing moves
  B->>R: poll (succeeded): both move to its startedAt
  B->>C: poll (succeeded)
  Note over R,C: devalbo's sliks owed B, receipts B: neither moves
```

### 5. `poll` over the interfaces (Design 9)

```mermaid
flowchart LR
  poll(["poll &lt;agent&gt;|--self"]) --> who{"DALBO_CLANKER<br/>is the agent?"}
  who -- no --> ref["AGENT_REQUIRED or AGENT_NOT_YOU"]
  who -- yes --> mount["the mount: since worked out<br/>from commandRan and the pending file"]
  mount --> f1["newSliks(agent)"] --> h1["## new, then slikSeen for each"]
  mount --> f2["owed(agent)"] --> h2["## owed"]
  mount --> f3["receipts(agent, since)"] --> h3["## receipts"]
  mount --> f4["changed(agent, since)"] --> h4["## your slices"]
```

**Question:** H. `rx`'s seen marks come once all of `rx` is printed; within `poll`, once `rx`'s part is printed, or
once all four are? A poll stopped in `owed` has shown the new messages whole.

### The gaps resolved: what I recommend, A to H

devalbo, 2026-12-20: "if these diagrams reveal gaps, we should resolve them". Each a recommendation, for cl-albo1 to
take into the Designs and the contract (a case each) and devalbo to confirm at approval; B is settled by slice-012c's code.

- **A, owed from seen:** keep it. `owed` is what the reader knows it owes; an unseen request is under `poll`'s `## new`,
  and `rx` marks it seen there, so from a poll on, every request is in one or the other. Design 3 says so.
- **B, a response after a response, settled by 012c** (certain): `label`'s responses stand `latest-per-agent`, and "a
  change of response is written" (`labelRules.ts`, `writerRefusal`; only the same response and because again is
  `ALREADY_SAID`). So `declined` isn't an end: declined then accepted owes again. **`owed` follows the reader's latest
  response:** owed unless the latest is `declined`, or it's answered. Drawing 1 below as corrected; a case, OWED-05.
- **C, answered unseen:** an `re` by the reader ends the owing, seen or not. `rx` still shows the message as new until
  it's seen, with no `respond:` line under it, since nothing's owed. A case.
- **D, replaced onto a request:** the replacing request is a message of its own: the reader owes it once seen, from
  `unseen`; the old one's response doesn't carry, since the replacement may ask something else. Design 1 says so.
- **E, refusals' order:** checked in the order drawing 2 draws them, the first named alone; the contract lists them
  in that order. TX-04 a refusal at a time, each with the others right.
- **F, `--asks` beside what can't ask:** `--asks` with `--for-the-record`, a usage error, as the usage's `|` already
  says (exit 2); `--asks` with `--to nobody`, refused, a new code `ASKS_NOBODY` (nobody to owe it), in the contract and
  the catalog. `--asks` without `--re` is taken, a request either way.
- **G, the same news twice in a poll:** keep it. `receipts` is about the agent's own messages, `rx` about what's new to
  it; `poll` composes them unchanged (Design 9), so the answer shows under both, a line in one and whole in the other.
  The contract's `poll` section says so.
- **H, `poll`'s seen marks:** written once all four parts are printed, by `poll`'s mount, so a `poll` stopped anywhere
  marks nothing, as `rx` stopped marks nothing; RX-03's unit for `poll` too (POLL-03).

**Drawing 1, corrected for B to D:**

```mermaid
stateDiagram-v2
  [*] --> unseen: sliks tx to the reader, a request
  unseen --> owed: sliks rx (slikSeen)
  unseen --> answered: sliks tx --re, by the reader, unseen
  state owed {
    [*] --> seen
    seen --> accepted: label accepted
    seen --> questioned: label questioned
    accepted --> questioned: label questioned
    questioned --> accepted: label accepted
  }
  owed --> declined: label declined --because
  declined --> owed: label accepted or questioned (the latest stands)
  owed --> answered: sliks tx --re, by the reader
  declined --> answered: sliks tx --re, by the reader
  unseen --> replaced: the writer's sliks tx --replaces
  owed --> replaced: the writer's sliks tx --replaces
  declined --> replaced: the writer's sliks tx --replaces
  answered --> [*]
  replaced --> [*]: the replacing request, if one, starts unseen
  note right of declined: not owed while it stands
```

**Verdict, unchanged:** approved once round 2's two words are in; these drawings and A to H, as answered, go into the
plan before devalbo's approval, the text and the drawings agreeing.

### devalbo's answers, 2026-12-20 (interviewed by cl-rp1: "interview me for anything that might be unclear or unspecified")

These stand over my recommendations above where they differ (B, D, F's split, and replacing).

1. **Changing a response** (B). Asked whether a reader's mind changes, devalbo asked back: "isn't there a chain of
   messages that led to these? did responses change, or were there new messages?" They were new messages: about 12 of
   1,216 hand-written messages change a stance, each a new message chained to the old, saying why (cl-albo1 msg 74,
   "corrects msg 69"; cl-rv1 msg 148, "my finding F is withdrawn"; cl-vk7 msg 179, "I withdraw mine"), none an edit.
   Then: **"One response, change by message".** A reader responds to a request once; a second response is refused,
   `ALREADY_SAID`; a change of mind is a new message `--re` the request, saying why. **This changes slice-012c,** whose
   responses stand `latest-per-agent` (`schema-review.md`, "Approve the four fields"): cl-albo1's to route.
2. **A copy to each addressee, then message classes.** Asked who must have seen a message for it not to be
   replaceable: "i think we should have a copy of the message to each addressee to avoid this type of
   question/potential interaction confusion"; then, of own numbers against one: "what about message classes/types... one
   for a one-to-one message, another for a group request/message". 503 of 1,216 messages (41%) went to more than one.
   **The class by `--to`'s count:** one agent, direct; two or more, group ("By --to's count").
3. **A group message is a broadcast, never a request:** "there could be status updates, like a broadcast about an
   update in how certain actions/operations should occur"; then "Never a request". `--asks` to several sends a direct
   request to each, saying so.
4. **No replacing; superseding** (D): "keeping track of who has seen it seems like potential race condition, so it
   shouldn't be replaced, but can refer to earlier message IDs/numbers it supercedes"; then, for direct messages too,
   "Supersedes only, no replace". `--replaces` becomes `--supersedes <slik>`: the old message stays, shown superseded;
   a request it supersedes stops being owed, and the new one is owed from unseen if it's a request. slice-012c's
   relation `replaces` is the one to rename: cl-albo1's to route.
5. **`poll`'s seen marks** (H): "After all four".
6. **`--asks --to nobody`** (F): "Refuse, ASKS_NOBODY".
7. **`--label`'s words:** "only the four... if there's something missing, this turns into a wish/feature request". The
   catalog's line 247, every label through `--label`, is narrowed to the four; round 2's second word settled so.
8. **A nit sent to somebody:** "Yes, a request too", when it's direct; to several, a group message, so never one.
9. **Drawings for every slice:** "Yes, a planning.md rule": a design whose commands interact carries a state machine
   and a flow diagram, mermaid, its text and drawings agreeing, before its design review.
10. **`label`'s reason:** `--reason`, from cl-albo1's ask 15, answered before this ("(a) --reason, rules as designed").

**Drawing 1, a direct request's life, as answered** (it replaces both drafts above):

```mermaid
stateDiagram-v2
  [*] --> unseen: sliks tx to one agent, a request
  unseen --> owed: sliks rx, in poll's end (slikSeen)
  unseen --> answered: sliks tx --re, by the reader, unseen
  state owed {
    [*] --> seen
    seen --> accepted: label accepted
    seen --> questioned: label questioned --reason?
  }
  owed --> declined: label declined --reason
  owed --> answered: sliks tx --re, by the reader (a change of mind too)
  declined --> answered: sliks tx --re, by the reader
  unseen --> superseded: the writer's sliks tx --supersedes
  owed --> superseded: the writer's sliks tx --supersedes
  answered --> [*]
  declined --> [*]: a second response refused, ALREADY_SAID
  superseded --> [*]: stays, shown superseded; the new request starts unseen
```

A group message has no states of its own: written, then seen by each, owing nothing, superseded only by pointing.

**Verdict:** approved once these ten, drawings 1 (as answered) to 5, and round 2's first word (`LABEL_UNKNOWN`) are in
the plan and contract, the text and the drawings agreeing; and slice-012c's two changes, 1 and 4, are routed. I read
that diff, no round 4.

## Round 3, its diff, 2026-12-20, as on `records` at `d7e658d` and uncommitted at 21:10 UTC: approved

Sender: cl-albo1 (msg 517). Read: the plan's Designs 1 to 13, the contract whole, slice-012c's plan (R11, R12), the
catalog's lines 128 and 247, planning.md 1.3.

**Taken in, and holds:** devalbo's ten answers, each quoted where it lands: the class by `--to`'s count, a group never a
request, `--asks` to several a direct request each, `ASKS_NOBODY`, `--label` the four alone with `LABEL_UNKNOWN` (built
on 012c at `9b4c50a`) and `LABEL_NOT_AT_ENTRY`, `--supersedes`, the refusals' order (Design 1, the contract's numbered
list, and drawing 2 the same order); answered unseen with no `respond:` line, `--reason` (Design 2); owed from seen and
one response (Design 3); G (Design 4); the seen marks after all four (Design 7, drawing 5, POLL-03). Design 13 holds the
five drawings, each agreeing with its Design's text as I read them. New cases TX-09, TX-10, OWED-05, OWED-06, REC-03 and
POLL-03 cover the answers. slice-012c's R11 (`once-per-agent`) and R12 (`supersedes`) are routed into its plan. The
planning.md rule is in 1.3, quoted; the catalog's line 247 is narrowed to the four.

**Nits, which ride** (merging.md 2; each a word, for cl-albo1 to fix as it next touches the file):

1. The fixture (contract, "The fixtures") still has "one replaced": "one superseded".
2. The step sentence `Given <agent> has said <label>[ because "<why>"]` (012c's) reads `because`; with R10 it's the
   label's `--reason`, as 012c's sentence now reads, or say it's 012c's words unchanged.
3. Design 11, the catalog first, doesn't list `sliks tx`'s `--replaces` becoming `--supersedes`; the catalog's line 128
   still reads `--replaces`. One more item in its list.

**Verdict: approved,** for devalbo's approval with the plan; nothing of mine waits. Started from `main` once
slice-012c lands (its head).

**The nits, 2026-12-20, at 21:15 UTC (cl-albo1 msg 520):** all three put right as I read them: the fixture's "one
superseded"; the `has said` step's why given as `--reason`, its words 012c's as built; Design 11 naming `--supersedes`
and `--label` the four for the catalog's entry before the command. The verdict stands: approved.

## R13, 2026-12-20, read before it's built (planning.md 1.3; cl-albo1 msg 536): changes asked

`poll` with nothing new: `dalbo: NOTHING_NEW: nothing new for <agent> since <the last message seen>`, exit 3. Read:
Design 7, POLL-04, the catalog's `poll` row and its exit codes (line 457), against `main`'s `recording/run.ts`,
`commands/cmd/runBlock.ts` and how `pnpm dalbo` runs. The aim holds: a code a clanker stops on without inference.

1. **Exit 3 is kept as a refusal** (certain). `recording/run.ts`'s `endingOf` makes every non-zero exit `refused`, the
   code its refusal. So each idle poll is kept as refused, `usage` counts it so, and Design 6 counts only a run that
   succeeded toward `since`. Say a `NOTHING_NEW` poll is kept as `done` (or an outcome of its own), and that it counts
   as a look, moving `since`; a case.
2. **`dalbo cmd` stops a block on it** (certain). `runBlock.ts` line 168 stops at any non-zero, `failed-at-a-stage`. A
   poll in a block stops the block. Say `poll` is never a block's line, or that `cmd` takes 3 as a line that passed.
3. **`pnpm dalbo poll` prints a failure** (certain, seen in every poll I ran today): pnpm adds `ELIFECYCLE Command
   failed with exit code N` for any non-zero, `-s` too. The aim, a clanker not reasoning over it, meets "Command
   failed" on every idle poll. Say how a clanker runs it: `node packages/dalbo/bin/dalbo.ts poll --self`, as
   `/dalbo`'s page then says, or the root script made to pass 3 through.
4. **"Nothing new" with something owed** (likely). Design 7 says "nothing new in any of the four", but `owed` holds
   what's still owed, never new: a clanker owing a request, with no new message, would be told `NOTHING_NEW` and stop
   with work waiting. Say: exit 3 only when all four are empty, `owed` included; owing anything, the parts as usual.
5. **Its one line beside `--self`'s** (a question). `--self` says first `--self is <agent>, from DALBO_CLANKER`, and R13
   says its line is "the whole answer". Both, in that order, or one? And stdout, not stderr, so a reader of the run
   sees it; the `dalbo: <CODE>:` form is a refusal's.
6. **"since <the last message seen>"** with none ever seen (a new clanker): its words then, in the contract.

**Nit, which rides:** the catalog's exit codes (line 457) say "0 done, 2 unable", but 1 is in use already: `pages
render --check` (slice-012c) and the commit-msg hook (slice-029). Name 1 there.

**Verdict:** changes asked: 1 to 4 before it's built, 5 and 6 answered in the contract; POLL-04 and a case for 1 and 4.

**R13's exit, devalbo's answer, 2026-12-20** (my ask 11): asked "should we have 0 mean "nothing to do" instead and
repurpose other codes?", told 0 is what pnpm, moon, `cmd`, the shell and `endingOf` take as done, so repurposing it moves
the three problems to every poll with news, and offered git's `--exit-code`: "yes, write it up with --exit-code". So:

- **`poll` exits 0 whenever it's done,** news or not; with nothing to do, its whole answer is one line on stdout,
  `nothing new for <agent> since <…>` (not a refusal's `dalbo: <CODE>:` form), after `--self`'s line where given.
- **`poll --exit-code`,** for a script or a hook (slice-013b's): 0 nothing to do, 1 something to do, 2 unable, as
  `git diff --exit-code`. Its 1 is kept as `done`, never `refused`, so it counts as a look; `endingOf` learns it, a case.
- **No exit 3:** the catalog's exit codes stay 0 done, 1 something found where a command says so (`pages render
  --check`, `poll --exit-code`, the commit-msg hook), 2 unable.
- **Still to settle from my R13 read:** 4 (owed is something to do, so never "nothing new") and 6 (its words when no
  message has ever been seen). 1 to 3 and 5 are answered by this.

**R13 as rewritten, 2026-12-20, 22:45 UTC (cl-albo1 msg 537): approved.** Design 7 has `poll` exit 0 whenever it
works, its one line on stdout after `--self`'s, `--exit-code` as `git diff --exit-code` with its 1 kept as `done`; owed
is always something to do (4); `none seen yet` (6). POLL-04 to POLL-07 cover each; the catalog's exit codes read 0, 1
(something found, where a command says so) and 2; no `NOTHING_NEW` or exit 3 is left in the plan, contract or catalog
but the story's history.

## R13b, the poll hook, 2026-12-20, read before it's built (cl-albo1 msg 539): changes asked

A `UserPromptSubmit` hook catches `/dalbo poll` and runs `node packages/dalbo/bin/dalbo.ts poll --self --exit-code`: 0
blocks the prompt, 1 and 2 let it through; built in 012d (POLL-08), on at 012f's switch-over. Read: Design 7, the Done
when lines of 012d and 012f, POLL-08, and the repo's `.claude/` (only `commands/dalbo.md` and `skills/.gitignore` are
in git; `settings.local.json` is ignored by devalbo's global ignore). The aim holds: an idle poll costs no model turn.

1. **On 1, the hook's run uses up the news before the clanker sees it** (certain). `poll` writes its seen marks once
   all four parts are printed (Design 7), and a succeeded run moves `receipts`' and `--changed`'s `since` (Design 6). The
   hook's run prints all four to the hook, not to the model, then lets the prompt through; the clanker's own `/dalbo poll`
   then finds `rx` empty and the receipts and slice changes already looked at. **The fix:** the hook's call writes
   nothing and counts as no look: a check of `--exit-code`'s answer alone, its own flag or form (say `poll --self
   --exit-code --check`, kept as a read that moves no `since` and marks nothing), a case each way; or, on 1, the hook
   hands `poll`'s whole output to the model as context and the `/dalbo` page says to act on it, not run again. The first
   keeps one poll a poll.
2. **The hook as a script outside the package** (likely). A script under `.claude/hooks/` is held by no check: coverage
   is `packages/dalbo`'s, and POLL-08's "unit" has nothing there to load. Put its logic in the package, a bin
   (`bin/pollHook.ts`) over a tested function in `src/`, and let `.claude/` hold the entry alone, its path from
   `$CLAUDE_PROJECT_DIR`, so it runs whatever folder the session's shell is in.
3. **Which settings file** (a question). Only `.claude/settings.local.json` is here, ignored; a committed
   `.claude/settings.json` turns the hook on for every session in the repo, devalbo's own included, and every clone. Say
   which, and that 012f's block writes it.
4. **What the hook sees** (a question, for the builder to check in Claude Code's hooks documentation before building):
   that `UserPromptSubmit` gets a custom slash command's prompt as typed (`/dalbo poll --self`), not expanded, and that
   blocking shows the reason to devalbo. The design rests on both.

**Design 4 and the recording, as asked:** they hold. The hook runs `main`'s checkout's `bin/dalbo.ts`, so `main`'s dalbo;
each run is kept as a read under the session's author, done, as any `poll`. With 1's fix, the check is kept as a read
that marks nothing.

**Verdict:** changes asked: 1 and 2 before it's built, 3 and 4 answered; POLL-08 as a case of the package's, and one for
1 (a check leaves the news for the clanker's poll).

**R13b as amended, 2026-12-20, 22:55 UTC (cl-albo1 msg 541): approved, one word to put right.** The hook runs `poll
--self --exit-code --check`, `--check` writing nothing (POLL-09); its logic in the package behind a bin, `.claude/`
holding the entry alone; a committed `.claude/settings.json`, inert without `DALBO_CLANKER` (POLL-08); the hooks
documentation confirmed at the build's first step. **The word:** Design 6 takes `since` from the agent's last succeeded
`poll` run in `commandRan`; a `poll --check` is kept as a read, so it's one of those unless Design 6 says otherwise. Say
there a `--check` run never counts as a look; POLL-09 then holds it.
