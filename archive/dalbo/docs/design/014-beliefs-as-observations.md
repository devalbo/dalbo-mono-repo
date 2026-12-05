# 014: Beliefs as observations: what was seen, what it rests on, and what's happened since

**Status:** Built · **Date:** 2026-12-03 · **Code:** `src/facts/coordSchema.ts` (`belief`),
`src/commands/beliefs.ts`, `src/commands/beliefEvidence.ts`, `src/reports/team.ts`, `src/adapters/git.ts`
(`lastCommitOf`) ·
**Replaces:** 010's one-day ageing · **Builds on:** 010

## The interview's answers

The reviewer, 2026-12-03:

| Question | Answer |
| -------- | ------ |
| Who writes beliefs? | **Agents suggest changes; the reviewer reviews them.** An agent proposes `belief set / refresh / drop` with the command, and runs it once approved. |
| What do beliefs cover in this repo? | Branch and tree state; running things (servers, ports, relays, long runs); blockers and focus; the environment (deps, Node, the store, approvals). |
| When is a belief aged? | "We need to record when a belief is stated along with a summary of its observation... holding it as aged or not is more of a function of current state and history than a static classification." |
| What should the observation hold? | How it was checked, what it depends on, the values seen, and who observed it. |
| What counts against a belief? | Its dependency moved; activity since; a related belief changed; and time, as one factor. |
| Should dalbo re-check beliefs? | **No: show the evidence only.** People and agents judge. |
| The seven beliefs imported from the old file? | None is preserved. |

## A belief records its observation

```mermaid
erDiagram
  belief {
    text repo
    text key "dev-server"
    text section "Running"
    text statement "the dev server is up on :4321"
    enum confidence "verified verified-negative reported assumed stale"
    text checked "how: curl -sI localhost:4321 → 200"
    text seen "the values: pid 51749, astro 6.2"
    text depends "what it rests on: slot:port:4321 branch:astro-rebuild"
    text at "when it was stated"
    text author "who observed it"
  }
```

- **`checked`**: how it was observed, in words or as the command run.
- **`seen`**: the values seen, so a later look can compare them (a head, a pid, a version).
- **`depends`**: what would change it, as references dalbo can follow (below).
- **`at`** and **`author`** are kept as now: when it was stated, and who observed it.
- **A verified belief must say how** (`--checked`): "verified" with no observation is refused
  (`BELIEF_INVALID`). Reported and assumed ones may leave it out.

```text
$ pnpm dalbo belief set dev-server --section Running --statement "up on :4321" \
    --confidence verified --checked "curl -sI localhost:4321 → 200" --seen "pid 51749" \
    --depends slot:port:4321 --depends branch:astro-rebuild --author clanker-1
```

`belief refresh <key>` is a new observation of the same statement: it takes `--checked`, `--seen`
and `--confidence` again, and keeps `depends` unless it's given.

## What a belief can depend on

Only what dalbo already sees, in its store or by reading git (never writing it):

| Reference | Moves when |
| --------- | ---------- |
| `branch:<name>` | The branch's head is another commit than the one it had when the belief was stated: seen in runs and hand-offs at a new commit on it, and by reading the branch's head. |
| `slot:<resource>` | A claim on it was made, released or lapsed: a server holding `port:4321` stopped, say. |
| `belief:<key>` | That belief was set again or dropped. |
| `path:<file>` | The file's last commit changed (`pnpm-lock.yaml`, say): read from git, at the branch's head. |

## What's happened since: evidence, not a verdict

Each belief, when it's shown, comes with what has happened since it was stated. dalbo doesn't decide
whether it still holds.

```text
## Running
- up on :4321 (verified, 2026-12-03T18:00Z, by clanker-1) `dev-server`
    checked: curl -sI localhost:4321 → 200; seen: pid 51749
    since: 2h 10m · slot:port:4321 released 18:40 · 3 runs (last passed) · branch:astro-rebuild moved 2a7c99f → 9f1c2e0
```

- **Its dependencies moved:** listed first, because they're the strongest sign.
- **Activity since:** runs (how many, the last outcome), merges, hand-offs and agent-state changes
  in the repo.
- **Related beliefs changed:** the ones it depends on, and others in its section set or dropped
  since.
- **Time:** how long since it was stated, as one line among the others.
- **The status report** counts the beliefs with a moved dependency (a warning) and those with only
  activity or time against them (shown, not a warning). `aged` and the one-day rule from 010 go.
- **The beliefs report** gives each one's evidence as data (`since: {ms, runs, lastRun, moved[],
  related[], merges, handOffs}`), so a page or an agent can weigh it.

## The migration

Three nullable text columns on `belief` (`checked`, `seen`, `depends`), one CHECK that a verified
belief has `checked`. The store is empty of beliefs once the seven are dropped, so the copy across
is runs and facts only, as in 010 and 011.

## The review's answers, and what was built

| Question | Answer | Built |
| -------- | ------ | ----- |
| Must every belief name what it depends on? | Best practice, not required. | `depends` is optional; a belief naming nothing is shown "rests on: nothing named", as a nudge. A verified belief must still say how it was checked. |
| May dalbo read git for evidence? | "dalbo should only be providing evidence as a tool." | It reads a branch's head and a file's last commit (`git log -1 -- <file>`, a new read-only port method) and reports what moved; it never judges or re-checks. |
| Should the `stale` confidence go? | Yes. | Confidences are `verified verified-negative reported assumed`. |
| Rewrite the guide's "agents set beliefs freely"? | Yes. | `AGENT_BELIEFS_GUIDE.md` and AGENT_CONDUCT §12 now say agents suggest, the maintainer approves. |

- **Pins are 12 characters** of the commit (`branch:astro-rebuild@2a7c99f2c1e4`), and a pin
  matches a commit read later if either starts with the other.
- **A dropped belief keeps its section**, so its neighbours' evidence shows it went.
- **The store was copied across** to the new migration (`facts.sqlite.pre-014` kept). The seven
  beliefs imported from the old file were all dropped first; four were `verified` with no record of
  how, so their history now says `checked: imported from AGENT_BELIEFS.md; how it was checked
  wasn't recorded`.

## Per clanker (2026-12-03, after it was built)

The reviewer: "beliefs should be per clanker", and "no generic claude belief". So:

- **The current belief is the latest per repo, clanker and key**: a belief is the clanker's that
  signed it, and two clankers can each hold the same key.
- **`belief refresh` and `belief drop` act on your own** (the `--author` you sign as).
- **`belief:<key>` in `--depends` is your own; `belief:<clanker>/<key>` another's.** Related
  beliefs in the evidence are your own, in the same section.
- **`dalbo beliefs` and the beliefs report group by clanker**, then section; `--agent <clanker>`
  shows one. The report's data is `clankers: [{clanker, sections}]`.
- No new fields: the facts already carried their author.

## Clanker profiles (2026-12-03)

The reviewer: "each clanker should have a profile it keeps stored with dalbo, including areas of
concern, role - beliefs would be associated with that". The interview's answers:

| Question | Answer |
| -------- | ------ |
| What else does a profile hold? | A purpose line. (bfg's souls also have principles and working habits; not taken.) |
| How do beliefs relate to it? | **Required**: no profile, no beliefs. |
| Who writes it? | The clanker suggests; the maintainer approves. |
| This session's clanker? | `clanker-d1`. |

```mermaid
erDiagram
  profile ||--o{ belief : "signs (author = agent)"
  profile ||--o{ role : "holds (agent)"
  profile {
    text repo
    text agent "clanker-d1"
    text purpose "what it's for"
    text areas "space-separated packages or paths; null: none named"
  }
```

- **A `profile` fact per clanker and repo**, the latest standing; set again to change it. Its
  **roles** are the existing `role` facts (granted and revoked), shown with it rather than copied.
- **`dalbo profile set --purpose … --area …`** writes yours (as `--author`); **`dalbo profiles`**
  lists them.
- **`belief set` and `belief refresh` refuse a clanker with no profile** (`PROFILE_REQUIRED`).
  Dropping needs none, so a clanker can always take a belief back.
- **Beliefs show under their clanker's name and profile line** in `dalbo beliefs` and the beliefs
  report, whose `clankers[]` entries carry `profile: {purpose, areas, roles} | null`.
- **The store was copied across** for the new table (`facts.sqlite.pre-profiles` kept).

## Questions for the reviewer

1. ~~**Should `dalbo beliefs` sort by evidence?**~~ **Decided: it doesn't matter.** They stay by
   clanker, then section, then key.
2. ~~**Should a belief be checked against its clanker's areas?**~~ **Decided: no; dalbo can't tell.**
   Whether a belief falls within a clanker's concern is a judgment, and dalbo only gives evidence.
