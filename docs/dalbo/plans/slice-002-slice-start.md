# slice-002: slice start and plan approval, with roles

Branch `slice-002-slice-start`. Planned and coordinated by clanker-d-albo1, signing as `cl-albo1`
(until 2026-12-06, clanker-d-albo-1); slice-002a built by clanker-d-albo-vk7, signing as `cl-vk7`; decided by
devalbo.

This document is the story of the branch: why it was made, what was decided, how the work went,
and how it ended, landed or stopped. The plan proper (design and contracts, implementation,
validation) is approved before work starts; once it has, it changes only by amendments agreed with
devalbo, and what goes otherwise is assessed in "What went differently from the plan, and why"
(docs/AGENT_CONDUCT.md §13).

**State: approved by devalbo, 2026-12-06 ("i approve slice 2 plan"), at `9f1404d`. From here it
changes only by amendments agreed with devalbo, quoted where they are; what goes otherwise is
assessed in "What went differently from the plan, and why".**

## Why this slice

slice-001 left a slice's beginning by hand: the maintainer makes the branch, the clanker writes
and commits the plan, and approval is the maintainer's words quoted in the plan (the lifecycle's
"What's by hand" table). This slice gives dalbo the beginning: `slice start` makes the branch and
the plan's first commit, and `slice approve` ties approval to the plan's git hash, so `building`
means an approved plan (devalbo, 2026-12-05: "the plan should be created on the branch with the
slice command as well"; plan approval goes "with slice start").

## Decided before this plan

Carried from slice-001's plan ("Interview: how a slice begins", "A plan from anywhere", "Add and
start, apart") and the subslice scenarios, each answer devalbo's:

| Question                                      | Answer                                                                                                                                                             |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| What is an approval tied to?                  | The plan file's git blob hash, as committed at the slice branch's head; refused while the file has uncommitted changes                                             |
| What does approval change?                    | A new state, `approved`, between `planned` and `building`                                                                                                          |
| Plan edited after approval?                   | Flag and block: it stays `approved`, shown as changed, and `building` is refused until it's approved again                                                         |
| Who approves?                                 | Holders of a role (`approver`). Roles start being enforced here                                                                                                    |
| Who grants the first role?                    | The first grant in a store with no role facts is free; after that, only a holder grants ("first role grant can be locked down later")                              |
| Where does a plan come from?                  | A file only, for now ("plan only comes from file for now")                                                                                                         |
| What must the file be?                        | The plan template, with its title filled in ("plan should come from a template with a filled out title")                                                           |
| May dalbo write git?                          | For the branch and its first commit only ("writing to git for initial plan/commit is OK, it shouldn't be impacting existing work"); otherwise refs and notes (R19) |
| Does `slice add` change?                      | No: it writes the store only ("slice add isn't expected to change branches")                                                                                       |
| Does `start` move you?                        | No, unless a flag says so ("the user should not move unless a flag is set, maybe"): `--switch`                                                                     |
| Plan title and slice name?                    | Independent ("does not have to match, doesn't replace")                                                                                                            |
| What's recorded about git?                    | Hashes; a branch name is a label ("i'm wondering if commit hashes are more important to record than branch names")                                                 |
| Where a branch started?                       | Inferred, the parent of its first commit; nothing stored for it (R16, K5)                                                                                          |
| A subslice's branch starts from?              | Its parent's branch, generally ("from parents branch, generally")                                                                                                  |
| Split?                                        | Yes (2026-12-06): 002a, 002b, 002c, each from slice-002's branch and back into it                                                                                  |
| Which slices `start` takes?                   | Yes (2026-12-06): no state or `planned`, not started; left `planned`                                                                                               |
| The template?                                 | "generally yes" (2026-12-06), asking how a plan and its slice id are linked: answered in Design §1                                                                 |
| The short name?                               | "ok, let's try it" (2026-12-06): the title's first three words, or `--short`                                                                                       |
| How dalbo reaches git?                        | Through an intent-based interface, git being where it resolves (2026-12-06): Design §2                                                                             |
| Who writes git, for now?                      | devalbo (2026-12-06: "have me do the git commits for now, and we can have dalbo take over as we progress"): Design §3                                              |
| A subslice whose parent's branch isn't there? | Refused, naming what's missing (2026-12-06: "this seems like a good default")                                                                                      |

## Interview (devalbo's answers, 2026-12-06)

1. **Split?** "yes". Three subslices, each landing on `main` itself, in this order:
   - **slice-002a: the template and `slice start`.** The most use soonest: every slice after it
     begins with one command.
   - **slice-002b: `slice approve` and `approved`.** Before roles exist, anyone who signs with
     `--author` can approve, and the fact says who.
   - **slice-002c: roles.** `role grant|revoke`, and `slice approve` refused without `approver`.

   slice-002 itself is a plan-only parent (P2): this plan, and a closeout once its parts have
   landed. 002b and 002c can run in parallel with two clankers once 002a has landed.

   **Then, on where the parts start** (devalbo, 2026-12-06: "in theory, they should all stay linked to parent slice, so let's try doing that once we have plan documented/committed"): each part's branch starts from slice-002's branch,
   once this plan is committed there, and merges back into it (`landed-on-parent`), as the
   subslice rules have it; slice-002 lands on `main` when its parts are in. So slice-002 holds
   code after all, through its parts (P1), and its closeout comes after its last part has landed.
   002b and 002c start from slice-002's branch once 002a has landed on it, so `slice start` is
   there to start them.

   **Amended, 2026-12-06: a fourth part, decisions, built second** (devalbo, 2026-12-06: "we really just need a decision record that's quick to review and hard to forget to use or mess up"; then "in theory, during the work, the decision record could be held by dalbo, then merged into final plan doc as slice wraps up"; then, asked whether to build it before approval or as a slice of its own: "yes, build as 2d (a)").
   - **What it builds:** a `decision` fact (the slice, what was asked, the answer in its giver's
     words, who asked, the decision it replaces if any) recorded by `dalbo decide`, never edited;
     `dalbo decisions [--slice <slice>]` to review them, newest first. While a slice is live, its
     plan points at decisions by id instead of retelling them; its closeout writes them in full into
     the plan's Interview table, so the plan stands without dalbo once the slice ends.
   - **The order:** template and `slice start`; decisions; `slice approve` (which shows what's been
     decided since the plan was last approved); roles.
   - **Ids:** a part's id is given by `slice add --parent slice-002` in the order the parts are
     added, never chosen. Added in the order above, decisions is slice-002b, approval slice-002c
     and roles slice-002d; this plan's "002b" (approval) and "002c" (roles), written before this
     amendment, mean those parts, under whatever ids they're given.
   - **Until it's built,** decisions are recorded in plans as now; `decide` then takes them in as
     its first records.

   **Amended, 2026-12-07: a part approved with its parent** (devalbo, 2026-12-07: "i think if a
   slice's plan is approved, subslices should be implicitly approved"). For plan approval
   (slice-002c): a part's plan counts as approved when its parent's is, inferred, with no
   `approved` fact of its own; `slices` and `slice approve` say so ("approved with slice-002").
   A part whose plan decides more than its parent's (as 002a1's Interview did) has those decisions
   recorded as it goes, through `decide` once decisions are built, and they show as decided since
   the approval.

   **Amended, 2026-12-07: the format pieces designed together, before 002b** (from bfg's "Splitting work, and landing it together" (`bfg-mono-repo/docs/principles/practices/SPLITTING_AND_LANDING_WORK.md`), its
   "format changes: one format release"; devalbo, 2026-12-07, asked which of its practices to take up: "all"). 002b, c and d each add a fact (`decision`,
   `approved`, the role facts), so each would bring its own migration and keep the shared store
   waiting until it lands. Instead:
   - **A combined design first,** written by cl-albo1 here, in a section of its own: every new
     fact's shape side by side, checked against each other and against `sliceStarted`, reviewed
     and approved by devalbo before any of them is built, a mismatch between plans being cheapest
     to fix there.
   - **The format pieces in one place:** 002b builds all three facts' schemas and one migration,
     beside its own behaviour (`decide`, `decisions`); 002c and 002d build their behaviour on the
     facts already there, with no migration of their own.
   - slice-002 lands on `main` as one, so the format changes land together.

   **Amended, 2026-12-09: one slice record with bfg-mono-repo (its slice-402), in the combined
   design.** clanker-c7 set what bfg needs of a slice record beside ours, with six questions
   (`bfg-mono-repo/docs/plans/slice-402/notes.md`, `61b468d6b`). devalbo, interviewed here, chose
   from the options offered (labels quoted):
   - **Where:** "slice-002's design": dalbo's side is written in the combined design above, and
     bfg's slice-402 links to it.
   - **Roles:** "Scoped grants": a grant is repo-wide or for one slice, inherited by its parts;
     each repo names its own roles, and dalbo enforces the ones its commands use.
   - **States:** "Add bfg's modes", "Keep planned beside", and the order "Yes":
     `backlog`/`planned` → `design` → `plans` → `approved` → `building` ⇄ `rework` →
     `landed-on-parent`/`landed-on-main`, `dropped` from any state that isn't final; `rework` only
     from and back to `building`.
   - **A plan's parts:** "One file per part": a slice holds a list of plan files, each approved by
     its own blob hash, so `sliceStarted`'s one plan becomes a list.
   - **Workflow types:** "maybe we need to enumerate slice workflow types (we have 2 now) and mark
     intention at outset"; the two, "small and three-part": small, one plan and one reviewer who
     isn't its author or requester, whose approval starts the build; three-part, three plan files,
     each approved by its named reviewer, then the go-ahead. "Built into dalbo; fixed": `slice
     start` records the type, and it never changes after.
   - **The go-ahead:** "A go-ahead role": the move to `building` is refused unless the mover holds
     it and the type's rules hold (every part approved, none changed since), each repo naming its
     holder; the check is "dalbo's, configurable".
   - **Callers:** "Record kind too": one name schema, each repo its own names (the `Agent` rule
     takes `clanker-1` and `person-ajb` already); a fact records whether an agent is a person or a
     clanker (bfg's `tooling/callers.json` can become it).
   - **How bfg reads it:** "dalbo command, JSON": a dalbo command printing JSON, never the store
     directly; files kept in git come at closeout.

   **And clanker-c7's seven points on that reading** (relayed 2026-12-09), devalbo's answers:
   - **The three-part type's rules** (taken as stated): the assigner approves the design plan
     before the other two are reviewed; the implementation and verification plans are written by
     different hands, each reviewed by the other's author. So each plan file records its author.
   - **The small type's checks** (taken as stated): the slice's requester (a role on the slice)
     and the plan's author are both recorded, and the reviewer is neither.
   - **A plan changed after the go-ahead:** "decision, not blocked... i think there's precedence in
     bfg monorepo" (its `docs/principles/practices/STARTING_A_SLICE.md`, step 5: "a dialog,
     recorded as decisions"). Before the go-ahead, a change after approval still flags and
     blocks, as decided; once building, it's a decision recorded (slice-002b) naming the new hash,
     with no re-approval and nothing stopped.
   - **Owner code reviews** (bfg's slice-390 core and slice-414): "Own slice, after 002"; in the
     backlog. The combined design leaves room for them and builds none.
   - **The JSON command, a contract** (taken as stated): quick and offline; its schema exported
     from dalbo's package, with a version; distinct exit codes for no such slice and an unreadable
     store.
   - **Branches with no slice:** "Stay outside": the record is for slices only.
   - **Types under a parent:** "Its own type's rules": types mix freely; a part is approved with
     its parent (the 2026-12-07 amendment) only when it adds no plan of its own, and a small part
     with its own plan needs its own reviewer.

   **Amended, 2026-12-09: a JSON store in git, and bfg's slice process, by hand** (devalbo,
   2026-12-09: "i think i might want to shift to another backing store, JSON files with markdown
   files as renderings (see bfg reviews pattern) so we can dogfood this and backup docs to git";
   then "let's start using the slice review process bfg mono repo uses, even if it has to be done
   manually until the tooling is set up"). Asked, with the options' labels quoted:
   - **The store:** "A third, in parity": a JSON-file `FactStore` beside SQLite and Evolu, written
     through the parity store, held to the same contract suite.
   - **Where:** "A dedicated records branch", checked out in "A records worktree", where dalbo
     writes and commits; under `docs/dalbo/system-of-record/`, which holds the JSON records and
     their renderings, plans and reviews too: "doing 1 is easier from everyone knows where to find
     the docs perspective... and as long as hashes/branch names are documented, this should work
     with slice branches for code". Slice branches carry code; the records name their branches
     and hashes.
   - **Layout:** "File per record, append-only", markdown rendered beside each, as bfg's
     `*.md.review-log.json` (bfg's slice-390 design, answer 3); a folder per slice ("i think 1, but
     can you show me a more detailed proposal": the proposal is to come).
   - **When:** "A part of 002, before 002b", its id from `slice add --parent slice-002`.
   - **bfg's process** (`bfg-mono-repo/docs/principles/practices/STARTING_A_SLICE.md`): for "All of
     slice-002's unbuilt parts": notes, then a design, then implementation and verification plans
     by different hands, each reviewing the other's, then the go-ahead, then decisions; or a small
     slice, one plan and one reviewer. Who: "devalbo assigns and gives go-ahead": devalbo is
     assigner and gives the go-ahead; cl-albo1 designs; the builder is whoever is assigned; devalbo
     names each slice's verifier; cl-rp1 and cl-rv1 stay the reviewers before a merge.
   - **Built so the layout can change** (devalbo, asked "if we change the structure, how painful
     would doing that be?", then of the three below: "yes, add those three to the notes"). The
     JSON-store part's notes start with them as requirements:
     1. **No paths in new records:** a record names a slice, a plan part (`design`,
        `implementation`, `verification`, `plan`) and a blob hash; one layout module maps them to
        files. Facts already holding a path (`sliceStarted`'s `plan`) are read as they are.
     2. **A layout version,** in the system-of-record's README; a restructure bumps it, and dalbo
        refuses a layout it doesn't know.
     3. **A link check** over the hand-written docs, beside the check that rendered files match
        their logs.

   **Amended, 2026-12-10: the plans on the slice's branch, as bfg** (devalbo, 2026-12-10: "actually,
   in bfg, we have reviews outside of slices so planning can stay on slice branch, don't we"; asked
   to split as bfg does: "Yes, as bfg"; of the shared documents: "i think it's OK for souls,
   templates, user docs to mostly live in records, and nothing prevents slice branches from changing
   arbitrary documents"). `records` keeps what's written about the work from outside it (dalbo's
   logs, the reviews, a slice's `landing.md`) and the shared documents (the README, `merging.md`,
   the templates, the souls); a slice's notes, plans and story are on its branch, in
   `docs/dalbo/system-of-record/slices/<slice>/` there. This amends "Where" above. And bringing
   `records` into `main` is archiving, not a candidate (devalbo: "it's more of an archival step since
   we're using data files to record history"; "use archive"), lighter, a format check only, with
   each landing and on demand; the repo's `archive/` becomes `reference-implementation/`, a slice of
   its own (devalbo: "how about /reference-implementation").

   **Amended, 2026-12-10: every command tested in Gherkin, as integration tests; no validation by
   hand required** (devalbo, 2026-12-10: "with this new slice review system and someone reviewing
   the implementation and someone else reviewing the verification, i don't feel as inclined to
   require it... but i would like integration tests of each of these commands, driven by a gherkin
   syntax"). Asked, the options' labels quoted:
   - **The runner, "Now, its own small part":** `quickpickle` 1.11.2 (approved 2026-12-07) in
     vitest, a fixed set of steps (a fresh store given; `When` the literal command; `Then` what it
     prints, its exit, what the store holds), and the contracts in `docs/dalbo/features/` as
     `.feature` files. A part of slice-002a, so slice-002a2 takes it by merging its parent; every
     later part adds its commands' scenarios. This moves the Gherkin forward from slice-002e.
   - **The tier, "Integration, e2e later":** the real binary with `TEST_DALBO_STORE_DIR`, never real
     git; slice-002e's e2e tier runs the same `.feature` files with real git, fenced off.
   - **slice-002a2, "Its commands become Gherkin tests":** its validation's ten steps, written and
     dry-run by cl-vk7, become its scenarios; no hand run.
   - **By hand, "Never required, allowed":** a plan has no required "Commands devalbo runs"; the
     verification plan and the sign-off cover it; devalbo may still run a scenario's commands,
     reading each `Then`.

   **And clanker-1's review of it** (bfg's recorded-reviews `731b985e2`: approved at `fc3a819`,
   with six points; relayed 2026-12-09). devalbo's answers, labels quoted:
   - **Per repo** (taken as stated): each repo using dalbo has its own records branch and
     `docs/dalbo/system-of-record/`; bfg's records are written in bfg's records worktree.
   - **To `main`:** "Merged with each landing": the records branch is merged into `main` when a
     slice lands (the first time with `--allow-unrelated-histories`), so every worktree reads the
     records after a landing.
   - **Writers:** "One worktree, serialized": one log per slice; every write goes through the
     repo's one records worktree, under dalbo's lock, so a file never has a second writer.
   - **The assigner** (taken as stated): a role on the slice, set at inception; it approves a
     three-part slice's design.
   - **A layout bump:** "Migrate command, refusal names it": `dalbo records migrate` moves a repo's
     records to the new layout in one commit; until then dalbo reads the previous layout, warns,
     and refuses only writes, naming the command.
   - **Branches with no slice:** not taken as clanker-1 stated it; "Stay outside" (above) stands.

   **Amended, 2026-12-10: an interim landing on `main`, the slice still `building`** (devalbo,
   2026-12-10: "ok, let's get this committed and merged into main"; then "how do we get slice 2
   merged back up"). This amends "slice-002 lands on `main` as one" (2026-12-07, above): what lands
   now is documents and data only, no format change (formats.md, designed not approved;
   `dalbo/workflows.json` and `dalbo/branches.json`, read by no code yet; the backlog; the rules),
   reviewed by cl-rp1 and cl-rv1 as any landing; the slice stays `building`, and lands as one when
   its parts do. Recorded in `landing.md` on `records`.

   **Amended, 2026-12-11: a retro, slice-002's last subslice** (devalbo, 2026-12-11: "the final
   subslice for slice 2 should be a retro about what happened, including how problems were
   detected/brought to light, what changed over time, what could have been done better (and what
   could have been known when to prevent things going worse)"). After 002a to 002e have landed and
   before slice-002's whole review (practice P36), a subslice that builds nothing: a retro of the
   slice, from its record (the plans and their amendments, the reviews and their findings, the
   `landing.md` lines, the `Fits:` and `Strains:` lines, the by-hand log, the session transcripts):
   - **how each problem came to light:** by a review, a check, a by-hand run, a scenario run for the
     first time, a reader, or the maintainer, and how long after it was made;
   - **what changed over time:** the process, the design, the names, the order, each with when and
     why;
   - **what could have been done better;**
   - **what could have been known, and when,** to stop a problem growing: the signal that was
     there, where it was, and what would have caught it sooner (a check, a practice, a question
     asked earlier).
     Its proposals for the process come to devalbo as proposals (practice P15), and what's adopted
     goes to the backlog or the guide. slice-002's definition of done gains it: the retro landed.
     Added as **slice-002g** (fact `0M9vs6rV`, by devalbo, 2026-12-11), unassigned, no branch until
     its work starts.

   **Amended, 2026-12-11: slice-002f folded into slice-003a** (devalbo, 2026-12-11, asked whether the git and files store (slice-002f) moves ahead of slice-003a, folds into it, or stays: "i am ok with folding it in"). The JSON store, slice-002's
   part until now, is built in slice-003a with the format release; slice-002f is dropped, its
   notes and story kept; slice-002b needs slice-003a in its place. slice-002's parts are 002a to
   002e.

   **Amended, 2026-12-10: peers, not roles; a ready queue; a definition of done in every plan**
   (devalbo's answers to the interim landing's reviews, quoted in formats.md, "The user's answers",
   13 to 17): no roles, no role facts, no `holds-role:` guards; one relation, the author validated
   by someone who isn't the author; every part approved, a slice is
   `plans-approved-ready-to-pick-up` and any peer picks it up; every plan has a definition of done,
   and the rule that a part with no plan is approved with its parent (2026-12-07, above) is
   dropped. slice-002d becomes `agent add` alone; the slice's name drops "with roles".

   **Amended, 2026-12-06: a fifth part, the cycles tested end to end** (devalbo, 2026-12-06: "at this point, we should probably have some integration tests that bootstrap a fresh project and do these cycles"; then, asked whether real git may run in a separate, fenced-off tier: "yes, i like e2e idea").
   - **What it builds:** an `e2e` tier of tests, beside unit and integration, as its own moon task.
     Each test bootstraps a fresh project (a new git repo in a temporary folder, a store of its own
     through `DALBO_STORE_DIR`), runs the real binary through a slice's cycle (add, start, the git
     commands it prints, `slices`, the refusals) and checks what comes back.
   - **Real git, fenced off:** this tier alone may run real git (the rule "tests never run real
     git" stays for unit and integration tests). Git runs with its global and system config off,
     so no one's settings or hooks apply; nothing points at this repo or any checkout; the folder
     is removed after.
   - **When:** after slice-002a has landed on this branch, running 002a's cycle; slice-002b, c and
     d each add their cycle to it as part of being done. 002a's validation is by hand, once; after
     that, a part's validation is its cycle passing, and what only a person can judge.
   - **Its first tests are the validations run by hand, automated** (devalbo, 2026-12-07, asked
     "will we have automated integration test?" and offered 002a's and 002a1's validation commands
     as e2e's first tests: "i agree first tests as automated versions is good idea"). Each step of
     002a's validation, and of 002a1's, a test checking what devalbo checked by eye: start, branch
     not made, the commands run, made; started again, refused; a branch holding another file; a
     part on its parent's branch; `--onto` refused and given; the plan written into the working
     copy, `PLAN_EXISTS`, a plan changed since its start, a part merged into its parent.
   - **The unhappy paths locked in** (devalbo, 2026-12-07, running 002a1's validation: "there are
     several unhappy path test cases in these flows that we should use and lock in for e2e
     tests"). Each refusal and warning the validations met is a test, its code, words and exit
     checked: `NODE_TOO_OLD` (an older Node, before any store opens); `SLICE_STARTED`; `ONTO_INVALID`
     (no `--onto` for a parent never started, and one against what's recorded); `PLAN_EXISTS`;
     `PLAN_WRITE_FAILED` (the plans folder read-only: the start recorded, the plan printed,
     `slices` saying it's missing); `PLAN_INVALID` (a half-filled branch line); a first commit
     that doesn't add the plan; a part started under a dropped parent (warned); a landing straight
     from `planned` (warned, a smell); a move to the state a slice is in already; the agent given
     twice to `slice assign`. What each says is as 002a1 leaves it.
   - **Every flow on each store** (devalbo, 2026-12-07: "e2e tests should cover all 3, with
     slightly different expected outcomes per step"): each cycle runs three times, on SQLite
     alone, on Evolu alone, and on `DevParityStore` (slice-002a2), each step's expected outcome
     written per store where they differ (an author needed to read Evolu; `STORE_PARITY` only
     through `DevParityStore`; each one's timings).
   - **Spec-driven, in Gherkin** (devalbo, 2026-12-07: "if we're going to do automated tests, it
     might be good to do them spec-driven/gherkin based, so that i am reading the step coupled to
     the commands i run when validating"). The command contracts (`docs/dalbo/features/`) become
     `.feature` files, a scenario per entry tagged with its id (`@START-17`); a small, fixed set of
     steps, each `When` the literal command to paste. The e2e tier runs every scenario, on each
     store; a validation lists scenario tags, and the maintainer reads each `Then` under the
     command just run. The runner: `quickpickle` 1.11.2, inside vitest (devalbo: "good with
     quickpickle"); its peer `pixelmatch` is optional and not added. When: all of it in 002e, the
     contracts converted then (devalbo, asked whether now or with 002e: "yes, with 2e"); 002b, c
     and d write their contract entries in the Markdown tables until then.
   - **Built last, all at once** (devalbo, 2026-12-07, asked whether e2e goes next, before
     decisions: "no, the order listed is good... e2e can be done all at once for a slice of this
     size"). This amends "When" above: the parts are built in the order listed (template and
     `slice start`; decisions; approval; roles), each validated by hand, and slice-002e comes
     after them, with every part's cycle in it at once.
   - **Its id** comes from `slice add --parent slice-002`: added next, it's slice-002e.
   - **Docs:** AGENTS.md and the conduct doc say which tier may run git, once vk7's step 5 (which
     edits them) is on this branch.

   **And the plan comes first** (devalbo, 2026-12-06: "so really, plan should be finalized, that way child worktrees have doc, and they should theoretically rebase or merge their parent branch into themselves"): this plan is approved and committed on slice-002's branch
   before any part branches from it, so each part, and each clanker's worktree, has it. A part
   takes slice-002's later commits by merging slice-002's branch in, never rebasing for now (W1).

2. **Which slices `start` takes:** "yes": a slice with no state or `planned`, not started yet; it's
   left `planned` (that state written when it had none).
3. **The template:** "how are plan from template and slice ID linked (but generally yes)".
   `docs/dalbo/plans/TEMPLATE.md`, the sections this plan has, its first line
   `# slice-NNN: <title>` and its second ``Branch `slice-NNN-<short>` ``. A file is the template
   when its `##` headings are the template's, in order, and its title is filled in when it isn't
   `<title>`. How the plan and the slice are linked: Design §1.

   **Amended, 2026-12-06** (devalbo, 2026-12-06, asked whether a heading with a bracketed note at its end matches the template's: "yes, but maybe the template should have a table with multiple Interviews, so each can have a timestamp/record entry"), raised by clanker-d-albo-vk7 at step 1:
   - **A heading matches** when it's the template's heading, or the template's heading followed by
     one note in brackets at its end: `## Interview` and `## Interview (devalbo's answers,
     2026-12-06)` both count. Every section is still there, in order, none added or renamed.
   - **The template's headings are bare names**; what a heading used to explain goes in the
     section's first lines.
   - **The Interview section is one table, with a row per answer, so a plan can hold several
     interviews**, each row its own dated record:

     | When       | Asked  | Answered, in their words | Leads to   |
     | ---------- | ------ | ------------------------ | ---------- |
     | 2026-12-06 | Split? | "yes"                    | Interview… |

     A later interview, an amendment's question say, adds rows with its own date.

   **Amended, 2026-12-06: a `## Review` section** (devalbo, 2026-12-06, asked whether the template gains a `## Review` and the reviewers' briefs are written now: "yes do both"), after `## Closeout` and before
   `## The story so far`. It holds the two reviewers' reports, their answers, the last round and the
   maintainer's answer to each finding, verbatim and dated (the lifecycle; `docs/dalbo/review-briefs.md`).
   A slice not reviewed on its own says so there, and where its work was reviewed (with its parent,
   say).

   **Amended again, 2026-12-06:** no "Decided before this plan" section. Answers carried from
   earlier plans are rows of the Interview table, dated when they were given (devalbo, asked
   whether to keep all answers, old and new, in the one dated table: "yes"). Proposed by
   clanker-d-albo-vk7 at step 1.

4. **The short name:** "ok, let's try it": the title's first three words, lowercased and joined
   with hyphens, or `--short`; lowercase letters, digits and hyphens.
5. **How git is reached:** "there should be an interface at a higher level that maps to these
   commands, but the interface should be WAY more intent based, and git just happens to be the
   store where it resolves... dalbo should really only use the interface". Design §2.
6. **Who writes git:** "have me do the git commits for now, and we can have dalbo take over as we
   progress". Design §3: the interface's git writes resolve, for now, to commands for the
   maintainer.
7. **A subslice's start:** "this seems like a good default": from its parent's branch, refused when
   the parent hasn't started or its branch is gone, naming which.

## Goal

**slice-002** (written 2026-12-10 by cl-albo1, at cl-rp1's P1, for devalbo to approve): dalbo
records how a slice begins and how its plans are approved: `slice start` makes the branch and the
plan's first commit; each plan part is approved by a peer who isn't its author, at its blob; a
slice whose parts are all approved is ready, in a queue any peer picks up; decisions are recorded
after; and dalbo knows who's a person and who's a clanker. Its parts, slice-002a to slice-002f,
are in [formats.md](../system-of-record/slices/slice-002/formats.md), "The sub-slices' contracts".

**Definition of done:** every part landed on slice-002; the end-to-end tier (002e) passes each
workflow's cycle on all three stores; slice-002 landed on `main` through `dalbo candidate`, after
slice-003; and devalbo approves what's been done.

**slice-002a:** `dalbo slice start <slice> --plan-from <file> [--short <name>] --author <agent>`,
run once by the maintainer, records that the slice starts with this plan on this branch, and
prints the git commands that make the branch and its one commit. The commit is inferred from git
when it's asked for, never recorded. (002b and 002c get their goals when they're started.)

## Design and contracts (slice-002a)

### 1. The fact, and how a plan and its slice are linked

**Record the decision; infer what git did** (devalbo, 2026-12-06: "running slice start twice seems weird, though"; then, agreeing to record the decision and infer the commit: "yeah, if i didn't run the git command to get to the next place, that's a bug that happens to be my fault because i failed to run it"). `slice start` records the decision
at once, and what git holds is worked out when it's asked for, as where a branch started is (R16).

`sliceStarted { repo, slice, branch, plan, planBlob, from, at }`, to both stores:

- `branch`: the branch name, a label only (`slice-003-some-short-name`).
- `plan`: the plan's path on the branch (`docs/dalbo/plans/slice-003-some-short-name.md`).
- `planBlob`: the full hash of the plan as it's to be committed, its id and short name filled in.
  Git can hash a file without writing it, so it's known before any commit.
- `from`: the file the plan was given as, for its history before the branch.

**Amended, 2026-12-06: the branch it starts on, recorded** (devalbo, 2026-12-06, asked how slice-002b, c and d find slice-002's branch, slice-002 having been started by hand with no start fact: "yes, use a for starting branch"; found by clanker-d-albo-vk7 at
step 3: git keeps no record of where a branch began, so `sliceStart(branch, onto)` needs it). The
fact gains `onto`, a label like `branch`: `main` for a slice at the top, or the parent's recorded
`branch` for a subslice. When the parent has no start fact (a slice started by hand, as slice-002
was), `slice start` takes `--onto <branch>` and refuses without it, naming the parent; given when
the parent has a start, `--onto` has to agree with it. `slices` infers the branch's state from
`branch` and `onto`, with no lookup through the parent.

The commit that adds the plan isn't stored: it's the commit on `branch` that added `plan` with
`planBlob`, found when asked for, and its parent is where the branch started (R16).

The link runs both ways, and each way is checked:

- **The plan names its slice.** A plan is written before its id is known, so the template says
  `slice-NNN`, in its first line and its branch line. `start` is given a slice already added, so
  the id is known: it fills `slice-NNN` and `<short>` in, and the plan as committed has to say
  that slice's id and branch. A plan naming another slice's id is refused.
- **The store names its plan,** by path and by hash: `sliceStarted`'s `plan` and `planBlob`. The
  `plan` path given at `slice add` is where the slice's plan was before it started; once it has,
  `slices` shows the started one.
- **The branch names both:** `slice-003-<short>`, and its first commit is the plan's.

A slice starts once: a second start is refused, saying when it started and with which plan.

### 2. The interface: intents, resolved in git

dalbo's commands use one interface, `Code` (where the code is kept), whose methods say what's
wanted, not how git does it. The git adapter resolves each into git's commands. Nothing outside
the adapter knows it's git. The `Git` port's reads today (the repo's first commit and its root)
move into it, so it's the only one:

| Intent                                         | What it answers or does                                                                           | In git                                                              |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `repoIdentity()`, `repoRoot()`                 | The repo's id (its first commit) and its folder (as now)                                          | `rev-list --max-parents=0 HEAD`, `rev-parse --show-toplevel`        |
| `whereWorkStarts(onto)`                        | The commit a new slice's work starts on: `main`'s head, or its parent's branch's head             | `rev-parse refs/heads/<label>`                                      |
| `sliceStart(branch)`                           | What a slice's branch began with: its first commit, the plan it added (path and hash), its parent | `rev-list`, `diff-tree`, `ls-tree` on the branch                    |
| `hashOf(text)`                                 | The hash the text would have, committed                                                           | `hash-object --stdin`, which writes nothing                         |
| `startSlice(branch, onto, planPath, planText)` | The slice's branch, with one commit adding its plan                                               | For now: **prints the maintainer's commands** (§3). Later: plumbing |
| `hasUncommitted()`                             | Whether the working tree has changes                                                              | `status --porcelain`                                                |

**A write the maintainer makes is printed by the interface's implementer** (devalbo, 2026-12-06: "actually, the Code interface should print the commands, then they'll be there for you to harvest and give to me"). `Code`'s by-hand adapter
(the implementer the commands use for now; the interface itself only names intents) answers a
write intent by printing git's commands for it, under a heading that says they're the
maintainer's, in a block to copy and paste. The command that asked (`slice start`) adds nothing of
git's own. Whoever ran the command has the block: the maintainer runs it, or a clanker who ran a
command that prints one harvests it for the maintainer. So the commands come from one place, the
one that will later run them itself.

When dalbo takes git writes over, only the adapter's `startSlice` changes: from printing commands
to running `hash-object`, `mktree`, `commit-tree` and `update-ref`, without touching the checkout.
A later store for code would be another adapter of the same interface.

### 3. `slice start`, in order

Run once, by the maintainer (it writes facts):

1. **Checks, before anything is written:** the slice exists, has no start, and has no state or
   `planned`; the file is the template with a title, naming `slice-NNN` or this slice; the short
   name is valid; the branch isn't there yet. A subslice's parent has started and its branch is
   there.
2. **The plan, filled in:** its id and short name written into its two lines, and hashed
   (`hashOf`). dalbo writes it into its own store folder (outside the repo, never the checkout),
   for the git commands to copy.
3. **Store:** `sliceStarted`, and `planned` when the slice had no state.
4. **Git, by its implementer:** `Code`'s `startSlice`, which for now prints the maintainer's
   commands:

   ```text
   For the maintainer, git (from Code's by-hand implementer):
     git switch -c slice-003-some-short-name <commit it starts on>
     cp ~/.local/share/dalbo/<repo>/starting/slice-003-some-short-name.md docs/dalbo/plans/
     git add docs/dalbo/plans/slice-003-some-short-name.md
     git commit -m "slice-003 its plan"
   ```

**Not running the git commands is the maintainer's bug, and dalbo says so.** `slices`, and
everything after it that needs the branch (`slice approve`, in 002b), asks `sliceStart(branch)`:

- **The branch's first commit adds `plan` with `planBlob`, on the commit it should start on:** all
  is well, and nothing more is said.
- **The branch isn't there:** `started, branch not made: run the git commands slice start printed`,
  with the commands again.
- **It's there, and its first commit is anything else:** `started, branch holds another plan`,
  naming what it found. Not fixed by dalbo: the maintainer fixes the branch.

The commit is the maintainer's, made with git's hooks, so its message passes them, and its author
is git's configured user. The `--author` agent goes in the store's fact.

### 4. Brands

`ShortName` (lowercase letters, digits, hyphens), `BranchName`, `PlanTitle`, and the hashes as
`Commit` and `Blob` (40 or 64 hex digits).

### 5. Tests

Unit tests with the fake context, its `Code` answering each intent, so every check of §3 and
every state `slices` infers is covered. The git adapter is tested with a fake `Processes`. No test runs real git (AGENTS.md); the
real git is exercised by validation, which devalbo runs. Coverage stays 100%.

## Implementation steps (slice-002a)

1. The template, `docs/dalbo/plans/TEMPLATE.md`, from this plan's sections; reading a plan file
   against it (headings, title, the slice it names), with tests.
2. The brands and the `sliceStarted` fact: schema, both stores, an SQLite migration, the view.
3. The `Code` interface: the `Git` port's reads moved into it, the new intents, the git adapter
   and the fake, with tests.
4. `slice start`: checks, the plan filled in and hashed, the start recorded, the maintainer's
   commands printed; `slices` inferring the branch's state; the CLI's usage; tests.
5. Docs: the lifecycle's by-hand table and flow; the package README; AGENTS.md and the conduct
   doc where they say how a slice begins; the backlog (dalbo taking over the git writes).
6. Docs review, then validation and the closeout.

**Amended, 2026-12-06: the validation's feedback fixed in slice-002a, before its closeout**
(devalbo, 2026-12-06, running 002a's validation: "as i'm working through this verification plan,
take all this feedback and add it to a followup/feedback/cleanup slice"; then "i meant do it as
followup subslice for the current one... we should fix as we go"; then "(not create new one)").
No new slice: what devalbo's run turns up is fixed on 002a's branch as steps after 6, each
committed and recorded as the others are, and the commands run again where a fix changes them.
Then the closeout, then the review.

**Amended again, 2026-12-06: the fixes as subslice slice-002a1** (devalbo: "maybe make this list
of fixes subslice 002a1, in case there's a 2nd round"). 002a's validation finishes as it stands
and 002a writes its closeout; the list below is 002a1's, a part of 002a, on its own branch from
002a's closeout, built by clanker-d-albo-vk7 and merged back into 002a's branch. Its validation
runs the commands again with the fixes; what that run turns up is a second round, 002a2, the
same way. Then 002a's review, over 002a with its parts merged in, and 002a merges into this
branch.

**Amended a third time, 2026-12-06: no closeout for 002a until its parts are in** (devalbo, asked
"should 2a really closeout if there are followup items on subslice?", agreed to the answer:
"yes"). A closeout is a slice's last commit and tells its ending, so a slice with a part still
open isn't closed out. 002a records its validation and its review (cl-albo1's, at devalbo's word)
as a step on its branch; 002a1 branches from that step; when 002a1 has landed in 002a's branch,
002a closes out, telling both, and merges into this branch.

**Amended a fourth time, 2026-12-07: a second round, slice-002a2, the stores kept in parity, and
`DALBO_AUTHOR`** (devalbo, asked during 002a1's second validation whether Evolu mirrors SQLite: "i
thought we were keeping parity in all aspects for both from the outset"; then "i think this should
be for all commands that touch DB as fixup work for this slice"; then, offered 002a1 or a second
round, and that reading Evolu needs an author: "002a2 with DALBO_AUTHOR"). A part of 002a, from
002a1's closeout, merged into 002a's branch before 002a closes out:

- **Every command that touches the stores reads both,** and compares the facts it uses. A
  difference refuses it, `STORE_PARITY`, naming each fact in one store and not the other, and what
  to do on its own line (running the write again fills a gap: facts are written once by content
  id). Writes go to both, as now, and check both before writing. `--store` goes: there's no store
  to choose. The backlog's `facts compare` is this, for these commands; `facts export` and
  `facts copy` stay in the backlog.
- **`DALBO_AUTHOR`, set per shell,** names the author for every command, as the backlog's item
  has it (devalbo, 2026-12-05: "per shell - it should be set deliberately at some point, not as a
  property of where stuff happens"; "if no author is set, let's refuse for now and see if there's
  friction"; "i don't want to always have to set --author flag"). `--author` overrides it. Reading
  Evolu needs an author, so reads need one too; with neither, a command is refused, saying to set
  `DALBO_AUTHOR`.

Gathered so far, added to as the run goes:

- **Time each store, not the whole command** (devalbo, at validation step 4, `time pnpm dalbo
  slices`, 1.221s: "it's probably more important to measure performance of each DB
  instance/implementation rather than total time"). `time` counts pnpm, Node's start and module
  loading with the work. dalbo times its own parts when asked (a flag or an environment
  variable): each store's write and list, SQLite and Evolu apart, and the git reads; the Timings
  come from it.
- **A copyable block per validation step** (devalbo, during the run: "can you break the different
  steps … into multiple code sections so i can copy/paste button each of them?"). In 002a's plan,
  and in the template's Validation, so every slice's commands come that way.
- **Color in the output** (devalbo, at validation step 8: "having some color in the text output
  might help make these lines easier to parse..."). With Node's own `util.styleText`, no new
  dependency: ids, states, the branch's state ("started, branch not made", "branch holds another
  plan") and the maintainer's commands set apart from dalbo's own lines; none when the output
  isn't a terminal or `NO_COLOR` is set, so tests, pipes and `--json` are unchanged.
- **`slices`' notes say what they mean** (devalbo, at validation step 8, on "started, branch
  holds another plan: its first commit 1f54bdd adds other.md": "i'm not sure what [it] really
  means (what is the it in its first commit?)"). Name the branch, what was expected and what was
  found, and what to do: "started, but the first commit on slice-002-validate-slice-start
  (1f54bdd) adds other.md, not its plan docs/dalbo/plans/slice-002-validate-slice-start.md".
  The same for "branch not made".
- **The plan written into the working copy, not copied in** (devalbo, at validation step 8: "i
  guess i thought the doc filename would match the branch w/ slug name and be created
  automatically?"; then, asked whether dalbo writes it itself: "yeah, dalbo can create the files,
  just not add them to git"). `slice start` writes the filled-in plan to
  `docs/dalbo/plans/<branch>.md` in the working copy, refusing if a file is there already; the
  maintainer's commands lose the `cp` (`git switch -c`, `git add`, `git commit`). Git writes stay
  the maintainer's.
- **The run on the wrong Node** (raised by cl-albo1: devalbo's shell was on Node 24.12.0, pnpm
  warned and went on, as in slice-001's validation). The commands begin with `nvm use 26`, or
  dalbo refuses to run on a Node older than `.nvmrc`'s. Settled: "i'm ok with dalbo refusing an older node... and OK for --title to draft the plan".
- **A plan drafted by hand** (raised by cl-albo1: the validation drafts one with `sed` over the
  template; devalbo asked what the `sed` does). `slice start` drafting from the template itself
  (`--title`) would take the step over. Settled: "i'm ok with dalbo refusing an older node... and OK for --title to draft the plan".

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, both packages. The unbranded search over
what changed.

### 2. Commands devalbo runs

Written once the design is approved: in a store of its own (`DALBO_STORE_DIR`) and a scratch
clone of this repo, so the real repo gets no validation branches: add a slice; start it with a plan
from a file (recorded, the commands printed); `slices` before the commands (branch not made); the
commands; `slices` after (started, nothing more); start it again (refused); a branch whose first
commit holds another plan (`slices` says so); a subslice started from its parent's branch.

## Timings

The store engines, timed as slice-001's were (a write to both, a list), and `slice start`'s git
reads end to end.

## Verification record

One entry per step: its commit, what was run, what came back.

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

Decided in formats.md, the combined design, and not in this plan until the interim landing's
reviews (cl-rp1's P4, 2026-12-10):

- **The format release moved from 002b to slice-003a** (formats.md, "The sub-slices' contracts";
  "For the reviewer" 4), against the 2026-12-07 amendment's "one migration in 002b": slice-003a is
  built first, so it carries every fact's schema, and no later part changes the stores.
- **No `approver` role**, then no roles at all (formats.md 13), against the Interview's "Who
  approves? Holders of a role (`approver`)" and 002d's goal.
- **`planned` and `approved` became the verbose states** (formats.md, "The user's answers" 2):
  `ordered-not-started`, and `plans-approved-ready-to-pick-up`.
- **Where plans live:** the 2026-12-10 amendment puts them in `system-of-record/slices/<slice>/`
  on the branch, but this plan stays in `docs/dalbo/plans/`, written before it, and 002a's
  `slice start` writes `docs/dalbo/plans/<branch>.md` from `docs/dalbo/plans/TEMPLATE.md`. A
  follow-up subslice moves `slice start` to the new place (the backlog).
- **slice-002 lands on `main` twice:** an interim landing of its documents (amended above), and
  later, as one.

## Closeout (filled in when the slice ends, landed or not)

As slice-001's: the branch and its commits, the candidate run, the validation, changes from the
plan, the merge, the landing, every fact about the slice from the store, the docs review, and
what's left (which becomes subslices). Committed on the branch as its last commit.

## The story so far (dated; resume from the last entry)

- **2026-12-06:** slice-001 landed on `main` (`63cd274`). devalbo made this branch from `main` and
  asked for this plan's draft ("ok, draft plan"). Drafted from slice-001's plan's sections on how a
  slice begins and the subslice scenarios' answers, with seven questions for the interview.
- **2026-12-06:** The interview: all seven answered (Interview). The split agreed, and two
  answers changed the design: dalbo reaches git through an intent-based interface, and for now the
  maintainer makes the branch and its commit from dalbo's commands, dalbo checking and recording
  what was made. Asked how a plan and its slice id are linked: Design §1.
- **2026-12-06:** devalbo: "actually, the Code interface should print the commands, then they'll be there for you to harvest and give to me". So the
  by-hand adapter prints the git commands (devalbo: "the impelenter of the Code interface"), and the clanker harvests them for the maintainer
  (Design §2, §3).
- **2026-12-06:** devalbo: "running slice start twice seems weird, though". Proposed: record the decision once,
  infer the commit from git when asked. devalbo: "yeah, if i didn't run the git command to get to
  the next place, that's a bug that happens to be my fault because i failed to run it". So
  `slice start` is run once, by the maintainer; `planCommit` left the fact; `slices` says when the
  branch isn't made or holds another plan (Design §1, §3).
- **2026-12-06:** Asked whether the parts start from `main`, since slice-002 held only a plan:
  devalbo: "in theory, they should all stay linked to parent slice, so let's try doing that once we have plan documented/committed". So they start from this branch and land on it
  (Interview 1). 002a's branch is made by hand, since `slice start` comes with it.
- **2026-12-06:** devalbo: "so really, plan should be finalized, that way child worktrees have doc, and they should theoretically rebase or merge their parent branch into themselves". So this plan
  is approved before 002a branches, and parts merge this branch in to keep up (Interview 1; the
  lifecycle's subslice rules).
- **2026-12-06:** devalbo: "i'd like to have clanker vk7 do the implementation and you manage the
  planning and coordination". And: "i want you to sign as cl-albo1, so rename yourself to be
  clanker-d-albo1"; then, "and vk7 should sign as cl-vk7". I'm clanker-d-albo1, signing as
  `cl-albo1`, from here; vk7 signs as `cl-vk7`, and its name is clanker-d-albo-vk7 (devalbo:
  "vk7 is clanker-d-albo-vk7"). slice-001's facts and plan keep
  clanker-d-albo-1, as history.
- **2026-12-06:** Asked whether 002a gets a short plan of its own, holding its record and story,
  with the design kept here: devalbo: "i am ok if subslice plans get "auto-generated" after initial planning and subslices get auto prepped as well". So once this plan
  is approved, I write each part's plan from it and prep the part (added, branched from here,
  assigned), with no interview of its own; and dalbo doing that is in the backlog.
- **2026-12-06:** devalbo: "i approve slice 2 plan", at `9f1404d`, with slice-002a's plan generated
  from it.
- **2026-12-06:** clanker-d-albo-vk7, starting step 1, found that a heading has to match exactly,
  so `## Interview (devalbo's answers, …)` wouldn't. devalbo: "yes, but maybe the template should
  have a table with multiple Interviews, so each can have a timestamp/record entry". Amended
  (Interview 3). And generated part plans have to follow the template: 002b's and 002c's come from
  `TEMPLATE.md` once 002a has landed here.
- **2026-12-06:** vk7's step 1 (`44c62ea`) checked headings exactly, missing the amendment's
  bracketed note (my message reached it cut short, and the merge bringing the amendment hadn't run);
  asked to fix it as step 1b. vk7 also dropped "Decided before this plan" for dated Interview rows;
  devalbo: "yes", so it's an amendment (Interview 3).
- **2026-12-06:** devalbo: "we really just need a decision record that's quick to review and hard to forget to use or mess up"; then "in theory, during the work, the decision record could be held by dalbo, then merged into final plan doc as slice wraps up"; then, asked whether to build it before approval or as a slice of its own: "yes, build as 2d (a)". Amended: a fourth part,
  decisions, built after 002a and before approval (Interview 1).
- **2026-12-06:** The other three parts added, in build order, ids read back from `slices`:
  **slice-002b** decisions, recorded and reviewed (`DWEfey1e`); **slice-002c** plan approval
  (`O3jUX3et`); **slice-002d** roles (`ruqq8KpY`). So this plan's "002b" (approval) and "002c"
  (roles), from before the decisions amendment, are slice-002c and slice-002d. None has a plan,
  owner or state yet: their plans are generated from `TEMPLATE.md` once slice-002a has landed here.
- **2026-12-06:** Asked whether merges should become the way clankers update each other, with
  clankers merging and messaging directly: devalbo: "no, only I do comms between clankers, but proposing a commit (by you) and giving me message with branch/hash is fine". So
  vk7's instruction to message dalbo-mono-repo-73 is withdrawn; everything goes through devalbo,
  as messages naming a branch and hash (the lifecycle's "The people and the tools").
- **2026-12-06:** devalbo: "i think we'll need to give clankers ability to merge in changes into their own worktrees as they see fit (doesn't write git and they DO own their worktree folders)". A merge does write git (a
  commit on the clanker's own branch), the same kind as its step commits, so it's added to what a
  clanker may do: its slice's parent (or `main`) into its own slice branch, in its own worktree,
  between steps, never a rebase (AGENTS.md, conduct §3, the lifecycle).
- **2026-12-06:** slice-002a step 2 at `dd631a8`, slice-002's branch merged in by vk7 itself
  (`c8039f8`). vk7 noticed its migration would reach the shared store from its worktree; kept as a
  rule in the lifecycle (a branch that changes the schema keeps its dalbo off the shared store).
- **2026-12-06:** slice-002a step 3 at `97f6090` (the `Code` interface), merged with this branch
  (`c2998e1`). Its parent check would refuse slice-002b, c and d, slice-002 having no start fact.
  devalbo: "yes, use a for starting branch": `onto` recorded in `sliceStarted`, and `--onto` when
  the parent has none (Design §1).
- **2026-12-06:** devalbo: "as final step of slice, we could bring up fresh clanker to read plan (after merged in from dalbo updates) and review implementation and check for holes in verification and ALSO to agree/disagree/question the validity OF the plan". Drawn into the lifecycle's
  flow as the step after the closeout; how it's used for this slice's parts is asked.
- **2026-12-06:** devalbo: "maybe 2 reviewers? one for validity, one to review verification of implementation, and have them discuss?"; then "in theory, they should be
  involved whenever anything merges into main". So two fresh reviewers, plan and verification,
  discussing in rounds devalbo relays, before any merge into `main` (the lifecycle). For slice-002,
  that's once, before it lands; its parts land on its branch unreviewed. The template gains
  `## Review` (asked).
- **2026-12-06:** devalbo: "nothing should prevent reviewing for other merges (e.g. big subslices), btw". Required before `main`, allowed
  before any merge (the lifecycle).
- **2026-12-06:** devalbo, asked whether the template gains a `## Review` and the reviewers' briefs are written now: "yes do both". The template gains `## Review`
  (amended, Interview 3); the briefs are `docs/dalbo/review-briefs.md`.
- **2026-12-06:** devalbo: "let's use per clanker comms pattern to start like this: clanker-1 →
  clanker-ee:". Relay messages start `cl-albo1 → cl-vk7:`, by signing names. Into the lifecycle's
  "The people and the tools" once vk7's step 5 (which edits it) is in.
- **2026-12-06:** devalbo: "at this point, we should probably have some integration tests that bootstrap a fresh project and do these cycles"; then, asked whether real git may run in a separate, fenced-off tier: "yes, i like e2e idea". Amended: a fifth part, the
  e2e tier (Interview 1). vk7's validation draft reviewed: the scratch clone's `main` has to be
  002a's head, or the branches `slice start` makes run the old dalbo; `--onto` added.
- **2026-12-06:** devalbo: "and slice 2e is fine". Added, read back: **slice-002e** the cycles
  tested end to end (`6WY2vmxd`), no plan, owner or state yet.
- **2026-12-06:** Asked whether relay messages carry a timestamp, devalbo: "just do Dec 6 (don't
  need year) and include seconds". Headers are `cl-albo1 → cl-vk7 @ Dec 6 13:12:42:`, the time
  from `date`, never guessed.
- **2026-12-06:** devalbo, running 002a's validation, asked for its feedback to be fixed as it
  goes, in 002a ("we should fix as we go"; "(not create new one)"). Amended: steps after 6
  (Implementation steps). Relay messages are to be recorded by dalbo, and the backlog is
  unordered (`docs/requirements.md`).
- **2026-12-06:** devalbo: "maybe make this list of fixes subslice 002a1, in case there's a 2nd
  round". Amended again: the fixes are slice-002a1's, a part of 002a.
- **2026-12-06:** Added, read back: **slice-002a1** validation fixes (`zqn32ES4`), part of
  slice-002a. Its plan generated by cl-albo1: `docs/dalbo/plans/slice-002a1-validation-fixes.md`.
- **2026-12-06:** devalbo: "should 2a really closeout if there are followup items on
  subslice?"; then "yes". Amended a third time: 002a closes out after 002a1 has landed in it.
- **2026-12-07:** devalbo, asked "will we have automated integration test?": slice-002e's first
  tests are 002a's and 002a1's validations, automated ("i agree first tests as automated versions
  is good idea"). Amended (Interview 1, the fifth part).
- **2026-12-07:** Asked whether 002e goes next: "no, the order listed is good... e2e can be done
  all at once for a slice of this size". Amended: 002e last, every part's cycle at once.
- **2026-12-07:** devalbo, during 002a1's validation: "there are several unhappy path test cases
  in these flows that we should use and lock in for e2e tests". Amended (the fifth part): each
  refusal and warning met is an e2e test.
- **2026-12-07:** devalbo: "i think if a slice's plan is approved, subslices should be
  implicitly approved". Amended (Interview 1): a part's approval is inferred from its parent's.
- **2026-12-07:** devalbo, asked whether there's a contract document for the verifier: "contract
  should be per command in feature section of docs; you can write the initial command contracts".
  Written by cl-albo1 in `docs/dalbo/features/`, a file per command, from what 002a1 built at
  `6577a2e`, every case run then; tests to be mapped by the verifier, starting with 002e.
- **2026-12-07:** devalbo: "i thought we were keeping parity in all aspects for both from the
  outset"; "i think this should be for all commands that touch DB as fixup work for this slice";
  "002a2 with DALBO_AUTHOR". Amended a fourth time: slice-002a2, every command reading both stores
  and comparing, and `DALBO_AUTHOR`.
- **2026-12-07:** Added, read back: **slice-002a2** stores in parity and dalbo_author
  (`jxr4ZwEl`), part of slice-002a. Its plan generated by cl-albo1:
  `docs/dalbo/plans/slice-002a2-parity-dalbo-author.md`, two rows open.
- **2026-12-07:** devalbo: "e2e tests should cover all 3, with slightly different expected
  outcomes per step". Amended (the fifth part): every e2e cycle on SQLite, Evolu and
  `DevParityStore`.
- **2026-12-07:** devalbo: e2e "spec-driven/gherkin based, so that i am reading the step coupled
  to the commands i run when validating"; the runner approved: "good with quickpickle"
  (`quickpickle` 1.11.2); when: "yes, with 2e". Amended (the fifth part).
- **2026-12-07:** devalbo pointed at bfg's practice doc on splitting and landing work; asked which of its practices to take up: "all".
  Amended: the format pieces of 002b, c and d designed together first, one migration in 002b;
  002a2 gains the template's Affects line and Retro; the backlog its docs check, candidate and
  status notes.
- **2026-12-09:** clanker-c7's notes for bfg's slice-402 (one slice record, `61b468d6b`) relayed;
  devalbo interviewed on its six questions and on workflow types. Amended (Interview 1, after the
  format pieces): bfg's needs go into the combined design, still unwritten.
- **2026-12-09:** clanker-c7's seven points answered by devalbo (`780e229`); bfg's side now talks
  through clanker-1. devalbo: a JSON store in git on a records branch, and bfg's slice process by
  hand for 002's unbuilt parts. Amended (Interview 1); the system-of-record layout proposed next.
- **2026-12-09:** clanker-1 reviewed dalbo's side of slice-402 (bfg's `731b985e2`: approved at
  `fc3a819`, six points); devalbo answered (`b4c0be7`); clanker-1 accepted all six, bfg's reviewers
  already writing in one shared worktree (`bfg-mono-repo-reviews`). Next: the JSON-store part's id
  and the records worktree, then the combined format design, sent to clanker-1 to review.
- **Next:** slice-002 assigned to cl-albo1 and set `building`; slice-002a added under it, assigned
  to cl-vk7 and set `building`; clanker-d-albo-vk7's worktree made, on 002a's branch from this
  one (devalbo: "i think we should have worktree per clanker, not per slice": `dalbo-mono-repo-vk7`, kept for its next
  slices); clanker-d-albo-vk7 starts. (Done 2026-12-09; the entries below go on from there.)
- **2026-12-10:** The combined format design written by cl-albo1, interviewed with devalbo through
  the day: [formats.md](../system-of-record/slices/slice-002/formats.md), `dalbo/workflows.json`
  (each repo's states, moves, guards and workflows, this repo's the default) and
  `dalbo/branches.json` (every branch kind). Amended: plans on the slice's branch; Gherkin
  integration tests for every command (slice-002a3). The user guide written on `records` (its
  principles, concepts, commands), this session kept whole as a skein in `sliks/`, and archived
  into `main` (`e964d2c`, `dbc542f`).
- **2026-12-10:** devalbo asked for an interim landing (amended above). Handed off at
  `350aa2c`; cl-rp1 (plan review) and cl-rv1 (verification) both asked for changes, and answered
  each other's reports. devalbo answered every finding by interview; the fixes made on this
  branch, among them the move from roles to peers (amended above), and `/dalbo`, which gives
  devalbo any dalbo command typed before it's built.
- **Next:** the fixes handed off again; cl-rp1 and cl-rv1 re-read only what changed; the
  candidate built and landed by devalbo, `merging.md`'s by-hand steps; then slice-003a's plan.
