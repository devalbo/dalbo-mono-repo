---
description: Run a dalbo command; if dalbo doesn't handle it yet, the clanker does it by hand, as designed, and logs it
argument-hint: <noun> <verb> [args...]
---

devalbo typed: `dalbo $ARGUMENTS`

Treat this as a dalbo command, whether or not dalbo has it yet (devalbo, 2026-12-10: "is there a
way to create a command interface where i use dalbo command structure and if it's not handled, a
clanker handles it?").

1. **Try dalbo first.** Run `pnpm dalbo $ARGUMENTS` in the main checkout. If it runs (exit 0, or a
   real error from a command dalbo has), report its output as is, and stop.
2. **If dalbo doesn't have it** (exit 2 and the usage, or an unknown command), handle it by hand,
   as the command is designed:
   - Find it in the user guide: `docs/dalbo/system-of-record/user-guide/commands.md` (the tree, and
     the table of commands on the way) and its concept in `concepts.md`; the backlog item or slice
     that brings it, in `docs/requirements.md`. If it isn't designed anywhere, say so, and ask what
     it should do; don't invent a command.
   - Do what it would do, within your own rules: anything you may do yourself (read, write docs
     and records files, commit on your own slice branch), do; every other git write and every
     dalbo write, give devalbo as exact commands, starting with an absolute `cd`.
   - Answer the way the command would: what it did, what it recorded, and what's next.
3. **Log it.** Add a dated line to `docs/dalbo/system-of-record/by-hand.md` on `records` (the
   records worktree): the command as typed, who handled it (your short name), what was done by
   hand, and the backlog item or slice that would build it. That log is how dalbo learns which
   manual processes are asked for most (backlog item 35).

Never pretend a command exists: say plainly that dalbo doesn't have it yet and that you handled
it by hand.
