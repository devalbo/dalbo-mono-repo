# Coordination: slices, agents, messages, slots and locks

This page covers the facts agents coordinate through, in the same store as the run facts
([data.md](./data.md)):

- **slices**: their state, owner, plan, what they wait on and affect, and the roadmap's order;
- **agents** and their **roles**;
- **hand-offs** and reviewers' **verdicts**;
- **messages** between agents, with **acks**, and the comms mode that sends and waits for them;
- **beliefs**: what agents believe about the repo now, with how sure they are;
- **slots and locks** on the machine, which `dalbo all` can wait for, and their **renewals**.

It replaces what bfg's coordinator keeps in `roadmap-status.json` (clanker states, hand-offs, the
backlog) and in messages (hand-offs, verdicts, acks), and its load-lock slots. Every one of those is
a fact here.

## The rules every coordination fact keeps

- **Signed.** Every write needs `--author <you>`, and the store keeps the author with the fact.
  Anyone may write anything: roles are recorded for all to see, and nothing enforces them yet.
- **Append-only.** Nothing is changed or deleted. A change is a new fact with its time (`at`),
  and the current state is the latest. So history keeps what a coordinator decided before they
  changed it, and two agents writing at once both land.
- **About a repo.** Slices and their updates, links and places, agents' states, hand-offs and
  beliefs carry the repo's moniker (`repo`), set from where the command runs, and reads show this
  repo's. Roles, messages and acks are about agents, who work across repos; slots are about the
  machine. ([data.md](./data.md#which-repo-a-fact-is-about))
- **Ids from content.** As with every fact, an id is a hash of the fact, so writing the same fact
  twice adds nothing. Any command that takes an id takes its first few letters.

## Data relationships

```mermaid
erDiagram
  slice ||--o{ sliceUpdate : "state, owner, note"
  slice ||--o{ sliceLink : "waits-on, affects"
  slice ||--o{ roadmapPlaced : "place in line"
  slice |o--o{ slice : "parent of"
  agentState }o--o| slice : "working on"
  role }o--|| agent : "granted to"
  agentState }o--|| agent : "set by"
  handOff }o--o| slice : "delivers"
  handOff ||--o{ verdict : "reviewed in"
  message }o--o| slice : "about"
  message |o--o{ message : "replyTo"
  message ||--o{ ack : "acknowledged by"
  resource ||--o{ claim : "slot held by"
  resource ||--o{ waiting : "in line for"
  waiting |o--o| claim : "ended by (waited)"
  claim ||--o| release : "given back by"
  claim ||--o{ renewal : "lease moved by"
  belief }o--|| agent : "held by (author)"

  slice {
    text repo "the repo's moniker"
    text slice "slice-283a"
    text name
    text parent "null for a top slice"
    text plan "docs/plans/slice-283-x.md"
  }
  sliceUpdate {
    text slice
    enum state "planned backlog building handed-off in-review completed dropped"
    text owner "an agent"
    text note
  }
  sliceLink {
    text slice
    enum kind "waits-on, affects"
    text target "waits-on: an added slice; affects: a package"
    enum action "add, remove"
  }
  roadmapPlaced {
    text slice
    text before "null: last"
  }
  agentState {
    text repo
    text agent
    enum state "building quick-running handed-off in-review paused idle"
    text slice
    text branch
    text note
  }
  role {
    text agent
    text role "coordinator, reviewer, an area"
    enum action "grant, revoke"
  }
  handOff {
    text repo
    text branch
    text head "the commit handed off"
    enum risk "low medium high"
    text slice
    text note
  }
  verdict {
    text handOff
    text commit "the commit reviewed"
    enum verdict "approved changes-requested rejected"
    text note
  }
  message {
    text from
    text to "an agent, or all"
    text slice
    text replyTo
    text body
  }
  ack {
    text message
    text by
    text note
  }
  resource {
    text resource "run, deploy, anything"
    int slots "1 makes it a lock"
    text note
  }
  claim {
    text resource
    text holder
    text machine
    int pid "null: held by lease"
    text expires "null: no lease"
    text waited "the waiting it ended"
  }
  waiting {
    text resource
    text holder
    text machine
    int pid
    text expires
  }
  release {
    text claim
    text by
  }
  renewal {
    text claim
    text by
    text expires "the lease's new end"
  }
  profile {
    text repo
    text agent "clanker-d1"
    text purpose "what it's for"
    text areas "packages/dalbo docs/"
  }
  belief {
    text repo
    text key "dev-server"
    text section "null: Other"
    text statement "null: dropped"
    enum confidence "verified verified-negative reported assumed"
    text checked "how it was observed; required when verified"
    text seen "the values seen"
    text depends "branch:x@commit path:f@commit slot:r belief:k"
  }
```

`sliceUpdate`, `sliceLink` and `roadmapPlaced` carry `repo` too. Every table also has `id`, `author`
and `at`. The SQLite tables CHECK each column's type and enum,
as the run facts' tables do.

## From facts to the board

None of the commands below stores a "current" row. Each reads the facts and folds them, so the
board is always what the history says.

```mermaid
flowchart LR
  subgraph facts["Facts (append-only)"]
    s["slice"]
    su["sliceUpdate"]
    sl["sliceLink"]
    bp["roadmapPlaced"]
    as["agentState"]
    r["role"]
    h["handOff"]
    v["verdict"]
  end
  s -->|"latest per slice"| sv["slices"]
  su -->|"latest non-null state, owner, note"| sv
  sl -->|"latest add or remove per target"| sv
  bp -->|"replayed oldest first"| sv
  as -->|"latest per agent"| av["agents"]
  r -->|"grants less revokes"| av
  h --> hv["handoffs"]
  v -->|"latest per hand-off;<br/>stale if not on its head"| hv
```

- **A slice's state, owner and note** are each the newest non-null value among its updates, so
  `slice set --note` doesn't clear the owner.
- **The roadmap is the ordered slices still to do.** Placed slices come first: every
  `roadmapPlaced` replayed oldest first, each taking the slice out of line and putting it before
  another, or last. The rest are ordered by inference: each after what it waits on, a parent after
  its children, then by number. `dalbo roadmap` lists it, `dalbo next` gives its first ready slice,
  and `dalbo report roadmap` reports it.
- **Areas of code** ([design/015](./design/015-areas-of-code.md)) are named parts of the repo, made
  of moon projects and folders, each with at most one principal clanker (`dalbo area set`). What a
  slice affects is an area, checked when linked; task runs and smells map to areas when read.
- **Ids are bfg's**: `slice-` and three digits, the next number from `slice add`, never reused; then a
  level per step down, alternating one letter and one number (`slice-273c`, `slice-273c2`,
  `slice-273c2a`; devalbo, 2026-12-05), so a slice's parent is its id less its last level. No
  other shape is accepted ([design/013](./design/013-slices-as-bfg-has-them.md)).
- **Dependencies are between slices.** A wait must name an added slice and can't close a loop,
  counting that a parent waits on its children. A slice is **blocked by** its waits not completed
  and its children not completed or dropped, and **ready** when it's open and blocked by nothing.
- **No slice has an estimate**, in points or time: what's next is order and readiness.
- **A verdict is stale** when it was on another commit than the hand-off's head, so a review of an
  older push isn't read as a review of this one.

## Comms mode

Agents message each other through the store. `inbox` shows what's to you (or to `all`) and not yet
acked by you; `wait` blocks until something is.

```mermaid
sequenceDiagram
  participant C1 as clanker-1
  participant DB as facts store
  participant C7 as clanker-c7
  C7->>DB: comms wait --author clanker-c7
  loop every --every seconds, up to --timeout
    DB-->>C7: inbox: nothing yet
  end
  C1->>DB: comms send --to clanker-c7 --body "slice-283 is yours"
  DB-->>C7: inbox: Zk2P5kP4 from clanker-1 (wait ends, exit 0)
  C7->>DB: comms ack Zk2P5k --note "on it"
  C7->>DB: comms send --to clanker-1 --reply-to Zk2P5k --body "c7/coord, ~1h"
  C1->>DB: comms sent: acked by clanker-c7 (on it)
  C1->>DB: comms thread Zk2P5k: both messages, with their acks
```

- `wait` opens the store afresh for each look, so with `--store evolu` each look syncs through the
  relay first. It exits 1 when nothing came in time, so a script can loop on it.
- A message to `all` is acked by each reader on their own; `sent` shows who has.
- `thread` walks `replyTo` up to the first message and back down through every reply.

## Slots and locks

A **resource** has slots: `dalbo slots set run 2`. One slot makes it a lock, a mutex. An agent
**claims** a slot and **releases** it.

**Any name is a resource.** Claiming a name no one defined makes it a lock: a **named slot** for
whatever needs one, with nothing to set up. `dalbo slots` marks such a name "named only by its
claims". Once it's used enough to deserve one, `dalbo slots set <name> <n> --note "<what it guards>"`
**formalizes** it: its count, and a note saying what it's for.

**Categories of things to lock.** A name `<category>:<thing>` puts the resource in a category:
`worktree:/repo-merge` is one worktree, `schema:facts` one database's schema. Defining the
category, `dalbo slots set <category>: <n>` (note the trailing colon), sets every resource in it
that has no definition of its own. `dalbo slots categories` lists them.

| Category | Guards | Who holds it |
| -------- | ------ | ------------ |
| `worktree:<folder>` | A git worktree's folder: one job in it at a time. Two jobs that check out, install or check in one folder spoil each other's results. | `dalbo candidate`, for its merge worktree, from prepare to record. |
| `schema:<database>` | A database's schema and its migrations: one agent changing it at a time. Two agents regenerating one migration (dalbo's is squashed) make a conflict no merge can resolve. | An agent, by hand: `dalbo claim schema:facts --for 120 --note "slice-…"` before changing it. |
| `port:<n>` | A network port: one server on it at a time. | An agent starting a dev or preview server: `dalbo claim port:4321 --pid <server's pid>`. |

```mermaid
flowchart LR
  name["worktree:/repo-merge"] --> own{"defined itself?"}
  own -->|yes| uses1["its own slots and note"]
  own -->|no| cat{"worktree: defined?"}
  cat -->|yes| uses2["the category's slots and note"]
  cat -->|no| lock["a lock (1 slot)"]
```

The categories above are the ones dalbo knows. Any other prefix becomes a category once something
is claimed under it, so a new kind of lock needs no code. Add one to the catalogue
(`CATEGORIES` in `src/commands/slotView.ts`) once it's in regular use.

```mermaid
stateDiagram-v2
  [*] --> Looking: dalbo claim
  Looking --> Held: a slot is free, and no one is in line ahead
  Looking --> Full: no slot, no --wait
  Looking --> Waiting: no slot, --wait (a waiting fact)
  Waiting --> Looking: every --every seconds
  Waiting --> GaveUp: --timeout passes, or its process ends
  Held --> Held: dalbo renew (a renewal fact moves the lease's end)
  Held --> Released: dalbo release (a release fact)
  Held --> Lapsed: its process ends, or its lease runs out
  Full --> [*]
  GaveUp --> [*]
  Released --> [*]
  Lapsed --> [*]
```

- **One look is atomic.** A claim reads the slots and writes itself inside one exclusive section
  of the store (`FactStore.exclusive`). In SQLite that's an immediate transaction, so another
  process's claim waits for it. Two agents can't both take the last slot.
- **Slots live in the machine's SQLite store**, whatever `--store` says. Evolu can't lock across
  authors, and a machine's load is the machine's business.
- **Nothing is held forever.** A claim tied to a process (`--pid`, or `dalbo all`'s own) ends when
  that process does. Any other claim has a lease, 60 minutes unless `--for` says otherwise. A
  crashed agent's slot frees itself.
- **A lease can be renewed.** `dalbo renew <resource or claim> [--for minutes]` writes a `renewal`,
  and the claim is held until the latest renewal's end. A claim held only by its process has no
  lease to renew.
- **First come, first served.** A waiter may take a slot only when there are more free slots than
  waiters ahead of it.
- **`dalbo all` waits for a run slot** when a resource named `run` is defined. It waits up to an
  hour, holds the slot for its own process, and gives it back however the run ends.
- **`dalbo candidate` holds `worktree:<its merge worktree's folder>`** from preparing the worktree to committing
  the record, defined or not, so two candidates never share a worktree at once
  ([design/012](./design/012-merging-safely.md)). A second one waits its turn, up to an hour.
- **In code, `withSlot`** (`src/commands/runSlot.ts`) holds any named slot around a piece of work in
  the same way. A new use is one call.

```mermaid
sequenceDiagram
  participant A as dalbo all (clanker-a)
  participant DB as facts.sqlite
  participant B as dalbo all (clanker-b)
  A->>DB: BEGIN IMMEDIATE · run: 1 slot, 0 held · claim · COMMIT
  B->>DB: BEGIN IMMEDIATE · run: 1 slot, 1 held · waiting · COMMIT
  Note over B: "waiting for run, held by clanker-a"
  A->>A: moon, record, verdict
  A->>DB: release
  B->>DB: BEGIN IMMEDIATE · 0 held, first in line · claim (waited) · COMMIT
```

## Beliefs

What agents believe about the repo now, kept **only** as facts (no beliefs file is kept), so every agent can
keep its own, and the history of what was believed stays.

```mermaid
flowchart LR
  set["belief set dev-server<br/>'down', assumed"] --> later["belief set dev-server<br/>'up on :4321', verified"]
  later --> drop["belief drop dev-server<br/>(statement null)"]
  later -->|"latest per repo and key"| now["dalbo beliefs · report beliefs"]
  drop -->|"dropped: off the list"| now
```

- **The latest per repo and key holds.** A drop is a belief with no statement and no confidence;
  SQLite refuses one with only one of the two.
- **Confidence** follows [the guide](./beliefs-guide.md): `verified`,
  `verified-negative`, `reported`, `assumed`.
- **A belief is an observation** ([design/014](./design/014-beliefs-as-observations.md)): how it
  was checked (required when verified), the values seen, and what it rests on (`branch:` and
  `path:` pinned to their commit when stated, `slot:`, `belief:`).
- **Evidence, not a clock.** Each belief is shown with what has happened since it was stated: what
  it rests on that moved, runs and merges, hand-offs and agent changes, related beliefs in its
  section, and time. dalbo reads its facts and git (read-only) for it, and judges nothing. The status
  report warns when something a belief rests on moved.
- **A profile first**: a clanker holds beliefs only once it has a profile in the repo (`dalbo profile
  set`: purpose, areas of concern; its roles are `role` facts). `dalbo profiles` lists them.
- **Each clanker's own**: the latest per repo, clanker and key; refresh and drop act on your own;
  `belief:<clanker>/<key>` names another clanker's in `--depends`.
- **Agents suggest, the maintainer approves**: a belief change is proposed with its command first.
  `dalbo belief refresh <key>` records a re-check: observed again now, pins moved to where they are
  now.
- **`dalbo beliefs` prints Markdown**, by section: a view of the store, never saved as a file.

## Commands

All of them are in [usage.md](./usage.md#coordination-and-comms). In short:

```sh
dalbo slice add --name "coord facts" --plan docs/plans/slice-283-coord.md --author clanker-1
#   dalbo: slice-283 added …   (the next number)
dalbo slice add --parent slice-283 --name "the facts' tables" --author clanker-1
#   dalbo: slice-283a added …  (slice-283's first part)
dalbo slice assign slice-283a clanker-c7 --author clanker-1
dalbo slice set slice-283a --state building --author clanker-c7
dalbo slice link slice-284 --waits-on slice-283 --author clanker-1
dalbo roadmap --agent clanker-c7
dalbo slice place slice-284 --before slice-290 --author clanker-1
dalbo slices --state building
dalbo agent set --state building --slice slice-283 --branch c7/coord --author clanker-c7
dalbo role grant clanker-1 coordinator --author clanker-1
dalbo handoff --risk low --slice slice-283 --author clanker-c7
dalbo review KRatw1 --verdict approved --author clanker-1
dalbo comms send --to clanker-c7 --body "slice-283 is yours" --author clanker-1
dalbo comms wait --timeout 600 --author clanker-c7
dalbo slots set run 2 --author clanker-1
dalbo claim deploy --wait --author clanker-c7
dalbo renew deploy --for 30 --author clanker-c7
dalbo release deploy --author clanker-c7
dalbo belief set dev-server --statement "up on :4321" --confidence verified --author clanker-c7
dalbo beliefs
```
