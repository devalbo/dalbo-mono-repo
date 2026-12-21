---
description: Run a dalbo command; if dalbo doesn't handle it yet, the clanker does it by hand, as designed, and logs it
argument-hint: <noun> <verb> [args...]
---

devalbo typed: `dalbo $ARGUMENTS`

Treat this as a dalbo command, whether or not dalbo has it yet (devalbo, 2026-12-10: "is there a
way to create a command interface where i use dalbo command structure and if it's not handled, a
clanker handles it?").

1. **A read dalbo has, run it** (`slices`, `help`, and any command that writes nothing):
   `pnpm dalbo $ARGUMENTS` in the main checkout, which is on `main` and stays there, and report its
   output as is. **Not the message commands, till slice-012f's switch-over** (`poll`, `sliks rx`, `owed`, `receipts`,
   `inbox --unread`, `sliks`, `status`): each is built, but before the boxes are imported it
   refuses `BOX_NOT_IMPORTED` (slice-012e; before it, "nothing new"), exit 2 without the usage; poll by hand, as 4
   says (cl-rp1, slice-012d's landing review). A dalbo from anywhere else that isn't released finds an older shared store refused
   and can't migrate it (slice-003a2c, Design 4). A slice is started with `main`'s dalbo, run from
   the folder its branch is to be made in:

   ```sh
   cd <the worktree>
   node <the main checkout>/packages/dalbo/bin/dalbo.ts slice start <slice> --plan-from <draft> --author devalbo
   ```

2. **A write, never run.** Any command that writes (`slice add`, `assign`, `set`, and every command
   to come that records a fact), built or not, is given to devalbo to run, as the exact command,
   starting with an absolute `cd`, and signed by whoever's act it is: `--author cl-rv1` for
   cl-rv1's approval, `--author devalbo` for devalbo's own (AGENTS.md: "The maintainer runs every
   dalbo write"; devalbo, 2026-12-10, of cl-rv1's V3 and cl-rp1's P14: "Give writes to devalbo";
   2026-12-11, of cl-rp1's P22: "we should write commands based on clanker identities involved
   (though, for now, the git commits are labeled as mine)").
3. **A command dalbo doesn't have** (exit 2 and the usage): handle it by hand, as it's designed.
   - Find it in the user guide's catalog, `docs/guide/commands.md` on `records` (the tree, the
     table of commands on the way, the archive's), and do what its status says ("A command that
     isn't built, by its status here"), the same for every agent; its concept in
     `docs/guide/concepts.md`; the backlog item or slice that brings it, in `docs/requirements.md`.
     If it isn't in the catalog, say plainly that the command doesn't exist, add it there as
     `named:` (P24: every command catalogued when it's first named), and ask what it should do;
     don't invent what it does. What devalbo
     answers becomes a backlog item, and then a slice (devalbo, 2026-12-11: "or tell me if a
     command doesn't exist... in which case, it could become a slice").
   - Do what it would do, within your own rules: read; write documents (never a store's facts or
     logs: `by-hand.md` is a log of what was done, not a stand-in for them); commit on your own
     slice branch. Every other git write, and every dalbo write, goes to devalbo as in 2.
   - Answer the way the command would: what it did, what it recorded, and what's next.
   - **`poll` isn't done at the pong.** It's devalbo's go-ahead for what the messages ask: read what's
     addressed to you, do it now, within your role, then write the message that goes on from it (the
     answer to its sender, the hand-off to whoever is next) in your box, and tell devalbo whom to poll
     (devalbo, 2026-12-13: "i don't think souls fully understand that when they handle a ping, they're supposed to handle the request and send a message on if appropriate"). Don't ask for a go-ahead first. Stop short only for a decision or a
     write that's devalbo's, or someone else's step, and say which. Nothing new: `pong: nothing new`,
     and go on with your own unblocked work, if you were given any.

4. **Give the errors the catalog gives; nothing implied** (devalbo, 2026-12-14: "clankers should give the same errors
   as command catalog would list"; "i want commands to run identically from CLI and agent session to support
   copy/pasteability").
   - **`poll`** (alias `ping`, being retired) takes the runner's name or `--self`; with neither, refuse it:
     `AGENT_REQUIRED`. With `--self`, say first `--self is <you>, from DALBO_CLANKER`. A name that isn't you is refused. With `DALBO_CLANKER` unset, or not
     you, say so loudly, as AGENTS.md step 0 does. Typed as `ping`, end with: `ping is poll's old name, being retired`.
     **From slice-012f's switch-over, `poll` is built** (slice-012d): it's then a read dalbo has, and
     run as 1 says, from `main`'s checkout, its output reported as is; then do what its messages ask, as
     above. It marks what it showed seen, so it's run once a poll. Its refusals are the ones above, in dalbo's
     own words. Until the switch-over, the messages are the boxes' files, and a poll is by hand.
   - **`inbox --unread`, `sliks` and `status`** (slice-012e) are reads dalbo has, run as 1 says; they take no agent
     but a filter, so none is implied. A bare `inbox` is its usage error, naming `--unread`.
   - **Any other command acting for one agent** (`backlog`) with none given is refused, as dalbo will refuse it:
     `dalbo: <command> needs an agent: name one, or --self` and `AGENT_REQUIRED`. Never implied from the
     session. **`--self`** says it out loud: the agent running it, from `DALBO_CLANKER`; say first what it resolved to.
   - **An agent that only filters** (`usage --agent`) left out means every agent.
   - **Literal, then the likely meaning, never acted on** (devalbo, 2026-12-14: "i think one of the challenges as a
     clanker is going to be reconciling the literalness of what a command means with the desire to satisfy the user's
     intention when typing out the command!"; then "yes, add it to the draft and catalog"): give the result or refusal
     exactly as the catalog lists it, then one line of the command you think was meant (`did you mean: dalbo poll
     --self`), and stop. Never run the guess; devalbo types it.

5. **Log it.** Add a dated line to `docs/dalbo/system-of-record/by-hand.md` on `records` (the
   records worktree): the command as typed, who handled it (your short name), what was done by
   hand, and the backlog item or slice that would build it. That log is how dalbo learns which
   manual processes are asked for most (backlog item 35).

Never pretend a command exists: say plainly that dalbo doesn't have it yet and that you handled
it by hand.
