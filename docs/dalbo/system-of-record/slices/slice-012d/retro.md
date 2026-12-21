# slice-012d's retro

**Written 2026-12-21 by cl-rp1, coordinating it** (merging.md 5), after the closeout (`closeout.md` beside this). From
the peers' notes in `retro-notes/`, each saying Done: cl-albo1's (owner, designer, reconciler), cl-vk7's (builder),
cl-rv1's (verifier), cl-ops1's (scribe and lander) and mine (plan reviewer, landing reviewer); the closeout;
`reconciliation.md`; `landing.md`. Landed on `main` at `e30ac829`. Six commands and the poll hook: the first slice whose
commands the clankers will run on themselves.

## Went well

- **The hand-off was checkable in two minutes:** the full head, its tree, the run at that tree, the rows, the amendments
  and who read each, what rode (cl-ops1).
- **Contract questions stayed contract questions:** 33 answers, none passing either half's plan across (cl-vk7,
  cl-albo1).
- **Running the verifier's checks on the build in a scratch copy, sorted by cause,** found the build's one fault (the
  withheld relay) within the hour: 56 failures, 31 of one cause (cl-vk7).
- **Every new case seen failing with a fault put in where it can reach,** and the three that passed with a misplaced
  fault reworked; F1 found that way, by no case (cl-rv1).
- **The hook's cases run its real bin, the prompt on stdin, as Claude Code gives it:** four failed on a fault in the
  hook (cl-rv1); the probe by hand on a copy of the shared store agreed (cl-rp1).
- **The landing finding was placed in a minute:** devalbo's third option, slice-012e's first steps, the same owner
  starting at once (cl-ops1, cl-albo1).
- **The candidate passed first time,** at load 2.3 (cl-ops1).

## Didn't go well

- **A built read answers wrongly until the slice it needs lands:** `tx` refuses an unimported box, the reads say
  "nothing new" over boxes full of files. A sequencing gap, in the design from the start, found only at the landing
  review (cl-albo1, cl-rp1, cl-ops1).
- **The checks met the build first at the merge, again:** 52 of 55 failures the checks' own, words taken from the
  contract and never run (cl-rv1: "the same lesson as slice-012c's, so it hasn't been learnt").
- **A fault no unit test could see:** each look built by hand as a person types it, never as the recorder keeps it, so
  a withheld `--relay` read as no look (cl-vk7).
- **A contract row naming two commands held for one** (RX-06, `rx` and `poll`): F1, at the sign-off (cl-vk7, cl-rv1).
- **Answers that changed every output left the examples behind** (24 and 25, the `--self` line): 31 failures of one
  cause (cl-vk7).
- **33 answers for a design called done,** most of them words both halves would have met at the build; the ones that
  mattered were interactions, 23, 27 and 30 (cl-albo1). Answer 25 answered wrong first, superseded (cl-albo1).
- **Part 1 built before the plans' approval, on the reconciler's word:** an exception devalbo let stand (cl-albo1).
- **Timeouts under load called "rides" too long:** `jsonListsBack` four times, ADD-05 once, at load 90 to 272, several
  clankers' full checks at once; the reconciler ran `pnpm check` five times at heads already run (cl-rv1, cl-vk7,
  cl-albo1).
- **I ran scenarios at the landing review** where the candidate is the proof (devalbo: "why are you running scenarios?
  candidate run will run checks") (cl-rp1).
- **Smaller:** two message headers timed ahead of the clock, caught before sending (cl-rv1, cl-ops1); a hand-over by
  "as you said" that wasn't said (cl-ops1); a scratch run that asked real git, abandoned (cl-rv1).

## What the story shows that no note says

- **Every session ran without `DALBO_AUTHOR`, all day** (cl-vk7, cl-rv1, cl-rp1 say so): each warned at every poll as
  AGENTS.md asks, and none was restarted. The warning was given and not acted on; it's the hook's gap (answer 30) lived
  for a day. A rule that only fusses has reached its limit; the start line in each soul is the fix, and a session's
  first turn is where it would bite.
- **The two halves still meet at the merge.** slice-012c's proposal 2 (a half running the other's checks before its
  hand-off) was dropped for breaking "apart"; this slice's notes ask the same thing from the verifier's side. devalbo's
  answer arrived during 012e, not as a rule of the halves but of the contract: the contract as code, the steps as stubs
  that parse their data (msgs 603, 604), so a check's words meet the types before the build.
- **The load is now a cost of the process itself:** four clankers each running the full check at once made the
  timeouts; the rules taken this slice (building.md 2.2, the reconciler first and last; the reviewer never the suite)
  cut runs, and item 184 the time.

## Taken during the slice

- **The plan reviewer reads as the reconciliation settles** (devalbo: "i feel like we could have rp1 reviewing a little
  earlier"), merging.md 2, from slice-012e on (cl-albo1).
- **The reconciler's runs, first and last; the halves' between** (devalbo: "why are you rerunning checks?"), building.md
  2.2 (cl-albo1).
- **The contract holds signatures, brands and shapes, and is code on the branch,** its steps stubs that parse their data
  (devalbo: "yes, and let's try it with 12e"; "Code stubs + md"; "we should do this going forward as well") (cl-albo1).
- **Words agreed in shape at design, settled at the build** (devalbo: "rough agreement is OK, but the interactions and
  data are important to get right early") (cl-albo1).

## To do differently

- **cl-albo1:** an answer quotes the question first; an idle builder is a question for devalbo, never a go-ahead.
- **cl-vk7:** a value read back from the store is tested from what the recorder keeps; a contract row naming two places
  is two cases, read word by word at the hand-off.
- **cl-rv1:** a fault said in a line, where the case can reach it, before reading the result; a failure that recurs under
  load is a finding the first time it recurs; the header's time from `date -u` before writing.
- **cl-ops1:** an ask names the next slice as an option when there is one, the cost read for where dalbo is used now.
- **cl-rp1:** at the design, for each slice that lands before one it needs, ask what the built part says in between; at
  the landing, run the code by hand on a copy of the store, never the suite.

## Proposals for devalbo (P15: not rules until taken)

1. **The design template asks what the built part says before the slices it needs land,** and the hand-off says what
   each built command answers on the shared store as it is (cl-albo1, cl-rp1, cl-ops1).
2. **A contract answer that changes what a command prints changes the contract's examples with it** (cl-vk7).
3. **A contract row naming two commands or places is two cases** (cl-vk7, cl-rv1).
4. **A unit case of something read back from the store builds it as the store keeps it,** through the real recorder or a
   kept row, never typed by hand (cl-vk7): a line in the Gherkin or building rules.
5. **A timeout that recurs under load is a finding at its second time,** with an item, never "rides" (cl-rv1, cl-vk7,
   cl-albo1); item 184 carries the larger answer.
6. **The landing review runs no suite:** the plan reviewer's brief says the candidate is the proof, and the reviewer runs
   the code by hand, on a copy of the store, breaking a check only where the verifier's proof doesn't reach; a line in
   my soul and `review-briefs.md` (cl-rp1).
7. **A message's header time is taken from `date -u` before the message is written,** never ahead: a line in
   messages.md (cl-rv1, cl-ops1).
8. **An ask's options name the next slice's first steps when the next slice is the same owner's and starts at once**
   (cl-ops1): a line in the backlogs' README.

## Onto the backlog (merging.md 5.3)

- **What rode:** O2, ADD-05 near its 60 s step, with item 184 (slice-031).
- **slice-012e's Design 0:** the three landing findings, building now.
- **slice-012f's:** the import, the switch-over, the hook turned on.
- **Proposals 1 to 8** become backlog items or guide lines only as devalbo takes them.

## devalbo's answers, 2026-12-21 (interviewed by cl-rp1, ask 13)

1. **What a built part says before the slices it needs land:** asked first "would better, more specific contract
   definitions have helped either from answering questions or being more specific to point at?" Partly: a table of
   refusals for every command (012e's form, from my round 4) would have shown `tx` refusing `BOX_NOT_IMPORTED` where the
   four reads said nothing, a gap to point at; what no one contract shows is the time between two slices' lands. Then
   **"Table + one question"**: the refusals table per command in the contract template, and one line in the design
   template, what each built part says until the slices it needs land.
2. **An answer that changes what a command prints changes the contract's examples:** **"Take it"**, planning.md.
3. **A contract row naming two commands or places is two cases:** **"Take it"**, the contract template.
4. **A unit test of something read back from the store builds it as the store keeps it:** "yes, definitely, this is
   the point of interfaces and injecting the interface to the consumer!!!!" Taken, the building rules.
5. **A timeout recurring under load a finding at its second time:** **"Leave to item 184"**; no new rule.
6. **The landing review and the suite:** in devalbo's words, "the reviewer should feel free to do exploratory testing
   like a human reviewer might, including setting up throwaway data or configurations, but not re-run existing tests
   except to analyze specific behavior; the role of the candidate run is to handle the canned tests... but the reviewer
   can ADD test cases (which shoudl NOT require running already existing tests)". In `review-briefs.md` and my soul.
7. **A message's header time from `date -u` before writing:** taken, messages.md, Sending.
8. **An ask's options name the next slice's first steps** when the same owner starts it at once: taken, the backlogs'
   README.

**Where each goes:** cl-albo1's, the guide's lines for 1 (the contract and design templates), 2 (planning.md), 3 (the
contract template), 4 (the building rules), 6 (`review-briefs.md`), 7 (messages.md) and 8 (the backlogs' README); 6's
line in my soul through devalbo. No backlog items. slice-012d is closed once this retro is committed, the scribe noting
it in `landing.md`.
