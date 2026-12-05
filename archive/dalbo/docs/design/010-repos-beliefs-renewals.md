# 010: Facts name their repo; beliefs and lease renewals are facts

**Status:** Decided · **Date:** 2026-12-03 · **Code:** `src/commands/workspace.ts` (`repoOf`),
`src/commands/beliefs.ts`, `src/commands/slots.ts` (`renewSlot`), `src/reports/team.ts`,
`src/facts/migrations/` · **User docs:** [usage.md](../usage.md#beliefs),
[coordination.md](../coordination.md#beliefs), [data.md](../data.md#which-repo-a-fact-is-about) ·
**Builds on:** 001, 005, 007, 009

This page records what the first review of 001–009 decided, and what was built from it.

## The review's answers

| Question | Answer | What changed |
| -------- | ------ | ------------ |
| Squash the migrations? (001) | Yes | One migration, `…_facts`, makes every table. The store on this machine was copied across once (below). |
| Enforce roles? (005) | Not yet: record only | Nothing. Roles stay on record for all to see. |
| Add `dalbo renew`? (007) | Yes | A `renewal` fact, and `dalbo renew`. |
| Where do agent skills live? (008) | Shipped with dalbo | 008's plan says so. Nothing built yet. |
| A status page on the site? (009) | No | The terminal and `--json` are enough. |
| Which reports next? (009) | Agents' status, and the repo's current beliefs | The `agents` and `beliefs` reports, beliefs as facts, and a repo moniker on every fact about a repo. |

## 1. Every fact about a repo names it

Several repos' agents can work at once, and a store can be shared (a common `DALBO_STORE_DIR`, or
one Evolu relay). So every fact about a repo's code or work carries `repo`, its **moniker**:

- the root `package.json`'s `name` (here `devalbo-com`): the same in every clone and worktree, and
  readable;
- or, in a repo without one, the first 12 characters of the repo's first commit, the id its store
  folder already uses.

```mermaid
flowchart LR
  root["repo root"] --> pkg{"package.json<br/>has a name?"}
  pkg -->|yes| name["repo = its name<br/>(devalbo-com)"]
  pkg -->|no| commit["repo = first commit's<br/>first 12 characters"]
  name --> facts["runStarted · taskRun ·<br/>slice · sliceUpdate · sliceLink · roadmapPlaced ·<br/>agentState · handOff · belief"]
  commit --> facts
```

| Has `repo` | Follows another fact's repo | About no repo |
| ---------- | --------------------------- | ------------- |
| `runStarted`, `taskRun`, `slice`, `sliceUpdate`, `sliceLink`, `roadmapPlaced`, `agentState`, `handOff`, `belief` | `runEnded` (its run), `taskCount` and `smell` (their task run), `verdict` (its hand-off) | `role`, `message`, `ack` (agents work across repos), and the slot facts (a machine's load is the machine's) |

- **Writes take the repo from where they run**, through `withStore`. No one types it.
- **Reads show this repo's facts**: `runs`, `smells`, `slices`, `agents`, `handoffs`, `beliefs`
  and every report. A report takes `--repo <name>` for another repo, or `--repo all`, and says
  which it covers in its envelope's `repo` (null for all).
- **An agent's state is per repo.** An agent working in two repos has a state in each.

## 2. Beliefs are facts, and only facts

The agent's live picture of the repo was `AGENT_BELIEFS.md`: each row a statement with its
confidence and time ([the guide](../beliefs-guide.md)). As a file it had one
writer at a time and no history. As facts, every agent can keep its beliefs, the last one per key
holds, and the history of what was believed stays.

**Decided (2026-12-03): beliefs are sourced only from the store, never persisted as a file.** The
file's 7 rows were imported as belief facts with their own dates and confidences (author
`beliefs-file-import`), the file was removed, and `AGENT_BELIEFS.md` is git-ignored. The guide and
AGENT_CONDUCT §12 now point at `pnpm dalbo beliefs`.

```mermaid
erDiagram
  belief {
    text repo "the repo it's about"
    text key "dev-server, deps, blocker"
    text section "Current status; null: Other"
    text statement "null: dropped"
    enum confidence "verified verified-negative reported assumed stale; null: dropped"
    text at
  }
```

- **One belief per repo and key.** `dalbo belief set <key>` replaces it; `dalbo belief drop <key>`
  writes it with no statement, which takes it off the list. SQLite CHECKs that statement and
  confidence are both set or both null.
- **`dalbo beliefs` prints Markdown** in the old file's layout (a heading per section, a line per
  belief with `(confidence, time)`), so the file can be generated from the store.
- **The `beliefs` report** gives them by section, with each one's age, the counts by confidence,
  and the newest time. On the status report, beliefs **warn** when any is `stale`.

## 3. A lease can be renewed

A claim without `--pid` is held by a lease (60 minutes by default). A long job had to guess its
length up front. Now it renews:

```mermaid
sequenceDiagram
  participant A as clanker-c7
  participant DB as facts.sqlite
  A->>DB: claim deploy --for 30 (expires 10:30)
  Note over A: the job runs long
  A->>DB: renew deploy --for 30 (renewal: expires 10:55)
  Note over DB: the claim is live while its latest renewal's time hasn't passed
  A->>DB: release deploy
```

- **A `renewal` fact** names the claim and its new end. The claim is held until the **latest**
  renewal's end, which can also shorten it.
- **Only leases renew.** A claim tied only to a process (`--pid`, `dalbo all`'s own) ends with the
  process, so renewing it is refused (`NOT_LEASED`).
- **By resource, or by id.** `dalbo renew deploy` renews your claims on it; an id renews that claim,
  whoever holds it, and records who did.

## 4. The agents report

`dalbo report agents` gives, for each agent in this repo: its state and how long it's been in it,
its slice and branch, its roles, the runs it has going, the slots it holds, its open hand-offs, and
its unread messages, with a count of agents by state.

## The migration, squashed

```mermaid
flowchart LR
  old["facts.sqlite<br/>3 migrations: facts · coord · slots"] -->|"read each row"| copy["each fact rebuilt<br/>+ repo: devalbo-com<br/>ids recomputed (content hashes),<br/>references remapped"]
  copy --> new["facts.sqlite<br/>1 migration: …_facts"]
  old -->|"kept as"| bak["facts.sqlite.pre-squash"]
```

Adding `repo` changes every run fact's content, so its id, so the references to it. The one store
that existed (this machine's: 6 runs, 198 task runs, 526 counts, 661 smells) was copied into a new
store with ids recomputed and references remapped, and the old file was kept beside it. Any other
store from before this change should be deleted, not opened.

## Costs and limits

- **A repo renamed in package.json is a new repo** to dalbo: its old facts keep the old name.
  `--repo <old name>` still reads them.
- **Two repos with the same package name share a moniker.** Their facts mix in a shared store. A
  root `name` that's unique per repo avoids it.
- **Beliefs are only as fresh as agents keep them.** dalbo shows each one's age; it can't know
  whether a belief is still true.

## Questions for the reviewer

1. ~~**Should `dalbo beliefs` write AGENT_BELIEFS.md itself?**~~ **Decided: no.** Beliefs come
   only from the store; printing them is a view.
2. ~~**Should a belief go stale by itself**~~ **Decided: it ages, and can be refreshed** (superseded by
   [014](./014-beliefs-as-observations.md): evidence from history, not a clock). A belief
   not set or refreshed in a day is shown as aged (its confidence is left as it was), and the
   status report warns. `dalbo belief refresh <key>` writes it again as of now.
