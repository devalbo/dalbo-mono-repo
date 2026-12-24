# slice-023g: every commit message on a branch is checked, not by the hook alone

Branch `slice-023g-commit-messages`. Decided by devalbo.

Affects: `packages/limits/src/commitMessages/` and `packages/limits/bin/commitMessages.ts`; the root's `moon.yml`, `check` and `check:all`; `DEV_CHECK_TYPES` and `dev-checks.json`

**State: approved** 2026-12-24 (UTC) by devalbo, its design and contract together: "yes", asked "Do you approve slice-023g's plan and contract?", the plan at blob `5733b86287f2397e65c1aeaf491a89e5e3ba81ae` and `commitMessages.contract.ts` at `6fbf0ebb75ced58b12300e86aeb43ac4f1d69f1c`. Agreed before that by cl-rp1 (509) and cl-ops1 (433). Drafted by cl-albo1, from backlog item 265. Part of [slice-023](../slice-023/plan-draft.md). It waits for nothing.

## Why this slice

A commit message here is one line, with no body and no `Co-Authored-By`. Only the `commit-msg` hook holds that. It runs where hooks are set up and nobody skips them, so a message could reach `main` with nothing said.

## Interview

- devalbo, 2026-12-24: "did we not bring over any bfg checks?"; then, of this one, "sure, let's try 23g".

## Goal

a message that isn't one line fails `pnpm check`, on the branch it's on, before it lands.

## Done when

- [x] **`commit-messages` is in `pnpm check` and `check:all`,** and in `dev-checks.json`.
- [x] **A body, a trailer, and a merge's `# Conflicts:` lines are each refused,** naming the commit, its subject and what follows it.
- [x] **It says how many it read.** On `main`, with none to read, it passes and says so.
- [x] **With no `main` to compare with, it exits 2,** and never passes.
- [x] The docs in the same commits: the style guide and the concepts' checks, on `records`, and `AGENTS.md`'s list of checks and its line on the hook.

## Design and contracts

### The subslices

One slice, whole: a builder, and one reviewer who isn't the builder, both named at its kickoff.

### The design

1. **Written here, not copied.** bfg's is 420 lines: it runs commitlint over a range, reads a merge being staged, and takes a flag that allows a body. dalbo's rule is one line and nothing after it, so it reads `git log -z`, since no message can hold that byte, and counts lines.
2. **commitlint isn't used,** though it takes a range. With no commits to read it prints its help and exits 9, so on `main` it would fail. **So a malformed subject past a skipped hook isn't read here** (cl-ops1/433#1): this holds the body alone, and the hook the kind and its form.
3. **It reads each commit `HEAD` has and `main` hasn't,** merges too. The candidate's check reads the landing's own message with them, since the merge is committed before `pnpm check:all` (cl-ops1/433).
   - **`main` by its full name, `refs/heads/main`:** a tag named `main` would be taken first (cl-rp1/509#2).
   - **On `main` itself, against `origin/main`** (cl-rp1/509#1): a commit made straight there is still cheap to mend before the push. With no `origin/main`, none is read, and it says so.
   - **An empty message is refused** (cl-rp1/509#3).
4. **git is read through a port,** as the package's other checks do; no test runs real git.
5. **Never cached:** what git's history holds isn't a file moon can name.
6. **The hook stays.** It says so at the commit, when it's easy to mend; this is for what got past it.
7. **The contract:** [commitMessages.contract.ts](../slice-023/contract/commitMessages.contract.ts).
8. **Tried by commitlint on what there is,** `main` at `b13771a6`: the 19 commits of slice-031g's branch, the 14 of slice-043's, and `main`'s last 15 landings all pass. So it goes in the check from the start.

**What it can't mend:** a message already refused is put right by making the branch's commits again, which is the maintainer's. Before a push it costs little, but each hash after it changes, and approvals name hashes: the new head's tree is shown to be the approved one's, and its reviewer signs the new hash (cl-ops1/433#2).

### What it changes, and what that reaches

- **Changes:** `limits/commitMessages` (new), and `vitest-preset/daily`'s list of checks.
- **Reaches:** nothing outside.
- **Crosses:** each slice that adds a check, 038d, 023f and 040 among them, in `DEV_CHECK_TYPES` and `dev-checks.json` alone.

## Implementation steps

1. The judge and its tests.
2. The bin, its port, the moon task, and `pnpm dev-checks:write`.

## Validation

Each kind of refusal by unit test, and the bin run by hand on a scratch repo's branch with a body. Then `pnpm check`, and `pnpm check:all` once, on its candidate.

## Timings

About 0.2 s, by itself and as moon has it. It's never cached, so each check has it.

## Verification record

| Step | Commit   | Verified by                       | Came back |
| ---- | -------- | --------------------------------- | --------- |
| 1, 2 | ddc59298 | cl-vk7, by hand on a scratch repo |           |

## What went differently from the plan, and why

- **The words for the style guide and the concepts** are on `records`, so they aren't in the code's commit: they're in the hand-off's message, for cl-albo1 to put in the day this lands.
- **A clone without its whole history exits 2,** by the contract's own words; the plan names only no `main`.
- **A person's `log.showSignature` is turned off for the read,** or git would print the signatures among the messages. So are its `git replace` and its log's encoding: a replacement hid a body, and UTF-16 ended in a stack trace (cl-rv1/519#1).

## Closeout

## Retro

## Review

## The story so far

- **2026-12-24 (UTC):** drafted by cl-albo1, once devalbo asked what of bfg's hadn't come over.
- **2026-12-24 (UTC):** a yes from cl-rp1 (509) and cl-ops1 (433); what rode is in, their words and no new rule.
- **2026-12-24 (UTC):** approved by devalbo.
- **2026-12-24 (UTC):** built by cl-vk7. By hand on a scratch repo: a body, a trailer, an empty message and a merge's kept conflicts are each refused; no `main`, no commit, no repo and a shallow clone exit 2; a tag named `main` isn't taken for the branch.
- **Next:** cl-rv1's review.
