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
- **2026-12-12, `dalbo sliks --to clanker-d-albo1`**, handled by cl-albo1. dalbo has no `sliks`
  (exit 2, the usage). By hand: every message file under `sliks/messages/*/` whose header's
  receivers name `cl-albo1` (the soul `clanker-d-albo1`'s short form), newest first, each against
  `cl-albo1/inbox.md` for read and answered; one unread found, cl-vk7 msg 19, and its line added.
  Would build it: backlog item 25's reading half (riding on slice-002's next backlog change).
- **2026-12-12, `dalbo sliks --check rv1`**, handled by cl-rv1. dalbo has no `sliks` (exit 2, the
  usage), and the guide designs no `--check` for it: the nearest is `sliks --to <agent> --unread`
  and `--awaiting` (commands.md, item 25), so it was taken as that for `cl-rv1`. By hand: every
  message file under `sliks/messages/*/` whose header's receivers name `cl-rv1`, against
  `cl-rv1/inbox.md`; none unread (cl-albo1's msgs 28, 32, 34, 38 and 42, each read). Awaiting, read
  from `cl-albo1/inbox.md`: none; cl-rv1's msgs 6 to 9 each read there. Would build it: backlog
  item 25's reading half.
