# Agent Beliefs — format & practice

Explains the agent's live beliefs, which are **facts in dalbo's store, and nowhere else**. This
guide is the stable metadata; the store holds the current values, and the history of every belief.

**Where they live:** only in the store. There is no beliefs file to keep: `AGENT_BELIEFS.md` is
git-ignored, and printing the beliefs is a view of the store, not a copy to maintain.

```sh
pnpm dalbo beliefs                         # every belief held, by section, with what has happened since
pnpm dalbo report beliefs --json           # the same, as data, for tools
pnpm dalbo belief set dev-server --section Running --statement "up on :4321" --confidence verified \
  --checked "curl -sI localhost:4321 → 200" --seen "pid 51749" \
  --depends slot:port:4321 --depends branch:astro-rebuild --author <you>
pnpm dalbo belief refresh dev-server --checked "curl -sI localhost:4321 → 200" --author <you>
pnpm dalbo belief drop dev-server --author <you>
```

**Who writes them: agents suggest, the maintainer approves** (the maintainer, 2026-12-03). When an
agent thinks a belief should be set, refreshed or dropped, it says so, with the exact command, and
runs it once the maintainer agrees (or the maintainer runs it). The beliefs are the agent's picture
made visible; the maintainer decides what goes on record. Design:
[dalbo's design 014](./design/014-beliefs-as-observations.md).

## Each clanker's own, under its profile

**Every clanker has a profile in dalbo** (the maintainer, 2026-12-03): what it's for, the areas it's
concerned with (packages or paths), and its roles (`dalbo role grant`). **A clanker holds beliefs
only once it has one**: dalbo refuses a belief from a clanker with none (`PROFILE_REQUIRED`). The
clanker suggests its own profile and the maintainer approves, as with beliefs:

```sh
pnpm dalbo profile set --purpose "builds dalbo and the site's checks" --area packages/dalbo \
  --area docs/ --author clanker-d1
pnpm dalbo profiles                        # each clanker's purpose, areas and roles
```

`pnpm dalbo beliefs` shows each clanker's beliefs under its name and profile.

**Beliefs are per clanker** (the maintainer, 2026-12-03). A belief is the clanker's that signed it
(`--author`): two clankers can each hold `focus`, and `refresh` and `drop` act only on your own.
`pnpm dalbo beliefs` shows each clanker's under its name (`--agent <clanker>` for one), and
`--depends belief:<key>` means your own belief, `belief:<clanker>/<key>` another's. There's no
generic author: sign as the clanker you are.

## What a belief holds

Each belief is an **observation**, not just a claim:

- a **key** (setting the key again replaces it), an optional **section** heading, and a
  **statement**;
- a **confidence**: how sure, below;
- **checked**: how it was observed, in words or as the command run. **A verified belief must say**;
- **seen**: the values seen, so a later look can compare them (a head, a pid, a version);
- **depends**: what it rests on, best practice for every belief: `branch:<name>` and
  `path:<file>` (dalbo pins them to their commit when the belief is stated), `slot:<resource>` (a
  server's `port:4321`, say), and `belief:<key>`;
- the **time** it was stated, and **who** observed it, both stamped by dalbo.

## Whether it still holds: evidence, not a clock

A belief doesn't expire. Each one is shown with **what has happened since it was stated**, and the
reader weighs it:

- **what it rests on that moved**, first: the branch moved from one commit to another, the file
  changed, the slot was released, the belief it rests on was dropped;
- **activity in the repo since**: runs (and how the latest ended), merges, hand-offs, agents'
  state changes;
- **related beliefs** in its section set or dropped since;
- **time**, as one factor among these.

`pnpm dalbo status` warns when any belief rests on something that moved. dalbo only reports the
evidence; it never re-runs anyone's check or decides for them.

## Why it exists

The agent acts on beliefs about volatile, runtime/operational state the maintainer otherwise
can't see — is the dev server up? are deps actually installed? did the last build pass? Left in
the agent's head, those beliefs are invisible and can go stale unnoticed. The store makes
them **legible and correctable**: the maintainer can see the picture the agent is operating
from, how each part was observed, and what has changed since. See the practice in
[AGENT_CONDUCT.md](../../../docs/AGENT_CONDUCT.md) §12.

## What they cover

Operational reality, in four areas: **branch and tree state**; **running things** (servers and
ports, relays, long runs); **blockers and focus**; and the **environment** (deps, Node, the store,
anything awaiting approval).

This is **not plan progress**. Plan progress lives in each feature's _"Status / resume here"_
notes (e.g. devalbo's `docs/lab/OUR-POSITIONS-LAB-PLAN.md`). The beliefs are the
live ground truth underneath that work.

## How to read an entry

```text
## Running
- up on :4321 *(verified, 2026-12-03T18:00:00.000Z, by clanker-1)* `dev-server`
    checked: curl -sI localhost:4321 → 200; seen: pid 51749
    rests on: slot:port:4321, branch:astro-rebuild@2a7c99f2c1e4
    since: moved: branch:astro-rebuild moved 2a7c99f → 9f1c2e0 · 3 runs (last passed) · 2h 10m
```

- **Confidence** — one of:
  - **verified** — the observer confirmed it _itself_; `checked` says how.
  - **verified-negative** — the observer confirmed the _absence_ of something (e.g. "build was
    not run"); `checked` says how.
  - **reported** — someone else said so (the maintainer, another agent).
  - **assumed** — inferred or default, not actually checked.
- Whether it may have changed isn't a confidence: it's the **since** line.

## Update discipline

- **Read them at the start of work** (`pnpm dalbo beliefs`), and look at each one's _since_ line
  before relying on it.
- **Suggest a change in the same loop as the work** — the moment a server starts or stops, deps
  are installed, a build passes or fails — with the command to record it.
- **Say how, and what it rests on.** A belief with no `checked` and nothing in `depends` can't be
  weighed later.
- **Refresh a belief you've re-checked** (`belief refresh`): it's observed again now, its branches
  and files pinned where they are now.
- **Drop beliefs that stop being relevant** (`belief drop <key>`). Keep the list short — it is
  read often and should stay cheap.
