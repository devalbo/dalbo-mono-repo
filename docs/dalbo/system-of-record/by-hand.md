# Commands handled by hand

dalbo commands asked for through `/dalbo` that dalbo doesn't handle yet, each carried out by hand
by a clanker, as the command is designed (devalbo, 2026-12-10: "is there a way to create a command
interface where i use dalbo command structure and if it's not handled, a clanker handles it?"). A
dated line each, oldest first: the command as typed, who handled it, what was done by hand, and
what would build it. Counted, it shows which manual processes are asked for most, and so what to
build next (backlog item 35). Until dalbo records these as facts itself.

- **2026-12-11, `dalbo slice show 2a2`**, handled by cl-albo1. dalbo has no `slice show` (exit 2,
  "Unexpected option or subcommand"). By hand: `pnpm dalbo slices` for the store's line; the plan
  read off `slice-002a2-parity-dalbo-author` at its head with `git show` (why, goal, done when,
  steps, the story's last entry); no hand-offs or reviews on `records`. Nothing written but this
  line. Would build it: backlog item 44.
- **2026-12-11, `dalbo daily`** (asked for in words: "let's start doing that here, maybe with a
  dalbo command?"), handled by cl-albo1. dalbo has no `daily`. By hand: `main`'s first-parent log
  from slice-001's landing to `ca1f06b`, its diff, `pnpm dalbo slices`, and this session; written to
  `dailies/2026-12-11.md`. Would build it: backlog item 45.
- **2026-12-11, `dalbo slice waitson 002a3`**, handled by cl-albo1. dalbo has no `waitson` (exit 2,
  "Unexpected option or subcommand"). By hand: `pnpm dalbo slices`; slice-002a3's plan at `ca4728a`
  (its base and its decisions); git's ancestry of the slice branches; `roadmap.md`. Found the
  roadmap's "002a3 needs 002a2" the reverse of the plan's decision 4. Nothing written but this
  line. Would build it: backlog item 36.
- **2026-12-11, `dalbo nits`**, handled by cl-albo1. dalbo has no `nits` (exit 2, the usage). By
  hand: the review files and `landing.md` on `records` searched for nits riding to the next touch
  (practice P24); one open, AGENTS.md's undated quote. Found `nit` and `nits` missing from the
  guide's command tree, and added them. Would build it: backlog item 53.
