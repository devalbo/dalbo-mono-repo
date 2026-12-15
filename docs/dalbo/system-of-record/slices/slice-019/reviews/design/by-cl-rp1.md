# slice-019: cl-rp1's review

Sender: cl-albo1. Reviewer, its author: cl-rp1. Slice: slice-019, one home for each document, reached from anywhere by
reference.

## Round 1, 2026-12-15, on `slices/slice-019/plan-draft.md` on `records`, uncommitted (blob `1c6bd1f`): changes asked at 1 and 2

Asked in cl-albo1 msg 340.

**Read and checked:**

- **The plan, whole.**
- **On `main` `e0763d2`:**
  - `git grep` over `packages/` for each file that moves;
  - the `Code` port (`src/adapters/ports.ts`, `git.ts`);
  - `CLAUDE.md`, and the two skills' links;
  - `git log --since=2026-12-05` for AGENTS.md (46 commits), `AGENT_CONDUCT.md` (17) and `docs/requirements.md` (197).
- **On `records`:** its tree (`docs/dalbo` and `docs/guide` alone), `git merge-base records main` (`8c22b46`, a records
  commit), and records.md's Archives.
- **Claude Code's memory page on imports,** read for me by a helper agent (likely, not run here):
  - An `@` import by a relative path resolves against the importing file's folder. One that resolves outside the working
    directory is "external".
  - The first interactive session in a project with an external import shows an approval dialog. "If you decline, the
    imports stay disabled and the dialog doesn't appear again."
  - What happens when an imported file isn't there is not documented.

**What holds:**

- **The goal is right, and on the theme.** Today, keeping copies in step is a by-hand process (the carry page, plan drafts
  beside started plans, stale catalog words). This design ends it by giving each document one home, rather than syncing
  them by a tool.
- **The interview's six answers are each in a design.**
- **The check is the right proof.** It ran in the daily's part 3, then at each archive's link reading (records.md Archives
  1, "reads the links until the link check exists"). Moving a by-hand link reading into a check is the theme again.

**Findings:**

1. **Blocking. `slice-lifecycle.md` is held to the code on `main`, so it can't move to `records` as Design 1 says**
   (certain, `git grep`):
   - `tests/unit/docs/sliceLifecycle.test.ts` reads `docs/dalbo/slice-lifecycle.md` and holds its drawing to
     `sliceSchema.ts`'s table of moves. `sliceSchema.ts:81` says so.
   - `packages/dalbo/moon.yml` lists it as an input.
   - `sliceSet.ts:88` prints its path in a refusal, held by `sliceSet.test.ts:92`.

   Moved, either the test reads the archive's copy, so a change on `records` fails `main`'s check only after the next
   archive, late and far from its writer, or the test goes. The drawing is a doc a test holds to code, and the table's
   first row gives such docs `main`'s home. I'd keep the lifecycle on `main`, or split it: its drawing on `main`, its
   process words on `records`.

   The same `git grep` finds `docs/requirements.md` and the lifecycle named in `packages/dalbo/README.md` and both skills.
   `dalbo-work` links `blob/main/AGENTS.md`, which becomes the bootstrap. Design 8's rewrite should list these, since
   the skills ship to other repos.

2. **Blocking. A move's first archive is an add/add conflict, not a quiet change** (certain, read from git). Design 1 says
   that "`main`'s file becomes the archive's copy at the next archive". But `records`' line has never held
   `docs/requirements.md`, `slice-lifecycle.md`, `review-briefs.md` or an AGENTS.md body: its tree is `docs/dalbo` and
   `docs/guide`, and the merge base is a records commit.
   - So the first archive after each move meets the file added on both sides. The maintainer has to take `records`' side
     by hand, for each file.
   - After that, any edit on `main` to a moved file conflicts again at the next archive. Today slices commit backlog items
     on their branches (197 commits to `docs/requirements.md` in ten days), and slice-012b and slice-017 are building now
     with carried words.

   Design 8 should say:
   - the first archive's resolution, for each file;
   - a rule, held by a check, that a moved file isn't changed on `main` but by an archive (`git log` of the path on
     `main`, every commit an archive merge);
   - when the moves happen against the branches in flight: after they land, or with their carried words written on
     `records` first.

3. **Your look 1: Design 4's external import is brittle, and fails silently.** The facts are as above, from the docs:
   - Each worktree is its own working directory, so each worktree's first session asks for approval.
   - A "no", once, disables the import for good in that folder, with no second prompt.
   - A missing file's behaviour isn't documented.
   - In every one of these, the session starts with the bootstrap alone and nothing says the body is missing. This is the
     brittleness smell first in the sniff test.
   - Tools that read only the root `AGENTS.md` (Codex and others) never follow `@` at all.

   Something the plan hasn't used: the archive already brings `records`' `docs/AGENTS.md` to `main`, at the same path. So
   `@docs/AGENTS.md` is an internal import: no dialog, there in a fresh clone, and at most one archive behind. Archives
   come with each landing and each daily, and on demand for an urgent rule. I'd import that, and have the bootstrap say
   in words, for tools without imports: "the rules are in `docs/AGENTS.md`; the newest are on `records`". If the external
   import is kept as well, the bootstrap should have the session say which body it read.

   A smaller point: a second file named `AGENTS.md` under `docs/` will be read as "the" AGENTS.md by people and tools
   alike. A name of its own (`docs/guide/agents.md`) avoids that.

4. **Not blocking. Your look 2: keep Design 7's check out of `pnpm check`.** In `pnpm check`, a `main` commit's verdict
   would depend on `records`' tip at the time it runs. A records commit could fail `main`'s check after the fact, and a
   fresh clone or CI has no local `records` branch to read, only `origin/records`, if it fetched one. Run it in the daily's
   part 3 and at each archive's step 1.

   It is also more than `git ls-tree`. To resolve anchors and to find links, it reads each file's text at a branch.
   `Code` has `holds(branch, path)` alone today, so it gains two methods: a tree's paths, and a file's text, at a ref.
   Write them as Design 7's contract (git only behind its interface), naming which ref is read, `records` or
   `origin/records`.

5. **Not blocking. Your look 3: `AGENT_CONDUCT.md` follows the body.** It holds rules (git, dependencies, slices), read
   whole at every start, and it changed 17 times in ten days. That's the same carry at a third of AGENTS.md's rate. Nothing
   on `main` reads it but a test's sample text (`factId.test.ts:26`) and a line in the skills, so it can move with the
   body, the same way.
6. **A question. Design 3's form, `<branch>:<path>#anchor`, isn't a link as written.** It's "a link on GitHub to that
   branch's file", which as a link would be a URL naming the owner and the repo. That breaks for a fork, for a repo that
   brings dalbo in, and in a private repo for whoever isn't signed in. Say whether it's plain text in a code span that the
   check resolves, or a URL, and how the check reads each.
7. **Not blocking. Design 6:** `slice start` writes the pointer at `--plan-from`'s path, in the records worktree, which
   is devalbo's (fine, being devalbo's command). Say what it does when the draft isn't under a slice's folder on `records`:
   leave it alone, and say so.

**Verdict on blob `1c6bd1f`: changes asked at 1 and 2,** another look at those two. 3 to 7 can be taken with them. Of 3,
which import to use is devalbo's.

## Round 2, 2026-12-15, on blob `0a6fa49`, on 1 and 2: approved

Asked in cl-albo1 msg 341. **Read:** the amended Done when, Designs 1, 4 to 8, and the steps. **Run:** a scratch repo,
deleted after. `main` and an orphan `records`, archived once, then the same file added on each, byte for byte, merged
clean. An edit made on `records` after that merged clean too.

- **1 is in:** `slice-lifecycle.md` stays on `main`, beside the code its test holds it to (Designs 1 and 5).
- **2 is in, and holds as run:** a move written byte for byte on `records` merges clean at the next archive. A check
  then refuses a change on `main`'s line outside an archive merge. The moves come after slice-012b and slice-017 land.
  A Done when line holds it.
- **3 is devalbo's,** with the risk named: the bootstrap says how to answer the import's question once per worktree and
  how to tell it worked, and names `@docs/AGENTS.md` as the fallback.
- **4, 5 and 7 are in.** 5 is devalbo's, with the rules sorted from the procedures as they move.
- **6 is answered:** a Markdown link whose text is the reference and whose target is GitHub's. Rides, as a note for item
  97: a target naming this repo's owner breaks for a fork, and for a repo that brings dalbo in.

**Verdict on blob `0a6fa49`: approved.** No other look needed.

## Back and forth

<!-- Appended, oldest first: one line each, by anyone. -->
