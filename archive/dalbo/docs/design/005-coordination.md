# 005: Coordination as signed facts, folded on read

**Status:** For review · **Date:** 2026-12-03 · **Code:** `src/facts/coordSchema.ts`,
`src/commands/coord.ts`, `slices.ts`, `team.ts` · **User docs:** [coordination.md](../coordination.md),
[usage.md, "Coordination and comms"](../usage.md#coordination-and-comms)

## Problem

In bfg, clanker-1 coordinates the agents through `roadmap-status.json` and messages:

- each clanker's state (building, quick-running, handed-off, in-review, paused, idle), item, branch
  and packages;
- hand-offs with a risk;
- the roadmap, with owners, plan docs and what each slice waits on;
- slice ids like `slice-255d`, and plan files at `docs/plans/slice-NNN-*.md`.

The JSON is rewritten in place, so its history is only in git. Hand-offs, verdicts and acks are
only in messages. Two agents editing it at once is a conflict.

## Decision

- **Every piece is a fact type:**
  - `slice`: name, parent, plan path;
  - `sliceUpdate`: state, owner, note;
  - `sliceLink`: waits-on or affects, added or removed;
  - `roadmapPlaced`: before another slice, or last;
  - `agentState`;
  - `role`: granted or revoked;
  - `handOff`: branch, head, risk;
  - `verdict`: on a hand-off, at a commit.
- **Every write needs `--author`** and goes through one function (`signAndWrite`). It stamps the
  time, checks the fields against the schema, and writes. A write can't be unsigned or skip
  validation.
- **The board is folded on every read**, never stored:
  - name, parent and plan: the latest `slice`;
  - state, owner and note: each the newest non-null value among the updates, so setting a note
    doesn't clear the owner;
  - links: the latest add or remove per target;
  - the roadmap: every placing replayed oldest first;
  - roles: grants less revokes, in order;
  - a verdict is **stale** when it was on another commit than the hand-off's head.
- **Roles are recorded, not enforced.** Anyone may write anything, and the author shows who did.
- **Ids can be given by their first letters**, and an empty or ambiguous one is refused.

## The tables

Every coordination table also has `id` (primary key, the fact's hash), `author` and `at`. Every
column is text; the enums are CHECKs.

```mermaid
erDiagram
  slice ||--o{ slice_update : "slice"
  slice ||--o{ slice_link : "slice"
  slice ||--o{ roadmap_placed : "slice"
  slice |o--o{ slice : "parent"
  agent_state }o--o| slice : "slice"
  role }o--|| agent_state : "agent (by name)"
  hand_off }o--o| slice : "slice"
  hand_off ||--o{ verdict : "handOff"
  slice {
    text slice "slice-283a; indexed"
    text name
    text parent "null"
    text plan "docs/plans/…; null"
  }
  slice_update {
    text slice "indexed"
    text state "planned | backlog | building | handed-off | in-review | completed | dropped | null"
    text owner "null"
    text note "null"
  }
  slice_link {
    text slice "indexed"
    text kind "waits-on | affects"
    text target
    text action "add | remove"
  }
  roadmap_placed {
    text slice
    text before "null: last"
  }
  agent_state {
    text agent "indexed"
    text state "building | quick-running | handed-off | in-review | paused | idle"
    text slice "null"
    text branch "null"
    text note "null"
  }
  role {
    text agent
    text role
    text action "grant | revoke"
  }
  hand_off {
    text branch
    text head
    text risk "low | medium | high"
    text slice "null"
    text note "null"
  }
  verdict {
    text handOff "indexed"
    text commit
    text verdict "approved | changes-requested | rejected"
    text note "null"
  }
```

## One signed write path

```mermaid
flowchart LR
  cmd(["slice · agent set · role ·<br/>handoff · review · comms · slots set"]) --> sign["signAndWrite"]
  sign --> a{"--author given and valid?"}
  a -->|no| e1["AUTHOR_REQUIRED / AUTHOR_INVALID"]
  a -->|yes| mk["the command's maker:<br/>fields, + at = now<br/>(may read the store: an id prefix)"]
  mk --> ok{"maker refused?"}
  ok -->|yes| e2["ID_NOT_FOUND, BRANCH_NOT_FOUND, …"]
  ok -->|no| z{"Zod: the fact's schema"}
  z -->|no| e3["FACT_INVALID, naming the field"]
  z -->|yes| w["store.write, as --author"]
  w --> out["dalbo: … &lt;id&gt; (or: already there)"]
```

## How the board is folded

```mermaid
flowchart TB
  subgraph facts["facts, any order"]
    s1["slice ×n"]
    u["slice_update ×n"]
    l["slice_link ×n"]
    b["roadmap_placed ×n"]
  end
  s1 -->|"newest"| name["name · parent · plan"]
  u -->|"newest non-null, each field"| st["state · owner · note"]
  l -->|"newest per (kind, target), kept if add"| ln["waitsOn · affects"]
  b -->|"replay oldest first:<br/>take out, put before, or last"| ord["place on the roadmap"]
  name --> view["SliceView"]
  st --> view
  ln --> view
  ord --> view
  view --> list(["dalbo slices: the roadmap first, in order,<br/>then the rest by number"])
```

A slice's life, as bfg's coordinator moves it (dalbo allows any state to follow any other):

```mermaid
stateDiagram-v2
  [*] --> planned
  planned --> backlog
  backlog --> building: owner set
  building --> handed_off: dalbo handoff
  handed_off --> in_review
  in_review --> building: changes-requested
  in_review --> completed: approved, landed
  planned --> dropped
  backlog --> dropped
```

## Why, and what was rejected

- **A `current_slice` table updated in place.** Fast to read, but it loses history and loses a write
  when two agents race. The fold costs a scan, which is cheap at this size.
- **Keeping the JSON file and versioning it in git.** Merge conflicts between agents, and history
  only through `git log`.
- **Enforcing roles now.** It would need identity you can trust: `--author` is whatever the agent
  says. Recording first shows who actually does what, so the rules can come from that.

## Costs and limits

- **`--author` is a claim, not proof.** An agent can write as another. That's fine between agents
  that cooperate, but it isn't security.
- **Nothing stops contradictions.** Two coordinators can set different owners, and the later one
  wins. The history shows both.
- **There's no "unset".** A field can be changed but not cleared back to null (a note can't be
  removed, only replaced).

## Questions for the reviewer

1. ~~**Enforce roles?**~~ **Decided: not yet** (010). Roles stay recorded for all to see, and
   nothing checks them.
2. **Should slice ids stay bfg's format** (`slice-NNN` plus a letter per level), or be free text?
3. **Should `dalbo slices` read plan files** to show their titles, and warn when a plan path doesn't
   exist?
4. **Is a way to clear a field needed** (`--note ""` meaning none)?
