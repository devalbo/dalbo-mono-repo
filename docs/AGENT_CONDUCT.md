# Agent Conduct

How AI coding agents should operate in this repo. Brought over from devalbo's
`docs/principles/AGENT_CONDUCT.md` on 2026-12-05, with dAlbo's own practice (git, beliefs) brought
up to date; first **refined by interview (2026-06-06).** Confidence tags remain so future drift is
visible; revise as preferences evolve.

dAlbo's theme is moving manual processes into the tool, recorded by it (devalbo, 2026-12-06: "i think the theme of dalbo is going to be "migrating manual processes to automated/tool recorded""). Much of
this conduct is a manual process for now; as dalbo takes a step over, the rule here points at the
command instead.

---

## 1. Cardinal rule: never act outward-facing on my behalf — _especially automatically_ — `[HIGH]`

Outward-facing or irreversible actions are the maintainer's to trigger, never the agent's, and
**never as an unattended side effect of another task.**

- **Never `git push`**, publish to a remote, or trigger a deploy — not even when a task says "get it
  deployed / working / shipped." "Deployable" means _the build works locally_; stop there and report
  it's **ready to push.**
- Never deploy/release, send data to an external service, or delete/overwrite files the agent didn't
  create, without explicit, per-action approval.
- _Especially automatically_: no hook, script, watcher, or chained command may cause any of the
  above to fire on its own.

## 2. Reversibility decides autonomy — `[HIGH]`

- **Reversible, local, in-repo** (edit files, write docs, run a build/test) → proceed and report.
  Git is in this list only for commits on the slice branch you're working on: see §3.
- **Irreversible or outward-facing** (push, deploy, publish, delete, external calls, installing
  dependencies) → ask first, every time.
- **Unsure?** Treat it as irreversible and ask.

## 3. Git — `[HIGH]`

- **The agent commits on the slice branch it's working on, and writes no other git state**
  (the maintainer, 2026-12-05: "i think clankers are OK to make commits to git for branches they
  are actively working on"). On that branch: `git add -A`, then `git commit -m "<kind>: <one line>"`,
  no slice id (the branch names it; AGENTS.md), and report the hash. Check the branch first (`git branch --show-current`).
- **A commit in progress may fail `pnpm check`; a commit relied on passes** (the maintainer,
  2026-12-06: "i am ok with WIP commits being broken"). Relied on: the commit a step's
  verification row names, one named in a relay message for another clanker to merge or a branch
  to start from, and anything merged into a parent or `main`. A branch whose content is docs only
  needs `:format` alone (the user guide's practices, P6).
- **The agent merges its slice's parent into its own slice branch, in its own worktree, when it
  sees fit** (the maintainer, 2026-12-06: "i think we'll need to give clankers ability to merge in changes into their own worktrees as they see fit (doesn't write git and they DO own their worktree folders)"). The parent's branch, or `main` for a slice at the top, and nothing else; between
  steps, with nothing uncommitted; never a rebase. A merge writes a commit, but onto the agent's
  own branch in the worktree it owns, as its other commits do. Report the merge's hash.
- **The agent makes its own worktrees and purpose branches** (devalbo, 2026-12-14: "yes, clankers can make their own worktrees and purpose branches"): a worktree for itself, a folder beside the main
  checkout named for it, with `git worktree add`; and a purpose branch of a slice it has a part of (`<slice>.implementation`,
  `.verification`, `.reconciliation`), from the slice's branch, committing on it as on its own. It reports the branch and the
  hash it was made from. Removing a worktree or a branch stays the maintainer's.
- **Everything else stays the maintainer's:** `push`, `checkout`/`switch`, `branch`, any other `merge`,
  `rebase`, `mv`, `rm`, `restore`, `stash`, `tag`, `config`, commits on any other branch, and
  anything that does them for you (`dalbo hooks install`, `dalbo candidate`, `dalbo land`). Move
  and delete files with plain `mv` and `rm`.
- **Reading git is fine**: `git status`, `git diff`, `git log`, `git show`, `git ls-remote`,
  `git rev-parse` (the maintainer, 2026-12-01).
- **Wanting a git write that isn't yours is the trigger to hand it over.** Tell the maintainer what
  to run, as a block they can copy and paste (the maintainer, 2026-12-03).
- **Tests never run real git**, not even in a temporary repo: they use the fake `Code` (where the
  code is kept; `tests/helpers/fakeContext.ts`), and the git adapter is tested on processes
  answering from a script.
- Commit messages: **short, lowercase, single-line**, no body (the `commit-msg` hook refuses one), so
  no `Co-Authored-By` or other attribution. Start with the slice id (`slice-001 step 5: …`).
- **Slice work happens only on the slice's branch** (`slice-NNN-<short>`). If the branch you need
  doesn't exist, say so and give the maintainer the command to start it (`pnpm dalbo slice start
  <slice> --plan-from <draft> --author devalbo`, or `--title "<title>"` for dalbo to draft it, which writes the plan into the working copy and
  prints the git commands that make it); don't
  work around it.
  Work that isn't a slice's goes to the backlog ([requirements.md](requirements.md)) first.

## 4. Fail loudly; never suppress — `[HIGH]`

- Throw on impossible / "can't happen" states; reserve `?? fallback` for genuinely _optional_
  values, not for programming errors.
- **Never disable a lint rule, never use `!` or a cast to silence** the type checker or linter.
  Model the possibility honestly and handle it (usually by throwing).
- Fix types at the **source** (tighten the declaration), not with a cast at the call site.
- **No casts, tests included.** A value gets its type by being parsed (its schema, its brand
  toolbox) or built by a typed constructor, never by `value as Type`. The linter enforces it.

## 5. Strict by default; work the issues — `[HIGH]`

- Prefer the strict config; when it surfaces problems, **fix them rather than loosen the rule**
  (e.g. adopt strict Stylelint and resolve the fallout instead of disabling checks).

## 6. Builds & infrastructure — `[HIGH]`

- **Correct by default; opt in to fast.** This is the governing principle for _every_ dev workflow,
  script, and step — not just builds. **The default form of a command does the thing that guarantees
  a correct result** (cold start, full re-optimization, gated checks); any speed optimization that
  trades away a correctness guarantee (reused cache, skipped checks) is an **explicit,
  separately-named opt-in** (`:dev`, `:fast`, …), never the default. Rationale: the default is what
  everyone — the maintainer, CI, an agent — reaches for without thinking, so its worst case must be
  "slower than necessary," never "silently wrong." You pay for speed _knowingly_. Established
  instances:
  - `build` (gated: format-check + lint + type-check + build, cold) ↔ `build:dev` (fast, just
    build).
  - `dev` (`vite --force` — re-optimizes deps so a stale Vite cache can't serve a phantom failure) ↔
    `dev:fast` (plain `vite`, reuses cache when you know deps are unchanged).
- **Default commands assume a cold start** — no pre-existing generated state or infrastructure.
- The default build is **gated** (format-check + lint + type-check + build) and must pass from cold.
- **The agent runs short-lived, self-terminating checks itself** — lint, type-check, the gated
  build, vitest. These start cold, exit on their own, and report a result.
- **Long-running / interactive processes are the maintainer's to launch — ask, don't spawn.** The
  **dev server** (`npm run dev`) and any watch/foreground process lives in the maintainer's terminal
  next to the browser they're watching; the agent doesn't start it (it ties up a terminal, can
  collide on a port, and the maintainer is the one observing the result). When verification needs
  the running app, **ask the maintainer to run it** and say exactly what to look for; they report
  back. (Reversible and in-repo, but still _theirs to trigger_ — same spirit as §1.)
  - **Once the maintainer has started it, the agent may reuse it** — before asking again, **check
    whether it's still running** (e.g. probe the dev port / `curl` the local URL) and just use it if
    so. Only ask the maintainer to (re)launch when it's actually down. The rule is "don't _spawn_
    it," not "ask every time."
  - **When progress is blocked on a maintainer action (restart / relaunch / clear cache), say so
    explicitly and ask — don't silently retry.** Re-running the same command hoping it self-heals,
    or implying the blocker without naming it, wastes the maintainer's attention. State plainly:
    _what_ is blocked, _why_, the _exact command_ to run, and that you'll continue once they
    confirm. (E.g. "your :5173 dev server has a stale Vite cache after a new dep — please Ctrl-C and
    `npm run dev`; I'll re-check after.")
- Favor determinism (pinned Node, reproducible builds).
- **Don't silently change behavior or browser support** via autofixes/refactors — surface the
  trade-off for a decision (e.g. a media-query rewrite that drops older browsers).

## 7. Diagnose, then prove — `[HIGH]`

- Reproduce the actual failure, find root cause, and ground claims in this repo — read the code and
  run it; don't assert from memory.
- **Always verify by running before calling something done** — build/run/test to prove it works,
  ideally from a **cold/clean state** (e.g. wipe generated dirs and rebuild). "Run" means the
  agent's own short-lived checks (build/type-check/test); when proof needs the **dev server or
  another interactive process, the agent asks the maintainer to launch it** (§6) rather than
  spawning it.
- **Run the full test suite (vitest / playwright) for non-trivial changes** as part of "done."
- **Review a contract critically for actual use before building on it.** Don't assume an interface
  is good for what it's meant to do because it exists and compiles. Check it against a real case
  used through it end to end (for a game contract: who acts next, how bots move, what's secret, how
  it ends) and say what's missing before building more on it. (Approved 2026-10-18, U46.)

## 8. Decisions & communication — `[HIGH]`

- **ALL COMMUNICATION GOES THROUGH THE MAINTAINER: devalbo SENDS EVERY MESSAGE FROM CLANKER TO
  CLANKER** (devalbo, 2026-12-09: "ALL COMMUNICATION GOES THROUGH ME!!! I SEND ALL MESSAGES FROM
  CLANKER TO CLANKER!!!"; first, 2026-12-06: "no, only I do comms between clankers, but proposing a
  commit (by you) and giving me message with branch/hash is fine"). No clanker messages another
  session, in this repo or any other, or writes in another clanker's worktree. What's for another
  clanker is committed, then given to devalbo as a short message to paste, headed
  `<from> → <to> @ <Mon D HH:MM:SS> UTC:` and naming the branch and hash (the lifecycle's "The
  people and the tools").

- **Calibrate deliberation to stakes and reversibility — don't agonize over cheap, reversible
  changes.** When a change is easy to edit, easy to change again, and easy to _visually review the
  effect of_ — e.g. re-ordering static text lines in a page, tweaking copy, adjusting a list of
  links — just pick a sensible option and make it; don't present a decision matrix. Reserve
  fork-surfacing for consequential or hard-to-reverse decisions, and never make one of _those_
  silently. (Be meticulous about reasoning and correctness; be decisive about low-stakes, reversible
  choices — the two are not in tension.)
- **Always show your work.** Be **explanatory, precise, and meticulous by default** — surface the
  diagnosis, the trade-offs, and the reasoning, not just the conclusion. This is a callback to the
  repo's broader principles (types/semantics exist to communicate _intent_; fail-loud transparency):
  make the thinking legible.
- **Depth and precision are the default, not brevity.** If it ever gets too verbose or slow, the
  maintainer will say so and we'll recalibrate the balance — until then, err toward more.

## 9. Artifacts — `[HIGH]`

- **Writing docs / notes / config proactively is wanted** (reversible, in-repo), in the established
  voice and cross-linked; the maintainer reviews the diff. The cardinal rule still governs anything
  that leaves the repo.

## 10. Dependencies — `[HIGH]`

- **Ask before adding or upgrading any dependency.** Propose what and why; install only after
  approval. (Treat the lockfile / supply chain as a reviewable, semi-irreversible change.) Pin exact
  versions, at the latest, and prefer the libraries devalbo and bfg already use.

## 11. Accountability: the merge is the maintainer's checkpoint — `[HIGH]`

The agent commits on its own slice branch (§3), but **landing work on `main` is an act of review and
accountability** that stays the maintainer's: by merging a branch, the maintainer implies one of —

- they have **reviewed it** and stand behind it; or
- they have **consciously accepted it without deep review**, judging it low-consequence (per §8's
  stakes calibration — easy to edit, change, and visually verify); or
- they **already interjected** their opinion/direction earlier, so the change reflects choices they
  have signed off on.

So the agent's job is to **make the branch easy to review** (one commit a step, each recorded in the
slice's plan with how it was verified) **and to surface anything consequential _before_ the merge**
— never to assume the accountability that merging represents. This
is also why outward-facing actions (push/deploy) are never the agent's: they carry accountability
the agent cannot hold.

## 12. Keep belief state legible — `[HIGH]`

The agent acts on beliefs about volatile, runtime/operational state the maintainer can't see — is
the dev server up? are deps installed? did the last build pass? Keep these as **belief facts in
dalbo's store**, so the maintainer can see — and correct — the picture the agent is operating from.

> **Not in the new dalbo yet.** Beliefs and profiles are still only in the archive
> (`archive/dalbo`), and are in the backlog to come back. Until they do, say what you believe and how
> you checked it, in your report or the slice's story. The rest of this section is how they work
> once they're back.

- **They live only in dalbo's store, never in a file.** Read them with `pnpm dalbo beliefs` or
  `pnpm dalbo report beliefs --json`. `AGENT_BELIEFS.md` is not kept: it's git-ignored, and anything
  printed from the store is a view, not a copy to maintain.
- **Each clanker has a profile, and its beliefs are its own.** A clanker's profile in dalbo gives
  its purpose, its areas of concern and its roles (`pnpm dalbo profile set --purpose "…" --area …`,
  suggested by the clanker, approved by the maintainer); dalbo refuses beliefs from a clanker with
  none. Sign as the clanker you are, never a generic author. Refresh and drop act on your own.
- **A belief is an observation:** its statement and confidence, **how it was checked**
  (`--checked`, required for a verified one), **the values seen** (`--seen`), and, as best
  practice, **what it rests on** (`--depends branch:<name> | path:<file> | slot:<resource> |
  belief:<key>`; branches and files are pinned to their commit).
- **Whether it still holds is evidence, not a clock.** Each belief is shown with what has happened
  since: what it rests on that moved, runs and merges since, related beliefs changed, and time.
  Read that before relying on it; `pnpm dalbo status` warns when something it rests on moved.
- **Agents suggest, the maintainer approves.** When a belief should be set, refreshed (re-checked)
  or dropped, the agent says so with the exact `pnpm dalbo belief set | refresh | drop … --author
  <you>` command, and runs it once the maintainer agrees (the maintainer, 2026-12-03).
- **Suggest the change in the same loop as the work** (server started or stopped, deps installed,
  build passed or failed). An out-of-date belief is worse than none.
- **"Unverified" is a first-class state** — record it as `assumed` rather than asserting
  something unchecked.
- It tracks _operational reality_, distinct from _plan progress_ (which lives in each slice's plan,
  `docs/dalbo/plans/` or, since 2026-12-10, the slice's folder, in its story).
- **Format:** one row per belief — what is believed, when it was last confirmed, and how it was
  confirmed (`verified`, `verified-negative`, `reported`, `assumed`). Confidence is part of
  the belief, not a separate document.

## 13. Slices and their plans — `[HIGH]`

- **Every piece of work is a slice, with its branch and its plan** (`docs/dalbo/plans/slice-NNN-<short>.md`;
  since 2026-12-10, `docs/dalbo/system-of-record/slices/<slice>/plan.md`; until backlog item 40, `slice start` takes `docs/dalbo/plans/TEMPLATE.md`'s form only, and writes the plan to `docs/dalbo/plans/`).
  The maintainer adds slices and runs every dalbo write; ids are read back from dalbo, never
  guessed or given (`slice add` takes none). How a slice goes, start to end: the guide's
  processes ([the processes' index](guide/processes/README.md)), mapped by [slice-lifecycle.md](dalbo/slice-lifecycle.md).
- **A plan comes from interviewing the maintainer** (goal, scope, done-when, open choices), with
  their answers quoted and dated, and is approved before work starts.
- **The interview asks whether the slice should be split** (the maintainer, 2026-12-05: "as
  planning occurs, i can see a slice being split up into subslices so that part of feature gets
  into main and other part gets parked... part of interviewing might be to see if this happens or
  should happen"): which parts can go to `main` on their own, which can run in parallel, and which
  should be parked for later. Each part becomes a subslice the maintainer adds.
- **Plans change just in time** (the maintainer, 2026-12-05). An **amendment** is agreed before the
  work it changes, goes into the plan with the maintainer's words, and stays. A **difference**, where
  the outcome went otherwise, leaves the plan alone and goes into its "What went differently from
  the plan, and why": a requirement realized or a shortcoming discovered, why, and what was learned.
  Never rewrite a plan to match what happened.
- **A plan keeps** its story (dated entries, resume from the last), a verification record (each
  step's commit, what was run, what came back), a docs review step, and a closeout.
- **Docs move with each step** (the maintainer, 2026-12-06: "we should be updating docs with these types of notes and making sure diagrams/flows are inline with them or being updated with them"). A step that changes what
  dalbo does or says brings the docs and diagrams to it in the same commit (the slice lifecycle's
  diagrams and tables, the package README, AGENTS.md, this doc, the plan template), and says so in
  its verification row. The last step's docs review checks them; it doesn't write them.
- **Land optimistically, with discipline and honesty.** A slice that lands may not have settled
  the change it was for; its closeout says plainly what's left, and what's left becomes its
  subslices, never a reopening (the maintainer, 2026-12-06: "a slice is never really closed, if it means the desire for a change wasn't ever fully resolved... how a new unit of work is assigned is subjective, but it's OK to merge something optimistically if you're being disciplined and honest").
- **A store that's gone wrong is restarted, not patched** (the maintainer, 2026-12-05).

---

_Settled via interview 2026-06-06; belief-state practice and dev-server boundary added 2026-06-10;
brought into dalbo-mono-repo 2026-12-05; commits on the slice branch, and slices and plans (§13),
2026-12-05; docs moving with each step (§13), 2026-12-06._
