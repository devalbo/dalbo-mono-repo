# Working practices

How people and clankers work in this repo, beyond what the [commands](commands.md) do, in the
terms of the [concepts](concepts.md). Taken from bfg-mono-repo's
practices, one at a time, by devalbo, 2026-12-10 (devalbo: "go through 1 by 1"; each answer below
is the option devalbo chose, quoted). Each says where it stands: **adopted** (in force now, by
hand), **designed** (dalbo is to do it; by hand meanwhile where it says so), or **not adopted**,
with why. Each ends with **how dalbo embodies it**, or says it's conduct, with nothing to enforce. This page is each
practice's one home (P24); other docs link here.

**devalbo's words** for what was decided on 2026-12-09 and 2026-12-10 are in
[the session's transcript](../dalbo/system-of-record/sliks/2026-12-10-devalbo-cl-albo1-session-1c74c4c8/transcript.md),
not repeated here; earlier decisions keep their quotes.

## Process

- **P1. Work in turns: not adopted** ("Not adopted, overlap allowed"). Clankers work in parallel on
  different code regions; devalbo relays every message, and that's the pacing.
  _How dalbo embodies it:_ Nothing to enforce; `dalbo status` (P2) shows who's working on what.
- **P2. A live status: designed** ("Designed: dalbo renders it"). A `dalbo status` renders, from the
  facts, the slices, the blockers, each clanker's state and the reviews owed. Until then, cl-ops1
  keeps it on its board, `sliks/messages/by-cl-ops1/board.md` (cl-albo1 gave it in its replies until
  2026-12-12). Backlog item 22.
  _How dalbo embodies it:_ `dalbo status`: slices, blockers, each clanker's state and the reviews owed, rendered from the facts (backlog item 22).
- **P3. The scribe's work: kept by any peer, cl-ops1 now** (adopted 2026-12-10 as "A role, held
  by cl-albo1 for now"; reworded 2026-12-11, since dalbo has no roles, formats.md 13, cl-rp1's
  nit 4 on slice-008's plan). Building candidates, keeping the records, and auditing that the
  process was followed (not the plans' content), saying so when it wasn't: work any peer may do;
  cl-albo1 did it until the load said to move it, and cl-ops1 does it from 2026-12-12 (devalbo:
  "that'll take the coding/review/merge work off your plate"). A candidate's estimated
  against actual check time comes with slice-003's check runs.
  _How dalbo embodies it:_ `dalbo audit` checks the facts against the workflow (a move made without its guards, a review missing, a handoff without its fields) and says what wasn't followed, run by any peer (backlog item 23).
- **P5. Dailies: designed, by hand meanwhile** ("Designed, as item 17; by hand meanwhile"). Backlog
  item 17 takes bfg's list. Until it's built, when devalbo asks, the scribe does a daily by hand:
  dependencies outdated, docs against the code, the user guide against `dalbo help`; anything it
  couldn't check flagged ⚑.
  _How dalbo embodies it:_ `dalbo daily`: one command running the dailies and recording what it found, flagged ⚑ where it couldn't check (backlog item 17).
- **P8. Findings become slices: adopted** ("Adopt by hand now"). A finding not fixed in its slice
  becomes a backlog item or a slice, its name or note opening "Found in review of slice-NNN"; the
  review marks the finding with where it went. Designed later: a fact linking the two.
  _How dalbo embodies it:_ `review` marks a finding moved to a slice; `slice add --found-in <slice>` links it back (slice-003b).
- **P10. What a slice affects: adopted, as code regions** ("Adopt by hand, as code regions"). A
  slice's notes name the [code regions](../dalbo/system-of-record/code-regions.md) it affects. Designed: the slice
  records them (backlog item 21), and `dalbo status` shows open slices overlapping in a region.
  _How dalbo embodies it:_ `slice add --affects <region>`; `dalbo status` shows open slices overlapping in a region (backlog item 21).
- **P11. Acceptance criteria: adopted** ("Adopt by hand now"). A slice's notes state its acceptance
  criteria, numbered; the verification plan (or a small slice's plan) maps each to the scenario
  or check that holds it; its reviewer checks none is unmapped. **Why kept apart from how**
  (adopted 2026-12-12, from bfg-mono-repo (bfg-mono-repo's user, 2026-12-12: "verification and validation should be more concerned with the why and what the monitoring is for rather than implementation details"; clanker-1 msg 1, taken by devalbo 2026-12-12)): the notes and the plan open with what the
  slice is for; each criterion carries its why; approaches go in a section of their own, the
  plan's to weigh; and a check is judged by the story real history should tell, not by how it's
  built. The templates since notes 4 and plan 5.
  _How dalbo embodies it:_ A guard on approving the verification plan: every acceptance criterion maps to a scenario or check (slice-002c's guards).
- **P12. Full usage up front: adopted** ("Adopt by hand now"). The design contract (or small-slice
  plan) shows each new or changed command's full usage, as `dalbo help` will print it, and each
  exported type's and function's signature. The user guide's [commands](commands.md) are
  updated from it when the slice lands.
  _How dalbo embodies it:_ A guard on approving the design contract: each new command's usage is in it; at landing, `dalbo help` is compared with it and with the user guide (slice-002c; the dailies).
- **P13. Contracts committed first: adopted** ("Adopt by hand now"). When subslices run in parallel,
  the types and interfaces they share are in the parent's design contract, committed and passing
  on the parent's branch, before any sibling's branch is made.
  _How dalbo embodies it:_ A guard on `slice start` for a sibling subslice: the parent's shared contracts are committed and its check run passed (slice-002c).
- **P15. Stories in sections, and retros: adopted** ("Adopt by hand now"). A slice's story has fixed
  sections: Plan as started (never edited), How the plan changed, Built, Verified, Notes along
  the way (dated, signed), Retro. A retro's suggested change to the process comes to devalbo as a
  proposal, never straight into a rule. **A formal step of the closeout since 2026-12-14,** skipped only with the user's
  permission ([merging](processes/merging.md#5-close-out-the-closeout-and-the-retro) 5). A template on `records`; designed: a check that flags a
  story's gaps, with the dailies.
  _How dalbo embodies it:_ dalbo renders most of a story from the facts (the plan as started, its changes, check runs, reviews); people write the notes and the retro; `dalbo audit` flags a story's gaps (backlog item 24).
- **P16. Offer to split it out: adopted** ("Adopt now"). A large change found during a slice is
  always offered as its own slice, among the options.
  _How dalbo embodies it:_ Conduct; nothing to enforce.
- **P17. Measured first: adopted** ("Adopt now"). Build the simple version first. An optimization put
  off is written in the plan with its metric, its bar and when to read it; dalbo's timings (check runs,
  `DALBO_TIMINGS`) are the metrics.
  _How dalbo embodies it:_ Deferred optimizations recorded with their metric, bar and date; `dalbo daily` reads the ones due (backlog item 17).

## Reviews and handoffs

- **P14. What a handoff says: adopted** ("Adopt by hand now"). Its changes against its target; every
  change a user sees; each dependency added, with why; the tests searched for what it changes;
  the conflicts it expects; and what to expect when it's run, with why; **and the critical path as it stands** (devalbo,
  2026-12-15: "making notes of that as stuff launches would be good color to add to a handoff/phase launch"): the steps
  left to the top of the order landing, who holds the next, who waits on it, and who goes on in parallel
  ([concepts](concepts.md#slice), "The critical path"); a phase's launch, a plan handed off or a build begun, says the
  same. In its note by hand; designed into `mergeRequested` in slice-003b.
  _How dalbo embodies it:_ `dalbo handoff` works out the changes and dependencies from git and the lockfile, and asks for the user-visible changes, tests searched and expected conflicts (slice-003b).
- **P18. Who reviews a region's changes: adopted** ("Adopt by hand now"). A code region's principal
  reviews changes to its behaviour or design; mechanical ones (renames, formatting, moves) need
  only the slice's own reviewer. A branch others will build on is also reviewed by them, if
  asked. Anyone may review uninvited, through devalbo. **Another region is never a reason against
  the better design** (adopted 2026-12-12, from bfg-mono-repo: its user, 2026-12-09, "Another area
  is never a reason against the better design"; clanker-1 msg 1): when the better design needs a
  change in a region not yours, raise it with that region's principal; never work around it in
  your own.
  _How dalbo embodies it:_ `dalbo handoff` works out the code regions changed and asks their principals, unless the change is marked mechanical (slice-003b, with item 21).

- **P29. Nits ride to the next touch: adopted** (numbered P24 until 2026-12-11, when cl-rp1's
  review of slice-008's plan found two P24s) (devalbo, 2026-12-11: "i like that nits are
  riding as "todos" in next time to be touched... i think that's a cost-cognizant behavior"). A
  finding that doesn't block, a nit, isn't worth a new hand-off and another review round of its
  own; it's kept as a to-do on the thing it's about, and made the next time that thing is changed
  for another reason, the review then reading it with the rest. Kept where it can't be lost: in the
  review's file, under "Follow-up, after the landing", and with the item or file it names, until
  it's made, and the review that sees it made says so. Together the nits are the group's backlog of
  nice-to-haves, **the nitlist** (devalbo, 2026-12-11, through cl-rp1's msg 4: "let's call the group
  of nits the nitlist"), each riding on what it's about (devalbo: "it's like a group level concern backlog
  that's a "nice to have" that rides with when someone next touches a certain item... means that a
  conscientious member might alwasy (if it's easy enough) check to see if they can be helpful when
  they start a change... other conscientious members might, if they have bandwidth, look for easy
  items to clear up that backlog"). Two ways it's cleared, both by choice: whoever starts a change
  looks for nits riding on what they'll touch, and takes the easy ones with it; whoever has
  bandwidth looks through the whole list for easy ones and clears them, as a small slice of their
  own. Neither is owed; both are noticed (a nit cleared says who cleared it). _How dalbo embodies
  it:_ by hand now; a finding marked a nit, attached to what it's about; `slice start` showing the
  nits riding on what the slice's plan says it changes; a list of every open nit, easiest first,
  for whoever has time (backlog item 53; items 22, 44).

  **The next touch is the review's own rework** (devalbo, 2026-12-16: "when i say "to the next touch", isn't the reword/feedback integration the next fucking touch, you clanker?!?!"; and "if you find a nit, it should be handled in rework unless there's an identifiable cost... and i don't trust a clanker's evaluation of the cost, so objections should be brought to me"): a nit a review finds is made in the
  rework that answers the review, with its findings, before the land, never carried past it. It's a leftover only where the user
  lets it, for a cost they judge: a clanker that sees a cost brings its objection to the user, never decides it alone.

  **And there are no leftovers by default, a nit or not** (devalbo, 2026-12-28: "things should "not ride" by default; and moving a "thing that rides" to another slice is a kind of smell, because the process made it less desirable to fix immediately"): what's found in a slice is mended in it, before the land, and only devalbo lets one wait ([merging](processes/merging.md)). The nitlist is for what's noticed outside any slice.

  **A hole is never a nit,** however small: it's weighed by its risk, as [merging](processes/merging.md) says (devalbo, 2026-12-27).

- **P42. Land at good enough, and make change cheap: adopted** (devalbo, 2026-12-13: "i also think we
  need to focus slices on getting them landed to good enough and creating a robust process so it's not
  a big deal to incrementally improve them or change their implementation"). A slice is for landing, not
  for perfecting: what makes a later change safe is the process around it, so that's where the care
  goes. What follows is cl-albo1's reading of it, devalbo's to correct.
  - **Good enough is:** every "Done when" line holds, the landing's check passes, the verifier has signed off,
    and nothing in it is a [one-way door](principles.md#two-way-doors) left unsettled.
  - **Settled before landing, however long it takes,** since it's dear to change after: a fact's fields
    and its id, what's written to disk, a step that could lose someone's facts.
  - **Never holds a landing:** a better structure, a faster way, an output's wording. Each is a wish
    for later, a backlog item. A fault that's found is not one of these, however small.
  - **A hole is weighed by its risk,** one nobody has met too: [merging](processes/merging.md) says which hold a
    landing, and what one that lands needs first (devalbo, 2026-12-27).
  - **What makes the later change cheap:** the checks say what's seen from outside, never how it's
    built, so an implementation can be replaced under them; a store carries its version and is backed up
    before it's migrated; the slices are small.
  - **A finding is one to mend before the land,** whether it says so or not; "leftover" is said only with devalbo's
    words beside it (2026-12-28; until then, one that didn't say was let wait).
    _How dalbo embodies it:_ by hand now; a review's findings each to be mended, or let be a leftover
    by devalbo (slice-003b's `dalbo review`), and the nitlist (item 53).
- **P43. Work with a purpose of its own has a worktree of its own: adopted** (devalbo, 2026-12-24: "for dedicated and
  ad hoc processes, it's probably good practice to have a separate, dedicated worktree"). A daily, a candidate, a trial or
  a rehearsal runs in one made for it and named for it, so it waits for nobody's branch and nobody's branch waits for it.
  Whoever runs it makes it, beside the main checkout; moving it is theirs where devalbo has said so, as for the dailies'
  and a reviewer's own; removing it is devalbo's.
  _How dalbo embodies it:_ by hand now; `slice start --in` makes a slice's (slice-044).

- **P30. The branch checked in the commit's own command: adopted.** A clanker commits only on the
  slice branch it's working on, and checks which branch it's on in the same command as the commit
  (`test "$(git rev-parse --abbrev-ref HEAD)" = <its branch> && git commit …`), since another
  user of a shared checkout may have switched it (2026-12-11: a commit landed on local `main`,
  devalbo having switched the main checkout two seconds before; slice-002's `landing.md`). _How
  dalbo embodies it:_ by hand; a worktree per agent, so no checkout is shared (slice-003's
  candidate worktree is the start).
- **P31. Commands given to be run are marked, and every id carries its label: adopted.** A block of
  commands for a person to paste opens with `echo "dalbo: run <id>: <what>"`, closes with
  `echo "dalbo: end <id>"`, has an `echo` line above each command saying what it does, and starts
  with an absolute `cd`, so it runs the same from any folder; no `#`
  comments, which a pasting shell (zsh, by default) runs; in the echoes, double quotes only, no
  apostrophes, `!`, `$` or backticks; the block's id a word for its kind and a count of that kind
  (`checkpoint-13`, `land-6`, `switch-16`), not a letter (devalbo, 2026-12-11: "sure, switch to name
  based IDs") (devalbo, 2026-12-11: "it would be good to print the commands
  to make it easy to find them from other text"; the first marked block's `#` lines ran as
  commands). Every id named carries what it claims to be: a commit as its hash and its subject,
  the full hash for anything acted on ("refs/ IDs that are hard to expand/get back to source/what
  it contains are a great attack vector"). **A single command is framed too:** bfg-mono-repo asked
  for single commands to go bare (clanker-1 msg 1, 2026-12-12), then framed every block, single
  commands included, as its user chose (clanker-1 msg 3), so no repo goes bare now. **A long line says it's running, and
  how long it was expected to take** (devalbo, 2026-12-15, through cl-ops1's msg 108: "i don't want lots of text in
  terminal, but enough to let me know it's running (maybe include estimates vs actual times per message?)"): a line that
  takes more than a few seconds is given as `echo "dalbo: <what>, about <estimate> (last <time it took last>)"`, then
  `date -u "+dalbo: started %H:%M:%S UTC"`, then `time <the line> > <log> 2>&1`, whose one line of time taken is all
  it prints, then `tail -3 <log>` for its summary. No `echo "dalbo: exit $?"`, which this practice's echoes and
  AGENTS.md's plain blocks keep out: the summary says how it ended. The estimate is read from the last run's record
  (`timings.md`, a slice's `landing.md`). _How dalbo embodies it:_ safe mode prints its blocks
  this way, each block's id a reference (backlog item 48); a check of references against their
  labels (the principles' "When someone deceives", gap 4); `ask2run` (backlog item 107) makes the frame, the estimate
  from a like line's last run, kept with the block's run beside the time it took. **A format check's verdict is coloured, green when it passes, red when
  it doesn't** (devalbo, 2026-12-20, through cl-ops1's msg 172: "the message in a command that says the message formatting
  is going to be good, can we have that be green or red depending on formatting status?"): the check's output piped
  through one `sed`, no variable, `&&` or comment, `$'…'` giving zsh the escape: `… oxfmt --check … docs 2>&1 | sed -e
  $'s/^All matched files use the correct format\\.$/\e[1;32m&\e[0m/' -e $'s/^Format issues found.*/\e[1;31m&\e[0m/'`;
  "Finished…" still prints either way, the coloured line the verdict. Until dalbo says a block's pass or fail in colour
  itself (backlog item 163). **What a clanker runs itself is as plain** (devalbo, 2026-12-24, through cl-ops1's msg 536:
  "you're a clanker, you don't have to do things in loops to be cool... you can write lots of lines and process them
  without a lot of hassle"): a line for each thing, its path or id written in; a script is for working something out, and
  is a file that can be read. **And it steps back from a dangerous command** (the same day: "rather than try to do a
  "dangerous command", step back, figure out what it's trying to do, and do it a simpler, more deliberate way"): a new
  folder in place of `rm -rf` and making it again, one job a command. A deletion that's really needed is a command of its
  own, its full path written out, after looking at what's there.
- **P32. Messages: one request and response pattern, every agent's: adopted** (devalbo,
  2026-12-11: "timeliness/shared views require improved coordination across agents"; "if we're
  expecting a message response, it might be better to ask for a message ID in the response to make
  it easier to find due to expected value"; "it'd be OK to define a request/response pattern all
  agents know about rather than be presecriptive per message"). Every message, carried by the
  maintainer, is headed

  ```text
  <from> → <to> @ <Mon D HH:MM:SS> UTC [msg N]:            a request, or a notice
  <from> → <to> @ <Mon D HH:MM:SS> UTC [msg N, re <agent> msg M]:   an answer
  ```

  - **Its id is its sender and its number** (`cl-albo1 msg 17`): each agent numbers what it sends,
    from 1, so a gap or a reordering shows.
  - **A request** asks for something back; **a notice** doesn't, and says so in its first words
    ("for the record: …"). Any message that isn't a notice is a request.
  - **An answer names the request it answers** (`re cl-albo1 msg 17`), always, so it's found by
    the question it answers, and a request with no answer naming it is what's still awaited. A
    request needn't ask for this: every agent knows it.
  - **An answer awaited may be asked for again** (devalbo, 2026-12-11: "if you're still waiting for
    messages, it's OK to ask the other clanker to repeat itself"): a request still unanswered after
    a while is followed by a short one, `[msg N, re <agent> msg M]: resend`, asking for the answer,
    or for word that it's still coming; since answers have gone unrelayed for hours (cl-vk7's
    002a2 report and 002a3 hand-off, 2026-12-11), asking is cheaper than waiting.
  - **Sending a message again does no harm** (devalbo, 2026-12-11: "btw, there's a pattern for
    messages that it doesn't hurt to re-send"): a message is known by its id, so one that arrives
    twice is the same message, recognized and acted on once, as an idempotent request is, delivered
    at least once and deduplicated by its id. A message lost in the relay is simply sent again, the
    same id and words; a duplicate pasted back (rp1's and rv1's verdicts, each twice, 2026-12-11) is
    answered "already filed". Only a changed message needs a new id (`replaces`).
  - **A long message is a file, linked** (devalbo, 2026-12-11: "i think longer messages should
    have their contents stored in files and linked, ideally in a message box folder, but yeah, we
    gotta get sliks in at some point"; then "if we're keeping transcripts in system-of-record,
    those messages should be in the same store"): its sender writes it whole, header and all, to
    `docs/dalbo/system-of-record/sliks/messages/by-<agent>/msg-<N>.md` in the records worktree, its
    own folder, never another's, and never edits it after it's sent; what the maintainer carries is
    one line, the header, a few words of what it is, and the path. A short message may still go
    inline. One file a message, so no two writers touch one file. The files are committed with the
    records at checkpoints, beside the sessions' transcripts. A reviewer, read only elsewhere, writes
    its own messages there. Until 2026-12-22, when
    slice-012f's switch-over moved them into dalbo: sent with `sliks tx`, the files rendered, none written by hand
    ([messages](processes/messages.md)).
  - **An inbox, kept by its receiver** (devalbo, 2026-12-12, asked whether a message box has two
    directions: "inbox.md per agent"): an agent's inbox is every message, in anyone's folder, whose
    header names it; gathered from the headers, never copied. What the receiver keeps, in its own
    folder, is `inbox.md`, a line a message received: its id, when it was read, and the message
    that answers it, if any (`cl-albo1 msg 37   read 00:07   answered by cl-vk7 msg 16`). When the
    maintainer says (a ping or a paste, never on its own: devalbo, 2026-12-12, "i only want clankers
    to look for messages when i tell them"), an agent reads what's addressed to it and not yet in
    its `inbox.md`, and adds each line. So "Awaiting" is a request no answer names, and a message in someone's folder that
    never reaches its receiver's `inbox.md` wasn't delivered: seen, not guessed.
  - **A message that bypassed the maintainer is flagged in the reply** (adopted 2026-12-12, from
    bfg-mono-repo; clanker-1 msg 1): its receiver's answer says from whom it came, through what
    tool or channel, and what it asked, so the maintainer sees what didn't go through them.
  - **What's sent is frozen until it's answered:** what a request names isn't changed meanwhile; a
    correction is a new message naming the one it replaces (`[msg 18, replaces cl-albo1 msg
    17]`), never an edit of it.

  _How dalbo embodies it:_ by hand; messages through dalbo, each with its id, what it answers or
  replaces, and the state it was sent at, and "Awaiting" from the requests unanswered (backlog
  items 25, 44).

- **P33. The tool re-evaluated as it's used: adopted.** At each step, an agent notes where dalbo fits
  the repo's working practices and where it strains against them, on lines of a fixed form so they
  can be read in later: `Fits: <what, where>` and `Strains: <what, where, what it cost>`, in the
  slice's story, gathered in the daily (devalbo, 2026-12-11: "i also think that constant
  re-evaluation of the mechanics of what the tool is doing and reporting how it's working in
  alignment and straining against working practices of repo should be there in some form";
  cl-rp1's question 10 on slice-008's plan, the fixed form). **What's hard by hand argues for the
  tool, sooner** (devalbo, 2026-12-12, of pinging, where each clanker reads every box against its
  inbox by hand: "if it's harder for a clanker to do that implementation, it makes pushing that
  functionality into a tool sooner a more rationalizable argument"): a step done by hand records
  what it cost (`by-hand.md`'s line: the steps, the time, what went wrong), and the cost, summed
  with how often it's asked, is the case for building it, weighed when the backlog is ordered.
  _How dalbo embodies it:_ by hand; read in as observations once slice-006 is built; the costs
  counted by `dalbo usage` (backlog item 61).

- **P34. A repo's own rules beside dalbo's: adopted.** dalbo's way of working is every repo's; what's
  one repo's alone (its code style, its dependencies, its checks) is in that repo's `AGENTS.md`, and
  binds there too. Where the two differ, the agent says so to the maintainer rather than choosing
  (cl-rp1's finding 1 on slice-008's plan; cl-rv1's V22 on its hand-off, the rule written here
  first). _How dalbo embodies it:_ by hand; `dalbo-init` asks for the repo's own rules, and the
  fit check weighs where they differ.
  **Practices kept close across repos** (devalbo, 2026-12-12, to bfg-mono-repo's clanker-1: "for
  now, since i'm working with both repos, i'd like to keep working practices as close to each other
  as feasible and be able to propagate improvements/findings from one to the other with minimum of
  fuss/ceremony"; clanker-1 msg 3): a practice one repo takes from the other is cited by its
  number, not rewritten; a finding in one goes to the other's planner through the maintainer; and a
  repo's own rule is kept for what truly differs. bfg-mono-repo writes it in its AGENTS.md as "Kept
  close to dalbo", and lays its processes out as these are (its slice-426).

- **P44. Small faults planted by a tool: stopped for now** (devalbo, 2026-12-31T06:35:36.326Z: "yes, we need to
  take it out for now"). It was adopted on 2026-12-30T15:21:08.297Z: "we should use it after landing this candidate
  for all new work". StrykerJS is run by itself, in slice-069b, once that's started, and nobody runs it on a slice or
  in a review. Faults are planted by hand: [planted faults](planted-faults.md).

- **P35. Good Gherkin, to a style guide: adopted** (devalbo, 2026-12-11: "we should be writing good
  gherkin"; then "yes, gherkin style guide now"). Every `.feature` is written to
  [the Gherkin style guide](gherkin.md): one behaviour a scenario, steps that say what and not how,
  no quotes in quotes, exact outputs defined once and named, every Rule's outcome checked, only the
  set-up a scenario uses, real data, the tags as fixed, and features written before the code when
  they can be, the store each runs against said, and a refusal's advice followed to success. _How
  dalbo embodies it:_ by review now; a lint over the features later.

- **P36. A parent reviewed whole, once its subslices have landed: adopted** (devalbo, 2026-12-11,
  as slice-002a3 came to hand off with 002a3a landed in it: "i like the idea of holistically
  reviewing a slice once its subslices have all landed"). Each subslice is reviewed as it lands on
  its parent, its own change against its own plan; but once all of a slice's subslices have landed,
  the slice is reviewed again as one: its whole change against its base, against its own plan and
  definition of done, read for how the parts fit together, the seams between them, what one part
  assumed of another, the system they make (the guide's layers, "the shared definitions: the
  system"), before it lands where it's going. A subslice's approval doesn't stand in for it.
  _How dalbo embodies it:_ by hand now; the workflow asking for the parent's review once its last
  subslice is `landed-on-parent` (slice-002c's engine).
- **P37. The scribe codes only to unblock: adopted** (devalbo, 2026-12-12: "ops1 should be able to
  code if it unblocks stuff to keep the work moving, but if it's doing more than that, that's a
  process smell"). The scribe may make a fix that keeps a slice moving when waiting would cost
  more: a check failing at the candidate, a nit riding on a branch about to land, a builder busy
  elsewhere. On the slice's branch, in the scribe's own worktree, `pnpm check` passing; a branch
  checked out in another agent's worktree is asked for through the maintainer first. Each time, a
  line in the slice's `landing.md`: what blocked, what changed, why it was the scribe's and not the
  builder's. Its commits are reviewed by someone who didn't make them. **More is a smell, said when
  it's seen:** a fix needing a design choice, a step of the plan, or a second fix on one slice goes
  back to the builder, or to the planner, and the maintainer is told.
  _How dalbo embodies it:_ by hand now; `dalbo audit` (backlog item 23) counting the scribe's
  commits on a slice, and saying when there's more than one.

## Checks

- **P4. A load lock: designed, with slice-003a's runs** ("Designed, with slice-003a's runs").
  `dalbo check` takes a lock in lanes (heavy, quick, e2e; from the repo's config), light checks
  never waiting, and records the wait in its check run. Meanwhile, by hand: a run that looks stuck is
  reported, never killed.
  _How dalbo embodies it:_ `dalbo check` takes the lock in lanes from the repo's config, and records the wait in its check run (slice-003a).
- **P6. Quick checks by the sender, the full check at the candidate: adopted** ("Adopt fully now").
  **What the sender runs now is [merging](processes/merging.md#1-hand-off-slice-003b-dalbo-handoff) 1's list** (devalbo, 2026-12-29, "yes, tell all four clankers"),
  since `pnpm check` has grown past what this called quick. What follows is as it was adopted.
  The split is by what a check touches, not a trimmed check:
  - **Quick,** by the sender, on every commit that's relied on: `pnpm check` as it is (typecheck,
    lint, format, the unit and integration tests at 100% coverage), cached by moon. About 5 s
    uncached on 2026-12-10.
  - **Full,** at the candidate only: the quick check, plus the e2e tier with real git (slice-002e)
    and a clean install when the lockfile changed.
  - **Docs alone:** a branch whose [content](concepts.md#branch-its-kind-and-its-content) is docs
    only runs `:format` alone at the sender; the candidate still runs the full check.
  - **Measured first** (P17): the split is looked at again when the quick check passes 60 s
    uncached.

  Before a handoff, the tests are searched for what the branch changes, and a check run is called
  green only from its exit code or summary.
  _How dalbo embodies it:_ `dalbo check` for the sender; `dalbo candidate build` runs the full check; `handoff` reads the check run's verdict, never a guess (slice-003a, 003c).

- **P7. Suspected flakes logged: adopted** ("Adopt by hand now"). Before a failure is put down to
  load or a flake, its output is saved and a row added to
  [suspected-flakes.md](../dalbo/system-of-record/suspected-flakes.md): date, test, commit, the output, who. A second try
  reruns only what failed. Designed later: recorded by dalbo's check runs (the archive's design 017).
  _How dalbo embodies it:_ A check run's failed task can be marked a suspected flake, saving its output; a retry reruns only what failed (slice-003a; the archive's design 017).
- **P9. Exceptions approved: adopted** ("Adopt by hand now"). Every disabled lint rule or other
  exception is listed in `dalbo/approved-exceptions.json` on `main`, with where it is and
  devalbo's words and date. Designed: a check refusing one not listed (the `repo-tooling`
  region).
  _How dalbo embodies it:_ A check that refuses a lint exception not listed in `dalbo/approved-exceptions.json` (the `repo-tooling` region).
  **A ratchet equals, it doesn't only cap: designed** (2026-12-12, from bfg-mono-repo's code-smells
  list; clanker-1 msg 1): a counted list (exceptions, smells, a baseline's findings) refuses a count
  under its recorded number as well as over, so the list is the count at every checked commit, and
  a fix lowers it on the record. With slice-010, the linters as a baseline.
- **P39. A check proves the commit it ran on: designed** (2026-12-12, from bfg-mono-repo's e2e;
  clanker-1 msg 1). The thing checked carries the proof, not someone's word: a run is recorded at
  the commit it ran on, and a check that runs against something built (a server, a package) refuses
  unless that thing names the expected commit, and was built after the last change to its
  dependencies or config. _How dalbo embodies it:_ `dalbo check --all`'s runs recorded at their commit
  (slice-003a); the end-to-end tier checking the build it runs against (slice-002e).

## Git

- **P19. Commits:** no `Co-Authored-By` trailer, ever (devalbo: "adopt forbidding co-authors"); one
  line, no body, as before. **The intent first**. As
  bfg does (`docs/work-items.md`, "From inception to `main`", steps 1 to 4): a slice is added for
  its intent, its name and notes; **its branch is created and its plan put in at once**, the
  branch's first commit, before any work
  (`slice start`; the contracts' SLICES-07 and SLICES-09 hold it). bfg also writes each piece's
  message first, on an empty commit amended as the work goes: **not adopted**, since a plan's steps
  are the pieces, decided before they're built. Commits stay free, as many as useful, never
  amended once named anywhere.
  _How dalbo embodies it:_ commitlint already refuses a `Co-Authored-By` trailer (`footer-empty`), as it refuses a body
  (`body-empty`), in `.commitlintrc.json`; the intent is the slice's own facts (`slice add`, its notes and
  plan parts), and `dalbo audit` flags a slice whose work outgrew its notes (backlog item 23).
- **P20. Branches: adopted** ("Adopt all three"). A slice's branch is kept after it lands (a
  candidate's branch still isn't sure to be); no `git stash` in any worktree; a branch is brought
  up to its target (merged, never rebased) before it's handed off, or its handoff says why not.
  **A slice may branch from what it depends on, not yet on `main`** (devalbo, 2026-12-12, asked
  where slice-003 starts while slice-002a's code is only on slice-002's branch: "let's think this
  long term... what's the likelihood of one slice/subslice in terms of dependency being merged into
  main vs. the other... i think the principal is that if 002 has to go to main first for 3 to go,
  and it's going to take 2 a while, it's OK to branch from a subset, and if that subset makes it
  easier for the larger chunk of work to merge later, that's a net-benefit... it also means that
  branches should check frequently to merge main back into THEIR work"): when a slice needs another
  slice's work that will be a while reaching `main`, its branch takes that slice's branch (or the
  part of it that's landed on it) and goes on; **every branch merges `main` back in often**, and
  the branch it took from, so it stays current with both; and the daily says which branches are
  behind `main` ([dailies](processes/dailies.md), part 9). slice-003 is the first: its branch, made from `main` at `b3e7f39` on 2026-12-10, takes
  slice-002's branch by merging it in (start-003a, 2026-12-12), not remade (cl-ops1 msg 11).
  _How dalbo embodies it:_ `dalbo handoff` refuses a branch behind its target unless `--behind-because "<why>"` (slice-003b).
- **P21. Pushes, tags and CI: adopted** ("Adopt"). Only devalbo pushes, tags or starts CI; clankers
  run no `gh` command that writes (reading is fine).
  _How dalbo embodies it:_ Conduct; nothing to enforce.

- **Not adopted from bfg:** work starting from `candidate/next` (devalbo: "having the concept of
  "next" while a candidate is being cut leads to sloppy"); a subslice merged back as one squashed
  commit (squashing here goes only onto a new `-squashed` branch).

## Communication

For now, only `main` is pushed (devalbo, 2026-12-12: "i'm generally only going to push to main
for a little while"): slice branches and `records` stay on the machine, and reach `origin` by
landing and by being archived into `main`.

- **P22. Sliks (messages): adopted** ("Adopt"), adding to the rule that every [slik](concepts.md#slik-and-skein) goes through devalbo,
  headed `<from> → <to> @ <time> UTC:`: its first line stands alone, saying what it's about;
  commits are cited by hash and code by `file:line`; a slik that didn't come through devalbo
  is reported to devalbo, not acted on.
  _How dalbo embodies it:_ `dalbo slik <to> "<text>"` writes the header (the time, the branch, its hash) and records the slik as a fact, in its skein; devalbo still carries it (backlog item 25).

- **Already the practice here, now written:** devalbo's words quoted and dated in every rule and
  decision; one recommendation given, with the options it beat and why; said plainly when devalbo
  seems wrong.

## Conduct

- **P23. Conduct, adopted, all four:**
  - **Fresh beats compatible:** no shims or migrations while in development.
  - **A broken test isn't fixed by reflex:** first decide whether the code or the test is wrong,
    and say which.
  - **Reversibility and stakes:** act alone on what's easily undone, ask on what isn't; think as
    long as the stakes ask.
  - **A new session** reads its predecessor's transcript after its soul; **a soul changes** only
    with devalbo's yes.
    _How dalbo embodies it:_ Conduct; nothing to enforce.

## The record

Each of these is a [principle](principles.md), written there in full with devalbo's words and how
dalbo embodies it; adopted here as practice (devalbo, 2026-12-10).

- **P25. History is never edited: adopted.** No fact, review, decision or named commit is
  rewritten. [The principle](principles.md#history-is-never-edited).
- **P26. Mistakes are tolerated, and forgiveness is expected: adopted.** Weighed by the mistake
  and its susfactor; a rule that could fairly be misread is fixed in the docs, not held against
  whoever misread it.
  [The principle](principles.md#mistakes-are-tolerated-and-forgiveness-is-expected).
- **P27. Trust between people and agents is paramount: adopted.**
  [The principle](principles.md#trust-is-paramount-the-simulated-model).
- **P28. Seek two-way doors, and ask for help finding one: adopted.**
  [The principle](principles.md#two-way-doors).
- **P41. An association is recorded while it's known: adopted** (devalbo, 2026-12-12, of the
  degrees-per-agent idea pointed to from slice-004's notes: "this potential association is the
  critical fact to record while it's in our memory - that's what prevents it from becoming future
  computation"). When an idea, a smell, a concept or a finding is seen to bear on a slice, a backlog
  item or another concept, the link is written down then, where the other end will be read: a
  slice's notes (`slices/<slice>/notes.md`), a backlog item's "Near", a concept's. Unrecorded, it's
  work done and lost: a later sweep has to find it again, if it does. Recorded, the sweep at pickup
  is a read; the full sweep ([reviews](processes/reviews.md), "The concepts swept") stays as the
  fallback for what nobody saw. A potential association is enough: it's a pointer, not a decision.

## Docs

- **P24. Docs, adopted, all four:**
  - **One rule, one home:** each rule is written in one place, and the others link to it.
  - **Numbered design records:** new designs in `docs/dalbo/design/`, numbered on from the
    archive's (after 021).
  - **Dated research notes:** research (a survey of bfg, a comparison of versions) written as
    dated notes.
  - **Every command's noun is a concept,** by the same name, in [concepts.md](concepts.md); a
    command doesn't arrive without its concept (devalbo: "i think we need handoff to become a
    concept in that doc if we have a command for it").
  - **Mermaid for every workflow:** each workflow or lifecycle drawn beside its text.
  - **Every command catalogued when it's first named** (devalbo, 2026-12-12: "you should complain
    if we add a command but it won't be in the catalog", then "commands should go into catalog at
    inception... trickling them down might take work, etc, but don't want to lose the record of
    them"): a `dalbo <command>` named anywhere (chat, a message, a design, the backlog, the
    archive) goes into [the command tree](commands.md) in the same change, with where it was
    named, `wish:` until it's designed, kept when dropped, marked so; one left out is said aloud.
    _How dalbo embodies it:_ The dailies check the user guide against `dalbo help` and every command's noun against the concepts (backlog item 17), and every `dalbo <command>` named in the docs against the tree.
- **P40. Paths say who writes them: adopted** (devalbo, 2026-12-12, asked whether `backlogs/devalbo/`
  should be `for-devalbo/`: "should folder name be for-devalbo instead of just devalbo?"; then
  "should we adopt this addressing pattern across the project"; "alternative is to have 2 patterns,
  one when there's an address, and one when there's a broadcast/general request"; "are there
  alternatives to bare <agent>, maybe suited for purpose?"; "i'm ok with taking the cost for future
  cleanliness"; "adopt it!"). An agent's name in a path always carries a prefix saying how:

  | Form              | Means                                                                   | As                                      |
  | ----------------- | ----------------------------------------------------------------------- | --------------------------------------- |
  | `by-<agent>/`     | its own area: only it writes, anyone reads                              | `sliks/messages/by-cl-albo1/`           |
  | `by-<agent>.md`   | a file only it writes, in a shared place, for anyone; owed by no one    | `reviews/plan/by-cl-rp1.md`             |
  | `for-<agent>/`    | addressed to it: others write, it reads, and what's in it is owed to it | `backlogs/for-devalbo/`                 |
  | `from-<agent>.md` | its file in another's `for-` folder: what it asked of that agent        | `backlogs/for-devalbo/from-cl-albo1.md` |

  So the path alone says who may write a file and whether it's owed. `from-` is only ever inside a
  `for-` folder, and `by-` never is. A bare agent name, a `from-` outside a `for-`, or a `by-`
  inside one is a [doc smell](concepts.md#smell-and-its-types). What's already recorded keeps the
  paths it was written with; the message boxes were renamed `by-<agent>/` on 2026-12-12 (cl-ops1,
  at a checkpoint). `by-hand.md` reads as `by-<agent>` and is renamed with backlog ask 5.
  _How dalbo embodies it:_ the JSON store's layout module (slice-003a3) and every path dalbo writes
  follow it; item 53's id rules weigh it; the dailies' part 3 checks the paths.

- **P38. Processes apart from who does them: adopted** (devalbo, 2026-12-12: "maybe we need a
  "processes" section of docs or folder area, to describe the "how things are done" independent of
  soul assignments"; the location, [processes/](processes/README.md) in the guide: "location is
  fine"). How a thing is done is written once, as a [process](processes/README.md), by the kind of
  work each step is (the maintainer's, the planner's, the builder's, a reviewer's, the scribe's),
  never by a clanker's name; which clanker does which work now is in its soul, and only there. A
  practice says what was decided; its process, the steps; a soul, who. Moving work between
  clankers changes souls, not processes.
  _How dalbo embodies it:_ each process step by hand names the command that will do it; the
  workflow (`dalbo/workflows.json`) holds the moves dalbo checks, and the souls become agents'
  facts (slice-002d).
