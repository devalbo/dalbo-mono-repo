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
   output as is. A dalbo from anywhere else that isn't released finds an older shared store refused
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
   - **`ping` isn't done at the pong.** It's devalbo's go-ahead for what the messages ask: read what's
     addressed to you, do it now, within your role, then write the message that goes on from it (the
     answer to its sender, the hand-off to whoever is next) in your box, and tell devalbo whom to ping
     (devalbo, 2026-12-13: "i don't think souls fully understand that when they handle a ping, they're supposed to handle the request and send a message on if appropriate"). Don't ask for a go-ahead first. Stop short only for a decision or a
     write that's devalbo's, or someone else's step, and say which. Nothing new: `pong: nothing new`,
     and go on with your own unblocked work, if you were given any.
4. **An agent left out is yours, the session clanker, never the author.** A command that takes an agent and wasn't given one (`ping`,
   `backlog`, `inbox`, `slices --owner`) means the clanker whose session this is: add your own name,
   the session clanker: from `DALBO_CLANKER` when it's set, else from your soul as asked at the session's start (AGENTS.md
   step 0) (devalbo, 2026-12-12: "if i type it in a clanker's command thingie, it's implied the
   clanker whose command thingie it is should do the ping for themselves... but if not in a clanker
   context, it's an error... so clanker needs to implicitly add the argument for themselves"). Not
   knowing which clanker you are, say so and ask; never guess.
5. **Log it.** Add a dated line to `docs/dalbo/system-of-record/by-hand.md` on `records` (the
   records worktree): the command as typed, who handled it (your short name), what was done by
   hand, and the backlog item or slice that would build it. That log is how dalbo learns which
   manual processes are asked for most (backlog item 35).

Never pretend a command exists: say plainly that dalbo doesn't have it yet and that you handled
it by hand.
