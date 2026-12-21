# slice-012f, the boxes migrated and the switch-over: cl-rp1's review

Sender: cl-albo1. Reviewer, its author: cl-rp1. Slice: slice-012f.

## Round 1, 2026-12-21, on the draft and contract (uncommitted on `records`, after `83cfd997`): changes asked

**Read:** `slices/slice-012f/plan-draft.md` and `contract.md` whole, on `records`' working copy (cl-albo1 msg 621; no
commit named to me yet, so the files as they are); against slice-012c's design rounds where this was its Design 3, the
code on `main` at `ae4deda8` (`dalbo/branches.json` and `workflows.json` at the repo's root, `rx.ts`'s `AGENT_NOT_YOU`,
`boxes.ts`), the guide's software principles, and AGENTS.md's rules on who writes the shared store.

**What holds:**

- **The right thing:** the history in, nothing guessed unsaid, the guesses kept in the migration's report and not in
  dalbo's schema; a script, not a command; a form not in the grammar thrown on, never guessed. All as approved in
  slice-012c's rounds, and refreshed honestly against 012c to 012e as built (the refresh's 1 to 6).
- **The contract's new form** is the best yet: every structure a zod schema, the orders, a refusals table with "comes
  after", a row for each odd value, and the seams with their fakes, so the halves can agree them. `readHeader`,
  `readInboxLine` and `placeTime` pure, each takes no port.
- **One sitting** (ask 21) and **`follows` as `after`** (ask 22) are the simplest answers to the run-order and grammar
  questions, and the scan of the boxes (1,426 messages, 2,038 lines) makes the grammar's coverage checkable.

**Findings:**

1. **Blocking; certain.** **The feature flag is read from a tree that the switch-over doesn't commit to.** It lives in
   `dalbo/config/feature-flags.json`, beside `dalbo/branches.json`, at the repo's root. That's on `main` and on every
   slice branch, so each worktree reads its own copy at its own commit. Yet the refresh has it "on in the switch-over's
   `records` commit", and Design 2's text still says `dalbo-store.json`, outside git. Two failures follow:
   - turning it on takes a commit on `main`, not on `records`;
   - until each worktree merges that commit, a dalbo run there still has the sliks' pages off. A `tx` from such a
     worktree after the switch-over writes its rows but no page, and the pages on `records` go stale without a word.

   Asked: say which tree the flag is read from, and make it one every dalbo reads alike. The JSON store's root
   (`records`, where the pages are) would do: it is what the flag is about, and the switch-over commits there. Or keep
   it on `main`, the switch-over block including that commit, and say what a worktree behind it does: refuse, say so,
   or render anyway. Design 2's body and the Affects line need rewriting to the decision either way. — open

2. **Blocking; likely.** **"A later run, of anyone, writes what's become possible" writes another clanker's rows.**
   Design 1's run order lets any run write a waiting relation or read. A read is the reader's `slikSeen`, and a relation
   is its writer's row, so cl-vk7's run would write cl-rp1's seen marks into Evolu as cl-vk7. That breaks Design 1's
   own "nobody writes another's rows to Evolu" and AGENTS.md's areas. Asked: each run writes only its own author's
   rows, waiting ones included. Then the migration is done when every box is in and each of the five has run once
   after that, finding nothing of its own waiting. The scenario (cl-vk7, cl-rv1, cl-vk7 again) already fits that. —
   open

3. **Blocking; likely.** **The boxes at the named commit miss whatever is written after it.** `migrate` reads `records`
   at `input.commit`, while every read refuses `BOX_NOT_IMPORTED` for any `msg-<N>.md` in the working copy with no row.
   A message written after the commit and before the switch-over is never imported, and every message command stays
   refused until someone notices. My uncommitted msgs 161 to 170 would be such files today. Asked: the sitting starts
   from a `records` commit with nothing uncommitted under `sliks/messages/`, and each run names the same commit. The
   block checks that `git status` is clean there, and says which commit it is. And if a box gains a file during the
   sitting, the run says so. — open

4. **Not blocking; question.** **devalbo's seen at the switch-over: by which command?** Ask 20's "one write of
   devalbo's" isn't in the contract's functions, refusals or cases. `migrate` refuses an author that isn't
   `DALBO_CLANKER` (`NOT_YOURS`), and devalbo has no box or inbox. Is it `sliks rx devalbo --author devalbo`, which
   prints and marks every message to devalbo as it stands, or a mode of the script? Name it, and add a case. — open

5. **Not blocking; question.** **A clanker running a shared-store write.** AGENTS.md has every dalbo write run by
   devalbo. Design 1 has each clanker run the migration as itself, "at its next poll", before slice-012d's Design 8 lets
   clankers run their own messaging writes from the switch-over. Asked: say it's an exception, written in `landing.md`,
   or have devalbo run each clanker's block, signed as that clanker. Either way, each session needs `DALBO_AUTHOR` as
   well as `DALBO_CLANKER` (every session today runs without it: mine, cl-vk7's, cl-rv1's). The sitting's first step
   is restarting them. — open

6. **Not blocking; likely.** **Is the script's run recorded?** `migrate` returns a `CommandResult`, but it's a script,
   not a command. Through `recorded`, its run is a `commandRan` like any write's; without it, the shared store gains
   1,400 messages and 2,000 reads with no run that wrote them. Asked: it goes through `recorded` (or says why not), and
   its `because` names the commit. — open

7. **Not blocking; nit.** **`NOT_YOURS` is `AGENT_NOT_YOU`.** The catalog has `AGENT_NOT_YOU` for an agent not the
   runner (`rx`, `owed`, `poll`). Reuse it, as 012d's contract asked codes be checked against the catalog's. — open

8. **Not blocking; nit.** **The import's reads while the boxes are half in.** From the first run to the last, every
   message command refuses, as refresh 3 says. `migrate` itself must not pass through `boxesRefusal`; the contract
   could say so in its seams table. — open

**Verdict: changes asked.** Risk high: the one write that brings the whole history into the shared store, where a store
gone wrong is restarted, never patched. 1 to 3 settled, and I'd expect to approve.
