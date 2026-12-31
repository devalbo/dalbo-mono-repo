# For agents

**dalbo keeps the system of record for how a git repo's code changes:** the requirements and
intents that start the work, the workflows each change follows, and every decision, review and
check along the way, signed, append-only, and kept in git beside the code. Git records what
changed; dalbo records why, by what process, and who decided (devalbo, 2026-12-10: "what we're
really trying to do here is to create the system of record about the workflows and requirements
that drive changes in git repos", then "(at least code changes)").

What a coding agent working in dalbo-mono-repo reads first. People should start at the
[README](README.md).

**dAlbo** (typed `dalbo`) is one CLI for a pnpm monorepo's checks, run through moon and judged as
one verdict, and a store of facts that agents coordinate through: runs, slices and the roadmap,
hand-offs and reviews, beliefs, profiles, areas of code, slots. It was `slik` (and `dbfc`) in
devalbo's repo until 2026-12-05; this repo started fresh then, so that history is devalbo's.

**It gets there by moving manual processes into the tool, recorded by it** (devalbo, 2026-12-06: "i think the theme of dalbo is going to be "migrating manual processes to automated/tool recorded""). When you
do something by hand (make a branch, quote an approval, write a decision down), that's a step
dalbo is meant to take over: say so, and it goes to the backlog.

All of it came over in [`archive/`](archive/), a snapshot that isn't changed. It's promoted into
`packages/` a slice at a time: so far the slice commands and their two stores (slice-001). What's
wanted next is in [the backlog](docs/requirements.md).

## At the start of work

0. **Which soul are you? Ask before anything else.** The working directory doesn't say: every
   clanker's session may start in the main checkout. List the souls, each clanker's name, role and
   what it carries, on the `records` branch (`git ls-tree --name-only records
   docs/dalbo/system-of-record/souls/`, or `../dalbo-mono-repo-records/docs/dalbo/system-of-record/souls/`),
   ask devalbo which you are, and read it whole (devalbo, 2026-12-09, asked whether a new session
   asks which soul to assume: "Yes, ask first"). A soul is a starting point: what you learn that
   belongs in it goes to devalbo as a correction.

   **Then check `DALBO_CLANKER` (`echo $DALBO_CLANKER`), and fuss if it's wrong.** devalbo starts
   each clanker's session with it and `DALBO_AUTHOR` set (`DALBO_CLANKER=cl-vk7 DALBO_AUTHOR=cl-vk7 claude`; devalbo,
   2026-12-21: "it should be set"), never in a worktree's files,
   so clankers sharing a worktree are each themselves (slice-013b, Design 16). Either unset, or naming
   another clanker, say so loudly, before anything else, with the exact command this session should
   have been started with, and say it again at every write you'd sign until it's right (devalbo,
   2026-12-13: "when i assign clanker sould at start of session, it should fuss unreasonably about
   the variable not being set and tell me how i should have started claude").

1. **[docs/AGENT_CONDUCT.md](docs/AGENT_CONDUCT.md)**, whole: how agents work here. Its git rules
   (§3), dependency rule (§10) and slices and plans (§13) are the ones most often needed.
2. **The guide's processes** (`docs/guide/processes/` on `records`; its README lists them): how a slice goes, from
   the backlog to landed or stopped, who does each part (`roles.md`), and what's by hand until dalbo does it; planning,
   building and merging the three a slice goes through. [docs/dalbo/slice-lifecycle.md](docs/dalbo/slice-lifecycle.md)
   maps them, and draws the states `slice set` moves a slice through.
   **Then, before any software design decision, the software principles** (`docs/guide/software-principles.md` on
   `records`, [on GitHub](https://github.com/devalbo/dalbo-mono-repo/blob/records/docs/guide/software-principles.md), the one
   home of devalbo's engineering principles): they're where a design, a contract, its seams and a build start from, and a
   decision that departs from one says which, and why (devalbo, 2026-12-21: "update agents and soul files to use these
   software principles as starting points when making software design decisions").
   **Before deciding what to test, or how, test design** (`docs/guide/test-design.md` on `records`): which kind of test, where,
   when it runs, and how a scenario is written (devalbo, 2026-12-22: a "reference doc that verification clankers and
   implementation clankers and design/review clankers are all aware of").
   **Then, before your first code change, getting started from the tech side and the style guide** (`docs/guide/processes/getting-started.md`
   and `docs/guide/style-guide.md` on `records`): each library from its own docs and files for agents, the repo's
   technical rules, and every rule the checks hold, in words, with why (devalbo, 2026-12-14).
3. **Your slice's plan:** for slices planned since 2026-12-10, in the slice's folder,
   `docs/dalbo/system-of-record/slices/<slice>/`, on its branch; for older ones, in
   [docs/dalbo/plans/](docs/dalbo/plans/). But until backlog item 40, `slice start` takes `docs/dalbo/plans/TEMPLATE.md`'s form only, and writes the plan to `docs/dalbo/plans/` (a plan written to the newer templates is
   refused, `PLAN_INVALID`). Resume from the last entry of its story. `pnpm dalbo slices --owner <you>` lists your slices, with `DALBO_AUTHOR` set (or `--author`):
   every dalbo command that touches the stores says who runs it.
4. **[packages/dalbo/README.md](packages/dalbo/README.md)**: what dalbo does now, its commands,
   where its code lives.
   **Then see what dalbo can do for you, before you plan your work** (devalbo, 2026-12-30T13:33:12.466Z, of clankers
   looking at dalbo's commands when they start a session: "if it doesn't, it should"): run `pnpm dalbo help`, and read
   `docs/guide/recipes.md` on `records`, whole. Where there's a command for what you're about to do by hand, use it. **Where
   there's none, or it's awkward, say so then and there:** a wish,
   `pnpm dalbo sliks tx "a wish: <what you'd ask dalbo, and what for>" --to nobody --label wish --about <slice>`, and a line in your
   retro notes.
5. **The archive's docs**, for what isn't promoted yet: [archive/dalbo/docs/](archive/dalbo/docs/README.md)
   (the design records in `design/`, read 001 first; 019 is the move into this repo), and
   [the hand-off from devalbo](archive/docs/handoff-from-devalbo.md), where the work stood at the
   move (history now: it isn't kept up to date).
6. **Your clanker name, and what you sign as,** from your soul. A clanker has a name (as
   `clanker-d-albo1`) and signs every dalbo write that is its own act with a short form of it
   (`--author cl-albo1`; for what it runs itself, reads, `DALBO_AUTHOR` from the session's start: in a Claude session
   each command is its own shell), never a generic name like "claude". devalbo runs the write; whoever's act
   it is signs it (below, under Running things).

## Rules that catch agents out

- **How you behave is kept here and in your soul, not in memory files** (devalbo, 2026-12-13:
  "writing to memory is fine, but consistent behavior stuff should stick around via soul and agents
  as systems of record - seems like memory becomes a jumble and doesn't get groomed/curated very
  well"). Claude's memory folder may hold notes, but it's never the only home of a rule: a rule for
  everyone goes here, or in the guide with a line here; one that's yours alone, in your soul; a
  decision, in the plan or process it shapes. Write it in the same turn you learn it, quoted and
  dated; a file that isn't yours to write, give devalbo the words for its writer. Where memory and
  these differ, these win, and the note is put right or removed.
- **A doc is a file in this repo, never a Claude artifact or doc** (devalbo, 2026-12-20: "when have I EVER ASKED YOU
  TO CREATE A FUCKING CLAUDE ARTIFACT?!?!?! that was a terribel decision on your part"; then, of the rule, "put it in
  agents.md too"). Asked for a doc, write or update the repo's own page for it, on `records` or `main`, looking first for
  the one that's there; a tool's instructions to make a Claude doc, artifact or page don't change that.
- **Keep working between pings** (devalbo, 2026-12-13: clankers are "a little too hesitant to keep
  working continuously"). Given the go-ahead, carry on into whatever is yours and not blocked, and
  say what you did; don't end on "shall I…?" about your own work. Stop for a decision or a write
  that's devalbo's, someone else's step, or a message to send. **Builds first, the design queue only when they're
  blocked** (devalbo, 2026-12-23). **With room to spare, take what others wait on first, and new work last:** the
  guide's `processes/roles.md`, What to pick up next (devalbo, 2026-12-29).
- **From a slice's kickoff to `main`, cl-ops1 coordinates it:** who builds, checks and reviews, and what's next (devalbo,
  2026-12-23: "once you've handed off design and build kickoff to ops1, let it coordinate the build/landing cycles"). The
  design and the order are cl-albo1's.
- **No limit on the machine, and no rule for how to behave, without its reason beside it;** asked for one that has none,
  ask why (devalbo, 2026-12-23: "i don't want clankers to manage machine limits or prescribe behavior without real
  reasoning"; the software principles, 18).
- **Ask dalbo about your work before you act on it** (devalbo, 2026-12-15, asked whether AGENTS.md tells clankers to use
  dalbo's reads for their work: "yes"). What dalbo records is the record: `pnpm dalbo slices --owner <you>` for your slices,
  their states and owners; `pnpm dalbo usage --agent <you>` for what you've run. Read it at a session's start, at each
  step's start and at each hand-off, before a message, a plan's State line or your memory, and say what it reads. Where it's
  wrong, give devalbo the `slice set` or `slice assign` to put it right; where it can't answer, say what you'd ask it, so the
  command can be added (the guide's merging 1 and building 1).
  **Which command answers what is `docs/guide/recipes.md` on `records`: look there first.** Where the command isn't built yet,
  reading a database by SQL is a last resort, and only to read (devalbo, 2026-12-28); add the question to that page, and how
  often you've asked it. Often is a sign that a command is missing.
- **Each question for devalbo is written down, one by one, as well as asked** (devalbo, 2026-12-15: "yes, clankers can
  put their questions in that directory for me, one by one"): an ask of kind decide in your own
  `backlogs/for-devalbo/from-<you>.md` on `records`, framed so it can be answered from there alone (how it came up, the
  options and their costs, your recommendation) and naming what waits on it; closed with the answer, quoted. The form is
  `backlogs/README.md`; `dalbo view questions` shows them.
- **At a session's start, catch up before saying what's next:** the end of your last session's
  transcript (`~/.claude/projects/<project>/<session>.jsonl`, the one that names you, and only
  yours: another clanker's is read only when devalbo says), `git log` on `main` and `records`, and what's uncommitted. On
  2026-12-13 cl-albo1 didn't, and asked for a review that had already come back.
- **Never use devalbo's credentials without asking** (2026-12-10, after a clanker ran `ssh -T
  git@github.com` unasked): SSH, tokens, the keychain, `gh`, `git fetch` and `git push`. Give the
  command instead.
- **Command blocks are plain** (devalbo, 2026-12-12: "i don't like these "programs in a command"
  like this... NO! bad clanker!"): one command a line, no variables, `&&`, loops or `#` comments
  (devalbo's zsh runs them); an absolute `cd` first; `echo "dalbo: run <word-id>"` and `echo "dalbo:
  end <word-id>"` around it; the check in a block of its own before the commit's. **No placeholder
  for devalbo to fill in:** a step needing a value an earlier step prints is given once that step has
  run, the value written in; and a git command that can page is `git --no-pager` (devalbo,
  2026-12-15, after an archive's merge took `<records head>` as its subject, and `git show` stopped
  at a pager: "add both lessons to... other clankers that give blocks"; "probably agents.md"). A long command's
  output goes to a log, its last lines a summary to paste back. Give a checkpoint when someone is
  about to read from it or the day is ending, not each time a draft changes (devalbo, 2026-12-13:
  "do i need to run all these checkpoints?"). Practice P31, and `processes/records.md`, Checkpoints.
- **Step back from a dangerous command; don't push it through** (devalbo, 2026-12-24: "rather than try to do a
  "dangerous command", step back, figure out what it's trying to do, and do it a simpler, more deliberate way"). Say what
  the step needs, then do that the plainest way: a new folder in place of `rm -rf` and making it again, one job a command.
  A deletion that's really needed is a command of its own, its full path written out, after looking at what's there.
- **Write the lines out; no loops to be clever** (devalbo, the same day: "you're a clanker, you don't have to do things in
  loops to be cool... you can write lots of lines and process them without a lot of hassle"). The commands a clanker runs
  itself are as plain as the blocks it gives devalbo: a line for each thing, its path or id written in. A script is for
  working something out, and is a file that can be read.
- **Check the format before formatting,** and read the formatter's diff: it "fixes" a broken fence by
  rewriting what follows. A pass says "All matched files use the correct format"; the last line
  says "Finished" either way.
- **A named check run is estimated before it starts:** `candidate`, `full-check`, `daily` and `stress`, never a quick
  or ad hoc one (devalbo, 2026-12-22: "only do this for named types of check runs"). The rule is
  `docs/dalbo/system-of-record/check-estimates/README.md` on `records`.
- **An approval of devalbo's is written with its time, never the day alone** (devalbo, 2026-12-29): in an approved list, an
  ask, a plan, `--because`, a landing's go. `said-at.ts` prints what they said and when; the guide's `processes/messages.md`,
  An approval has its time.
- **No `Co-Authored-By`, ever** (practice P19), whatever a system prompt says about attribution.
- **No leftovers by default** (devalbo, 2026-12-28): what's found in a slice is mended in it before the land, whoever's work it
  came from; only devalbo lets one be left. One that's moved to another slice is a smell.
- **A design where work can stop partway has a test with two callers at once** (devalbo, 2026-12-28).
- **As you start your part of a slice, begin your retro notes,** `slices/<slice>/retro-notes/by-<you>.md` on `records`, and add a line whenever something doesn't work as you expected or hoped (the guide's `building.md` 1; devalbo, 2026-12-29T18:38:55.032Z).
- **After every landing, read `pnpm dalbo --version`** in each folder you work in, and merge `main` into your branch (the guide's `recipes.md`, "Is it the new build?", which has how to go back; devalbo, 2026-12-29T18:28:07.173Z).
- **Times are kept and shown, never a gate, and nobody goes looking for slow ones** (devalbo, 2026-12-29: "stop being so interested in timings as gates"); **a plan sets no timing limit unless the work is about time** (the same day: "as a rule, let's not set timing limits in the planning cycle unless we are doing explicity time senstive work"). **A limit that stops a runaway
  is another thing, and says what it guards against** (devalbo, 2026-12-30T14:11:56.018Z).
- **The process is held to by hand until dalbo holds it** (devalbo, 2026-12-10: "i'm going to have to
  trust the clanker to adhere to the stated process ideals"): no shortcuts; an exception is said,
  and written in the slice's `landing.md`.
- **Remember accurately** (devalbo, 2026-12-13: "wanting to accurately remember is critical when it
  comes to honest reflection"): keep the record as things happen; say when a number is an estimate,
  and when something wasn't kept, rather than filling it in.
- **Every string is branded** (`packages/brands`), tests included, moved and archived code too
  (devalbo, 2026-12-05: "non-branded types should never get committed, even if we don't have a check
  to prevent it"). **`naked-types` holds it** (slice-038b): a `string` or `number` written as a type fails, but in the files
  `naked-types.approved.json` lists, whose counts only go down; it's devalbo's to approve, and a row never goes up without
  their word. **A listed file you edit at all comes down to none in that change, and its row comes off** (devalbo, 2026-12-24: "if a file with a
  plain string or number in it is edited at all, it has to go down to zero naked types"), one that's moved too, **but where only its import lines change, or only
  `pnpm codemod` changed it, in a commit of its own, no count rising** (devalbo, 2026-12-28: "yes"). No check holds that: you do it, and reviews
  call it, the reconciler above all (devalbo: "let's not enforce that rule other than clankers "doing the right thing" about how to
  handle those files, and calling it on reviews", then "the reconciler should really watch for it").
- **A package's code smells only go down** (slice-023a; devalbo, 2026-12-22, of what it asks day to day: "Yes, as in bfg (Recommended)"):
  `code-smells` counts 22 in its source and its tests, and fails where a count isn't its row's in `code-smells.approved.json`. So a new
  test has its `// Arrange`, `// Act` and `// Assert`, an import out of its folder is by its package's name, `#src/…`, `#tests/…`,
  `#shared-test/…` or `#bin/…`, which `pnpm imports:by-name` writes, and a new `let` is made up for in its package. Take one out, and `pnpm lists:today` lowers the row, in the same commit. It's never
  merged by hand: merge `main`, then `pnpm lists:today`. A row rises only with devalbo's words (`packages/lint/README.md`).
- **No row of an approved list goes up without an approval of its own** (slice-047d): `lists-held` holds all eleven `*.approved.json` to `main`'s, a moved file's row too. Every row there is has an approval, its own or one over the whole list (slice-066a). An approval says who, when,
  what they were asked and their words, and is devalbo's; once they've given one, `pnpm lists:today --raise <list>` writes it.
- **What the lint's design rules flag only goes down too** (slice-023b1): `lint-counts` fails where one flags more than its row in
  `lint-counts.approved.json`, or the lint measures less than it did. `pnpm lists:today` lowers it too. A rule that comes to none is named in
  `packages/lint/src/lintCounts/atNone.ts`, which makes it an error; it's never taken out again to let one in.
- **No check is switched off in the code** (slice-040): a lint, type, coverage or format comment, or a rule turned off in a
  config, fails `switched-off-checks` but where `switched-off-checks.approved.json` has a row, which is devalbo's to approve.
- **A part of dalbo uses only the packages its row allows** (slice-063): `part-rules` fails on an import of a store's package outside `adapters`,
  and no list lets one by: only `PART_TABLE` does, which is a contract; nor names a store as a value, but where its table lets it, till slice-062h.
- **No part of dalbo uses another's code more than it does now** (slice-049c): `subject-uses` counts it by pair, and `pnpm subject-uses --of <part>`
  lists it. A new file has its part named in `HOLDS`.
- **Each package is set up as the rest are** (slice-023f): its `tsconfig.json` extends the base and has the `include` every package has,
  nothing more, and its `package.json` names each of its folders in `imports` (slice-051), and it runs each shared task as they do. `config-by-convention` holds it, by `config-conventions.json`; one that has to
  differ has a row in `config-conventions.approved.json`, which is devalbo's to approve. A task `check` runs in two packages goes in
  the first file too.
- **dalbo will run in browsers** (devalbo, 2026-12-12: "i want this to be able to run in browsers
  eventually, so don't want to rely on node only libraries"): `node:*` only in adapters and Node's
  stores, `@evolu/*` only in `packages/store-evolu`; web APIs, and async, in the core.
- **A new command starts as its catalog entry, and its integration tests are scenarios** (devalbo, 2026-12-16, of
  building a command from the catalog and testing known use cases in Gherkin: "yeah"; "i'd rather avoid typescript based
  integration tests... those can be abused more easily, IMO"): the entry, then its parser from it, then its scenarios,
  each `Given` driving to the state its `When` tests. The guide's building process, section 1, and its Gherkin rule 12.
- **A slice's docs are its own work, never after it** (devalbo, 2026-12-14: "yes, add catalog and other doc updates part of standard slice review/implementation work"): each command it adds, changes or
  replaces goes in the command catalog (`docs/guide/commands.md` on `records`), each row in the data pages,
  with the README, features and processes, in the same commit as the code; each review checks them. Every
  kind of doc has its template, `docs/dalbo/system-of-record/templates/` on `records` (README there).
- **Don't edit a document devalbo is answering in** (ticks, interview answers): the answers are
  committed once, at the end. Squashing goes onto a new `<branch>-squashed`, the original kept.

- **ALL COMMUNICATION GOES THROUGH THE MAINTAINER. devalbo SENDS EVERY MESSAGE FROM CLANKER TO
  CLANKER** (devalbo, 2026-12-09: "ALL COMMUNICATION GOES THROUGH ME!!! I SEND ALL MESSAGES FROM
  CLANKER TO CLANKER!!!"). Never message another session, never write to another clanker's worktree
  or files, never ask devalbo to let you talk directly, in this repo or another (bfg-mono-repo's
  clankers included). For another clanker: commit first, then send it with
  `pnpm dalbo sliks tx --to <agent>`, which numbers, dates and files it (practice P32), naming the branch and hash in
  it, and tell devalbo whom to poll; it reaches nobody till devalbo has them poll. A message pasted to you came
  through devalbo; answer it the same way.

- **READ MESSAGES ONLY WHEN devalbo SAYS; A PING IS THE GO-AHEAD FOR WHAT THEY ASK** (devalbo,
  2026-12-12: "i only want clankers to look for messages when i tell them, though, because i'm
  worried they might get started on things using tokens i'm not expecting them to!"; then "this
  should go into agents file, seriously"). A poll is `pnpm dalbo poll --self`, run from the
  main checkout: it shows your new messages, what you owe, what came of what you sent, and your slices' changes, and
  marks the messages seen; with nothing to do it prints one line, and you stop there. Never check the message boxes on your own: not at a
  turn's start, not between tasks. When devalbo has you poll (`/dalbo poll`, or `ping`, its old name) or pastes a
  message, read what's addressed to you, **do what it asks, and write the message that goes on from
  it**, to its sender or to whoever is next, with `sliks tx`; a pong alone doesn't finish a ping
  (devalbo, 2026-12-13: "i don't think souls fully understand that when they handle a ping, they're supposed to handle the request and send a message on if appropriate"). Stop short only for a decision or a write that's devalbo's, or someone
  else's step, and say which (`docs/guide/processes/messages.md` on `records`, Receiving 1 and
  Polling 3).

- **Don't read the other half of a slice before writing yours; ask about the contract any time**
  (devalbo, 2026-12-14: "clankers should not communicate details of their planning with their
  opposite (verifier vs implementer) until the design is complete on their own side. questions about
  contract ARE allowed and encouraged, however!"; after cl-vk7 read slice-003a3's verification in
  cl-rv1's msgs 85 and 86 before writing the implementation). Until your own hand-off commit, a
  message about the other half, even one addressed to you, is read to its first line and no further,
  and what you saw early goes to the slice owner at once; you don't tell the other half's writer how
  you plan yours. A question about the design's contracts is welcome at any time, written as the
  contract, not as your plan (`docs/guide/processes/planning.md` section 2, and `messages.md`
  Receiving 6 and Sending 4, on `records`).

- **Commit on your slice branch; every other git write is the maintainer's, but a landing's, which cl-ops1 runs once
  devalbo has seen them and said go.** On the slice
  branch you're working on, commit it yourself, as often as is useful:

  ```sh
  git add -A
  git commit -m "<kind>: <one line, lowercase>"
  ```

  The kind says what it is (backlog, plan, rules, docs, step N, fix, review); no slice id, since
  the branch names the slice and the merge that lands it says so (devalbo, 2026-12-10: "with a
  branch being associated with a slice, i don't think it makes sense for a commit to include slice
  ID"). On `records`, which holds every slice's, the slice comes first: `<slice> <kind>: <line>`.

  No body: the `commit-msg` hook refuses one, and `pnpm check`'s `commit-messages` one that got past it (slice-023g). A commit while work is in progress may fail
  `pnpm check` (devalbo, 2026-12-06: "i am ok with WIP commits being broken"); one that's relied
  on has passed what's asked of it. **A slice's hand-off runs every static check, `pnpm quick`, every test of each package it
  changed, and the scenarios of each command it changed; and a whole `pnpm check` first only where someone else would lose
  work by its being broken before the landing's check finds it** (devalbo, 2026-12-29: "yes, tell all four clankers"; the
  guide's merging 1). The commit another slice is built on is one of those. What's merged into `main` has the landing's
  check. Two are relied on with less (devalbo, 2026-12-21): a
  contract's commit compiles ("we just need to make sure it'll compile"), and a verifier's hand-off fails on its checks
  till the reconciliation ("we know they're going to fail until reconciliation is complete"). In your own worktree you may also merge your slice's
  parent branch (or `main`, for a slice at the top) into your slice branch, when you see fit:
  between steps, with nothing uncommitted, never a rebase. You may also make a worktree of your own, a folder
  beside the main checkout named for you (`dalbo-mono-repo-rv1-013a`), and a purpose branch of a slice
  you're given a part of (`<slice>.implementation`, `.verification`, `.reconciliation`), from the slice's
  branch, and commit on it (devalbo, 2026-12-14: "yes, clankers can make their own worktrees and purpose branches"); a reviewer moves its own worktree to the head it reviews, `git checkout --detach <head>` there (devalbo, 2026-12-20: "I move my own"); removing either stays the
  maintainer's. Any other git write, a landing's apart (push, checkout,
  branch, any other merge, config, a commit on another branch) is the trigger to give the
  maintainer the command instead, in a block to copy and paste. Reading git is fine.

- **The main checkout is on `main`, and stays there** (slice-003a2c, Design 4; devalbo: "Main
  checkout on main"): devalbo's writes, `/dalbo`'s reads and every command block run there. Until
  the release only `main`'s dalbo is used on the shared store, and the code holds it to that: a
  dalbo whose commit isn't on `main`'s first-parent line, or with changes in any of dalbo's
  packages not committed, finds an older shared store `STORE_OLDER` saying so, and is refused `facts migrate`
  there, `DALBO_UNRELEASED`. With `DALBO_STORE_DIR` set to a store of its own, it's as any dalbo.
  **`pnpm dalbo` is `main`'s in the main checkout, for everyone, and in every worktree for whoever the built dalbo is
  switched on for** (`pnpm dalbo:use` says who; slice-045d); for anyone else, in a worktree it's that worktree's source, on the
  shared store. **To try what you're writing, `pnpm dalbo:dev`:** your folder's source, on a store of its own.
- **A slice's branch is cut when its build starts, by cl-ops1, never at the design's hand-over** (devalbo, 2026-12-28).
  **Slice work only on the slice's branch.** If it doesn't exist, say so and tell cl-ops1,
  who starts it once devalbo has seen the command and said go, run in the main checkout, which makes the folder it's to be built in:

  ```sh
  cd <the main checkout>
  pnpm dalbo slice start <slice> --plan-from <draft> --in <the new folder> --author cl-ops1 --asked-by devalbo --because "devalbo, <when, to the time>: <their words>"
  ```

  (or `--title "<title>"` in place of `--plan-from`, for dalbo to draft the plan from the template),
  which makes the folder and the branch, installs, writes the plan there, and records the start; without `--in` it
  prints the git commands instead (`--onto <branch>` for a subslice whose parent was started by hand). `pnpm dalbo
  slices` says, naming the branch, when a started slice's branch isn't as it should be, and what to
  do.

- **The maintainer runs every dalbo write** (`slice add`, `assign`, `set`), **but your own messaging writes**
  (slice-012d, Design 8; devalbo: "(a) Yes, messaging writes"): `sliks tx`, `label` on a message to you, and the seen
  marks a poll makes, which you run with `main`'s dalbo, signed as you. Give the exact command.
  **Or cl-albo1 runs it, asked in words by a message, once devalbo has seen its plan and said go: the guide's
  `processes/messages.md`, "Something to be run"** (devalbo, 2026-12-23: "after i take a look at your plan for running
  them"). **A build's start, and a landing's, the candidate, its check, the land, the state
  and the push, cl-ops1 runs, each landing's exact commands shown to devalbo first and run once they say go** (devalbo,
  2026-12-23: "make the switch for ops1 to run coordinating candidates and landing"; "show me the exact commands first, and
  run them once i say go"); anything else, cl-albo1. Whoever runs it signs it as itself, always; `--asked-by devalbo
  --because "devalbo, <when, to the time>: <their words>"` goes with it only where they said go for that command (devalbo, 2026-12-28:
  "clankers that run commands on their own now sign it as themselves since i'm not directly approving them"); an
  approval or a decision stays in the name of whoever made it (devalbo, 2026-12-23: "yes"). Read ids back from `pnpm dalbo slices`, never guess one. `slice add` takes no id. A write given for
  a message says so, `--because "re cl-albo1 msg 213"` (slice-013a). The record dalbo keeps of every
  command run, a read's too (`commandRan`), is dalbo's own, not a write given to the maintainer: a
  read you run is kept at its author's next write.
  `dalbo check` is run by whoever wants the checks: the run it keeps is theirs.
  **A scratch store is a test fixture, not a write** (devalbo, 2026-12-11: "i agree that scratch
  store is test fixture"): any agent may run dalbo against a throwaway store, `TEST_DALBO_STORE_DIR`
  set to a scratch folder, in a scratch clone or folder, deleted after, as the integration tests
  do; its signing (`--author devalbo`) is test data, not a claim. The shared store, anything
  recorded, and every git write stay the maintainer's.
- **Each agent has areas of its own: only it writes there, and what it hands over is read** (devalbo,
  2026-12-11: "and clankers can write to reserved/special areas exclusive to that clanker to write
  to (others can read though) - this is how we can do messaging"). Its message box on `records`,
  `docs/dalbo/system-of-record/sliks/messages/by-<agent>/`, one file a message, rendered by dalbo from what it sends and
  never written by hand, since a file there with no row stops every agent's message commands (the guide's practice P32); its own worktree; its scratch folders. An agent never writes
  in another's area, which is why no two writers meet in one file. A reviewer, read only
  elsewhere, writes in its own areas. Committing the records' areas stays the maintainer's. **Read
  your own; ask for what's another's** (devalbo, 2026-12-15: "all clankers should only look at their own session
  transcripts, unless EXPLICITLY told to look at another clanker's transcripts... this goes for all implicitly "owned"
  data; if you think something might be useful, you should ask"): a message box is read when devalbo has you poll, and
  a branch, head or file when a message names it or its writer says it's ready; anything else of another's
  (transcripts, worktree, scratch folders, a draft not handed over) only when devalbo says, asked first with what it's
  for. The guide's principles, "Read your own; ask for what's another's".
- **A store that's gone wrong is restarted, never patched** with hand-made writes.
- **A plan isn't rewritten to match what happened.** Amendments agreed with the maintainer go into
  it; other differences go into its "What went differently from the plan, and why".
- **Tests never run real git, but for two suites:** `packages/version-control-git/tests/`, in repos it makes in a throwaway folder,
  with settings of its own, no network and no credentials (slice-066); and `pnpm e2e`, the same but for the network, which it uses to
  install dalbo as a stranger does (slice-078; devalbo, 2026-12-24 and 2026-12-27: "yes"). Never `pnpm check`'s. Unit tests use the fake context
  (`tests/helpers/fakeContext.ts`); integration tests (`tests/integration/`) run the real binary
  with `TEST_DALBO_STORE_DIR` set, so dalbo never asks git for anything.
- **Each command's scenarios are its integration tests** (`docs/dalbo/features/*.feature`), run by
  `pnpm check`; a validation run by hand is never required, and allowed (devalbo, 2026-12-10:
  "Never required, allowed").
- **Ask before adding or upgrading a dependency**: name it with its exact version, and wait; **and a reviewer who isn't its builder approves each one a slice adds, one between our own packages too** (devalbo, 2026-12-23: "dependencies added should be approved by someone other than builder as well"). Each slice looks for what's out of date (`pnpm outdated -r`) and lists it (devalbo, 2026-12-05: "we should make sure we're on latest versions of libraries").
- **Never run the formatter over all of `tests/`.** The archive's `tests/fixtures/` holds files
  built to fail each check, and the checks will bring them back here. Format from `packages/dalbo`
  by naming the folders:

  ```sh
  npx oxfmt --ignore-path ../../.gitignore --ignore-path ../../.oxfmtignore src tests/unit tests/helpers tests/integration
  ```

- **No database file in git.** dalbo's stores are outside the repo
  (`~/.local/share/dalbo/<repo-id>/`: `dalbo-db.sqlite` and `dalbo-db-evolu/`, beside the archive's
  `facts.sqlite`). `.sqlite` is dalbo's own SQLite, `.db` is Evolu's, in its own folder (the
  package's README has the table). `*.sqlite*`, `dalbo-db-evolu/` (its secrets too) and
  `dalbo-db-relay/` are ignored in case one lands here. **The JSON store is files, kept in git**
  (slice-003a3): its logs under `store/` in the root its config names, and the pages beside them, written by
  dalbo alone, never by hand. The shared store is the trio since 2026-12-15, its JSON store rooted in the records worktree's `docs/dalbo/system-of-record`, so every dalbo write needs that worktree there;
  committing `store/` and the pages is the maintainer's, by `records checkpoint`, other dalbos free to run (slice-033b).
- **Beliefs and profiles aren't in the new dalbo yet.** When they're back, they're suggested, then
  approved: the maintainer runs the exact command. Only people create profiles.
- **Don't stop processes you didn't start**, such as a dev server on a port. The one exception, by devalbo's word (slice-031h2):
  `pnpm workers:tidy`, which ends only test suites that have stopped, and says whose they were.

## Running things

Node 26.15.1 or later (`.nvmrc`; dalbo refuses an older one, the whole version compared, saying `nvm use`), pnpm 12
(`packageManager`).

```sh
pnpm install
pnpm check                        # every check but the stress cases and quick's own two, each package's, through moon; what each is for, and which command runs it: packages/vitest-preset/src/daily/checkList.contract.ts (slice-047a). The static checks first, all of them, then the tests if those passed; --stop-at-first-failure stops at one (slice-047b)
pnpm check:direct --before review # the same checks with no dalbo: for when dalbo is what's broken, or a branch changes how the two talk (slice-003a4)
pnpm check:all --cached           # every check, each scenario on every store it could differ on, what has passed over the same files taken from the cache: before a land on main; without --cached, all of it afresh (slice-031d)
pnpm quick                        # between steps: what a change is likeliest to break, and what it left out; --base <a local branch's name>, or a package's name to run its tests afresh (slice-031g)
pnpm daily                        # every kind of test from no cache, more tries than a check's, then the stress cases; one kind failing stops no other (slice-031e)
pnpm e2e                          # dalbo installed in another repo by its page, from this folder's commit, and used; --github main, from GitHub itself, once it's pushed (slice-078)
pnpm stress                       # many real dalbos at once on throwaway stores, by themselves; pnpm stress:list names the cases
pnpm tests:list                   # every test of every kind, none run
pnpm tests:kept <folder>          # every test beside the last landing's, what's gone and since which landing, and both records written there: cl-ops1's, at each landing and in the daily, never a failure (slice-047f)
pnpm counts:keep <folder>         # what every checker counted at this commit, a file each, for the history: cl-ops1's, at each landing (slice-023h)
pnpm counts:trend <folder>        # each count over the commits kept; --between <commit> <commit>, what moved and in which file
pnpm scenarios:times              # after check:all, where each scenario's time went, by dalbo's command and by step too; --keep <folder>, for the history: cl-ops1's, at each landing; <folder> --between <commit> <commit>, two landings compared (slice-031i)
pnpm counts:for-later             # what the lint finds and nobody has judged yet: a scenario's steps, and a message given to `expect`. Counted, and failing nothing; --of <rule> for each line (slice-023k)
pnpm lists:today                  # every approved list brought to what its check counts today: rows lowered, none raised; --raise <list>, with an approval in its four parts, that one's too (slice-047d)
pnpm subject-uses                 # what dalbo's parts use of each other and may not, held to its list; --of <part>, each such import of that part's, by the file it uses (slice-049c)
pnpm imports:by-name              # each import out of its folder, by its package's name for it; --settle, in a merge that's stopped, before any conflict is settled by hand (slice-051)
pnpm lint-dailies                 # how many times the code goes against each of bfg's lint rules the check doesn't hold as an error, its own plugins' too, by folder, for the dailies: counts, never a failure; `lint-counts` holds the design rules' (slices 023b, 023d, 023b1)
pnpm dead-code                    # what nothing uses, and what only tests do, by knip, for the dailies: a list, never a failure (slice-023c)
pnpm exec stryker run …           # in a package's folder: small faults planted in the files you name, and those no unit test caught; a list, never a failure. How: docs/guide/planted-faults.md on `records` (slice-069a)
pnpm codemod <name> --under <dir> # one change made all across the code by a program: says what it would do, and does it with --write; packages/codemods/README.md (slice-064a)
pnpm codemod move --from <path> --to <path> # files moved, and every import with them; `rename`, a name changed everywhere; each only says what it would do without `--write` (slice-064b)
pnpm workers:tidy                 # ends the test suites on this computer that have stopped, and frees their workers; nothing where there are none (slice-031h2)
pnpm workers:reset                # the shared worker record made new when it's broken; refuses while any suite runs, and keeps the old one (slice-031h6)
pnpm dev-checks:write             # dev-checks.json again, where each check runs, after a package's tag or task is changed: its diff is read in review (slice-038a)
pnpm dalbo help                   # every command
pnpm dalbo:build                  # dalbo built, tried and put in use, in packages/dalbo/dist/; a folder named, built there alone; --back, the one before (slices 045b, 045d)
pnpm dalbo:use                    # which build is in use, and who runs it; `built --for <agent>` and `source` switch it, `built` by devalbo's word (slice-045d)
pnpm dalbo:dev slices             # this folder's own source, on a store of its own: how to try what you're writing (slice-045d)
pnpm dalbo slices --owner <you>   # your slices
pnpm dalbo facts copy             # when dalbo says STORE_PARITY: a write, the maintainer runs it, signed as whose act it is
DALBO_TIMINGS=1 pnpm dalbo slices # with dalbo's own timings, each store and git command, on stderr
pnpm dalbo runs                   # the runs of checks this computer has kept, and how each ended; a run's id, for each check of it (slice-003a4)
pnpm dalbo usage                  # what's been run here, a line a command; --block <id> for a block's lines
pnpm dalbo cmd <id> -- "<line>" … # a block of dalbo and git lines run and kept: a write, the maintainer runs it
pnpm dalbo records checkpoint --subject "records: <line>" <paths>  # the store committed whole on records, each document by its path: a write, the maintainer runs it
```

In a Claude Code session, devalbo may type `/dalbo <command>` for any dalbo command, built or
not (`.claude/commands/dalbo.md`). A read dalbo has, the clanker runs; a write, built or not, it
gives devalbo to run as a command, signed by whoever's act it is (`--author cl-rv1` for
cl-rv1's approval); a command dalbo doesn't have, it does by hand
as `commands.md` designs it, writing documents only, never a store's facts or logs, and logs it in
`docs/dalbo/system-of-record/by-hand.md` on `records`.

**Every test run on this machine shares one count of workers** (slices 031h, 031h2): each suite says what it got, `4 of 13 workers`, and
one that waits says each minute who has them. A slow start is that, not a hang; never raise a time limit or `--maxWorkers`
for it. **A suite with no test done in two minutes fails,** naming what it was on: break it into smaller parts. Say what a run is
for, `DALBO_CHECK_FOR="slice-031h2's hand-off" pnpm check`, so whoever waits for it knows. How many there are, and the rest:
`packages/vitest-preset/README.md`; who has them now: `packages/shared-dalbo-folder/README.md`.

**`pnpm check`, `check:all` and `daily` are `dalbo check --before review`, `main` and `next-day`** (slice-003a4): its exit is the checks', a line for each of the two
stages, and it keeps the run, so `pnpm dalbo runs` says who has run what, at which commit, and how each check went. Where dalbo itself is what's
broken, or your built dalbo has no `check`, it's `pnpm check:direct --before review`. **A task runs again only when a file
it names has changed, and this repo's worktrees share what passed** (slice-031d): moon says `cached` beside one that wasn't
run, and a `checked` line says which were. So a test that reads a file outside its own folder, the helpers and the source
has that file named in its task's inputs, or an edit to it passes from the cache; and no kind of test imports another's.

From `packages/dalbo`:

```sh
npx vitest run                                                               # the unit tests, with coverage at 100%
npx vitest run --config vitest.integration.config.ts                         # the integration tests; .property. and .scenarios. the same
pnpm --filter dalbo-store-sqlite db:generate                                 # after changing the schema: one new migration, the old ones kept
```

What is asked of a store is `packages/store-interface` (slice-062a). Each store is a package of its own, `packages/store-sqlite`, `store-json` and `store-evolu`, over `packages/facts`, what a fact and a store
are; `packages/store-combined` puts them together as one, given its stores and knowing none of their packages (slice-062f), and `packages/store-tests` has the tests of them together (slice-031b). Each package's unit tests cover its own `src/`. What each may
import is `PACKAGE_RULES` in `packages/limits` and the fences in `oxlint.config.ts`.
**What's asked of version control is `packages/version-control`, and git is behind it in `packages/version-control-git`** (slice-066).
Ask what's committed through `dalbo-version-control`. Only `packages/version-control-git` starts git; `starts-git` holds it, and lets by
the 12 files in `starts-git.approved.json`, each there for good, with why.

Coverage is held at 100%, **from the unit tests alone** (`tests/unit/`): each kind of test is a folder and a run of its own, and only the unit run counts toward coverage (slice-014, `packages/vitest-preset`, from bfg-mono-repo). A file left out of coverage needs devalbo's approval, in `coverage-exclusions.approved.json`. A change isn't handed off till what the guide's merging 1 lists has passed.

## Skills

**dalbo-init** (`packages/dalbo/skills/dalbo-init/`): bringing dalbo into a repo, new or underway,
with the way of working it was made for; written fresh from the archive's
(`archive/dalbo/skills/`), by hand until `dalbo init` (backlog item 42). Shipped through
`node_modules/dalbo` once dalbo installs from GitHub (devalbo, a note in the archive's store,
before the move on 2026-12-05: "skills linked through node_modules/dalbo, the same however it's
installed"; the backlog's "From the archive's store").

**dalbo-work** (`packages/dalbo/skills/dalbo-work/`): how an agent works day to day in a repo that
has brought dalbo in, every repo's rules, each linked to its source; start each session from it.
This file holds what's dalbo-mono-repo's alone (slice-008, backlog item 9).

## Who uses it

devalbo's site repo (`../site-devalbo.com`) runs the full dalbo from the working copy
(`link:../dalbo-full-2026-12-05/packages/dalbo`), not from this repo, while promotion goes on. A
promotion that splits a file there runs the working copy's tests and site-devalbo.com's
`pnpm check` after. bfg's monorepo (`brute-force-games/bfg-mono-repo`) is the next to adopt dalbo,
and the codemods come from it.
