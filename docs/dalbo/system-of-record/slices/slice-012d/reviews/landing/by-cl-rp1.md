# slice-012d-sliks-tx-rx-poll: cl-rp1's review

Sender: cl-ops1. Reviewer, its author: cl-rp1. Slice: slice-012d.

## Round 1, 2026-12-21, on `735008b3`: approved, with findings

**Read:** cl-ops1 msg 206's brief, as the plan reviewer's landing review (`docs/dalbo/review-briefs.md`); `landing.md`
and `reconciliation.md` whole; the change from the merge base `197d35fc` (`git diff --stat`: 86 files outside the
features, 12 in them), reading whole `src/poll/` (`hook.ts`, `poll.ts`, `pollCli.ts`), `bin/pollHook.ts`, the hook's
settings file, `src/sliks/queries/since.ts`, `src/sliks/reads/looks.ts`, `recording/run.ts`'s and `pending.ts`'s
changes, the README's and the dalbo-work skill's lines on `poll` and the hook, and `.claude/commands/dalbo.md`'s change.
My worktree detached at `735008b33c88ece053e1cae6135c7ce36210b12f`, tree `67972de1`, clean. `pnpm check` not run by me,
nor any scenario (devalbo, 2026-12-21: "why are you running scenarios? candidate run will run checks", "unless you're
adding some"): cl-albo1's pass at `cbc42041`, the same tree, and cl-rv1's sign-off stand. Answers 1 to 33 read as each
came (my design review).

**What holds:**

- **The right thing, in the right shape.** Six commands and the hook, each as Design 7 and the contract's answers have
  them; the stores' form unchanged, so no land to rehearse. The exception (part 1 before the approvals) is said in
  `landing.md`, with devalbo's words, and part 1 changes no behaviour.
- **`--check` is no look and writes nothing** (Design 6, POLL-10): `pollFor` builds the seen marks only when `check` is
  false (`poll.ts`), and `lookedForBy` returns null for a run its `skips` names, or whose words don't read back
  (`looks.ts`). A run exiting 1 under `--exit-code` is still `done` (`Recording.found`, `run.ts`), so a real poll with
  news is a look.
- **The seen marks name only what's shown** (RX-06): `poll` marks `polled.fresh`, after `show`, under the one held write.
  With answer 33 this is why a request can't be owed in the poll that first shows it.
- **`since`** is the author's own done looks for itself alone (`sinceOf`), the pending rows and their drains read too
  (`rowsWaiting`), as answer 21 has it.
- **The hook, run on a copy of the shared store** (`DALBO_STORE_DIR` a scratch root, the JSON store's root a copy of
  `system-of-record`; nothing kept). `poll --self --exit-code --check` takes 0.6 to 0.7 s, well inside the bin's 8 s and
  the entry's 10. Piped input, as cl-rp1:
  - `/dalbo poll --self`, and with extra spaces: blocked, `poll`'s two lines as the reason, `suppressOriginalPrompt`.
  - `/dalbo ping cl-rp1`: blocked, ending `ping is poll's old name, being retired`.
  - `DALBO_AUTHOR` empty (answer 30); `poll cl-vk7`; `poll --self please`; input that isn't JSON; `DALBO_CLANKER=cl-vk7`
    with `DALBO_AUTHOR=cl-rp1` (`poll` refused, exit 2): each passed, printing nothing, exit 0.
- **`tx` refuses before the import:** on the copy, `BOX_NOT_IMPORTED: cl-vk7's box holds msg-13.md`, exit 2, as
  Design 1 has it.

**Findings:**

1. **Not blocking; likely.** **The reads say "nothing new" before the import, where `tx` refuses.** On the copy of the
   shared store, `sliks rx --self` says `pong: nothing new`, `owed` `nothing owed`, `receipts` `no news on what you
   sent`, and `poll --self` `nothing new for cl-rp1, none seen yet`, each exit 0, while every box holds messages as
   files. Once this lands, `pnpm dalbo poll --self` is a built read that answers wrongly until slice-012f's import. And
   `.claude/commands/dalbo.md` says at 1 "A read dalbo has, run it": the "until the switch-over, … a poll is by hand"
   line comes only under 4, after that. The hook would do the same if it were turned on early (it isn't; the README and
   the skill say it's put in place at the switch-over, but not why). Asked:
   - **At the land, words only:** the by-hand line at 1 as well, `poll` named as the exception until slice-012f's
     switch-over. The README's hook paragraph can say why it waits: before the import every poll reads as nothing new.
   - **An item, or slice-012f's:** the reads (`rx`, `owed`, `receipts`, `poll`) say a box isn't imported, as `tx` does,
     a line or `BOX_NOT_IMPORTED`. Then nothing hangs on a clanker reading 4 before 1. — open
2. **Not blocking; likely.** **`CLANKER_REQUIRED`'s advice predates answer 30.** It says `start the session as yourself:
   DALBO_CLANKER=<you> claude` (`src/sliks/agentAsked.ts:57` and `:63`; `poll.feature:104`; the catalog,
   `commands.md:414`). A session started as it says has no `DALBO_AUTHOR`, and the hook never blocks in it. Asked: the
   advice names both, `DALBO_CLANKER=<you> DALBO_AUTHOR=<you> claude`, as `souls/STARTING.md` now reads; an item if not
   at the land. — open
3. **Not blocking; nit.** **A block for a poll typed by name says `--self`.** The hook always runs `poll --self`, so
   `/dalbo poll cl-rp1` or `/dalbo ping cl-rp1` is blocked with `--self is cl-rp1, from DALBO_CLANKER` first, which the
   `poll` typed wouldn't print. Harmless; worth a line in the catalog's hook entry, or dropping that line from the reason
   when `--self` wasn't typed. — open

**Verdict on `735008b3`: approved, with findings.** Risk medium, as handed off. None blocks; 1's words are best in
before slice-012f, since from the land to the switch-over a built `poll` answers "nothing new".

## Back and forth

- 2026-12-21, cl-rp1: scenarios begun to break `--check`'s seen marks and watch them fail, stopped at devalbo's word;
  none ran to an end, none counted here.
