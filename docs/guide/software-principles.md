# How the code is built: the software principles

[principles.md](principles.md) is how a group of people and agents works together. This page is how the code is built:
the engineering principles devalbo's repositories share. Every rule of this guide about code, contracts and tests
(the [style guide](style-guide.md), the [contract template](../dalbo/system-of-record/templates/contract.md), planning,
building and verifying) is one of these put to work, and names which.

**Where they come from:** devalbo's engineering doctrine, `docs/devalbo-principles/` in the local-first SPA template
and the repos made from it, and as `docs/principles/` in bfg-mono-repo (at `c25d482c0`, 2026-12-09), which carries the
latest: 1 to 13 from its `SUMMARY.md`; 14 to 17, and the rest of 6 and 13, from the 12 in its
`principles/PRINCIPLES_AND_GOALS.md`, brought over on 2026-12-22, having been missed the day before (devalbo: "i'm wondering why
albo1 didn't bring ALL principles over for reference?"). They're stated here, adapted to dalbo, a CLI that will run in browsers, so that
every repo that brings dalbo in gets them with the tool (devalbo, 2026-12-21: "all of the stuff we've been doing should
be framed in the context of that"; "it'd be good to state them in here, so other projects i work on get them included
with this tool"). Each says what it is, then how dalbo holds it.

**This page is the one home of these principles; other projects link to it** (devalbo, 2026-12-21: "this page should
become the one home, and other projects should link to it"). A principle is changed here, and nowhere else; bfg's
`docs/principles/SUMMARY.md` and the template's `docs/devalbo-principles/` point here for the principles, and keep
only how their own repo applies them (their `architecture/`, `practices/` and `testing/` pages). Other repos link to it on GitHub, the source of truth for dalbo (devalbo, 2026-12-21: "tell bfg monorepo it should use
github as the source of truth for dalbo, though"): <https://github.com/devalbo/dalbo-mono-repo/blob/records/docs/guide/software-principles.md>, never a local
checkout's path; once dalbo ships it (item 188), its copy in `node_modules/dalbo` is that same page.

**Kept by cl-rp1, the plan reviewer,** (devalbo, 2026-12-21: "rp1 should be the clanker most familiar and fanatic about the devalbo software principles, since all reviews should be done in the light of them"): every review is held to them.

## The principles

1. **Types encode intent.** A type is documentation the compiler holds: make illegal states unrepresentable, strict
   mode always, `unknown` and narrowing over `any`. _Here:_ every string is branded (`packages/brands`); a contract's
   types are its first commit.
2. **Code is the primary artifact.** Code is written to be read; a comment saying what code does is a bug report
   against it. Comment only why. _Here:_ the contract is code and a file, not prose alone.
   **A name says which, not only what kind** (devalbo, 2026-12-21: "be a little more specific with these interface names (e.g. WorkspaceConfig instead of generic Config)... maybe this needs to be amended to principles if clankers keep forgetting"): `WorkspaceConfig`, not `Config`; `MigrationReportLine`, not
   `ReportLine`; `openSqliteStore`, not `openStore`. A generic word (`Config`, `Data`, `Manager`, `Input`, `Line`, `Info`,
   `Item`) is qualified by what it's of, so a name read alone, in a stack trace or a search, says where it belongs.
3. **Fix problems at the source, not the call site. No casts:** a value gets its type by being parsed (its schema, its
   brand) or built by a typed constructor, never `as`, in tests too.
4. **Fail loudly on the unexpected.** What "can't happen" throws; it never falls back to a default that hides the bug.
   _Here:_ a refusal has a code and an exit; a step stub matches its data and throws "not implemented".
   **A refusal never throws** (devalbo, 2026-12-22: "i want no-throw in general"; asked what it means here, "Refusals never
   throw (Recommended)"): an outcome the caller should handle is returned as a typed result; a broken invariant
   throws, under `// can't happen: <why>`; and the world outside failing (git, the machine) may throw, under
   `// fails loudly: <why>` (devalbo, 2026-12-22: "Throw, own words (Recommended)"). **The test for that one** (devalbo, the
   same day): "if it's not your fault and it's reasonable not to anticipate a failure, it's OK to throw". Both halves
   hold: a failure our own code caused is a bug to fix, and one a careful writer would expect, as a relay that's slow, is
   a result. **A lock held past its wait throws too,** saying how long it waited (devalbo, 2026-12-22: "yes, locks that take
   too long are ok to throw with a timeout"). _Not held yet: item 198._
5. **Validate at boundaries, trust the interior.** Untrusted input is parsed once, at the edge, into typed values.
   **Zod schemas are the source of truth**, types inferred from them, never kept beside them; every shape that crosses
   a boundary has a name. _Here:_ a contract's schemas and its types inferred from them are written at design.
6. **Local-first and data-sovereign.** It works with no server; the data is its owner's, kept where they keep it;
   sync is added later, never required. _Here:_ the stores are files in git and local databases; Evolu syncs beside
   them.
   - **Offline first:** the network carries changes; it never stands in the way of a read.
   - **Exported whole, at any time, and imported back,** never piecemeal. _Here:_ `facts export` and `facts import`.
   - **Sync added breaks nothing for one who never turns it on.** What to do about conflicts is designed before sync ships,
     not after; what came from elsewhere is kept here, marked stale when the link is lost, and never deleted.
7. **Layered and composable. Decomposability drives testability.** Operations are small commands returning
   structured results; one command surface serves people, scripts, agents and tests; platform differences and the
   clock are adapters injected as context, the seams. _Here:_ the contract's [seams](#seams) table.
   **<a id="views-and-commands"></a>Views and commands stay distinct** (devalbo, 2026-12-23: "i definitely want to keep visualization separate from editing/updating"; then
   "nothing precludes IO from a webtool, but from an architecture, the command and views should stay distinct (button/menu level coupling is understandable, but we need to get
   the individual parts working well before we go there)"). A view is given data and draws it, and starts no change. A change is a command, the same one from a terminal or a page.
   A page may join the two at its buttons and menus, and nowhere below them, once each works well by itself. _Not held yet:_ no check keeps a view from importing a command that writes.
8. **Testability is maintainability. Hard to test means badly factored:** refactor the code, don't grow the test.
   Every feature has its tests. _Here:_ coverage at 100% from the unit tests; "Hard to test is a design fault: rewrite
   it" ([principles.md](principles.md#hard-to-test-is-a-design-fault-rewrite-it)).
   **Refactor code and tests relentlessly, never both at once** (devalbo, 2026-12-23: "we should be ok with refactoring code and tests relentlessly...
   just not at the same time"; "maybe this needs to be part of devalbo software principles"). Whichever stands still says whether the other still does the same; move both, and nothing
   does. _Here:_ each is a commit of its own, the tests passing between them ([test design](test-design.md#the-principles-a-test-starts-from)).
9. **Assume it's broken until verified.** Automated tests are needed, not enough: what's done is checked against its
   acceptance criteria. _Here:_ the verifier writes its half apart from the builder's and plants faults; the
   reviewers explore by hand. **A new check is switched off once by its builder, and something has to fail,** or it could stop looking
   and nobody would know (devalbo, 2026-12-23: "yes, this is generally good design/testing anyway"). **What's found while a slice is
   tested is mended in that slice, whoever's work it came from** (devalbo, 2026-12-28: "if there are gaps detected while
   testing a slice, they should be cleaned up even if they aren't directly attributed to work from this slice"). Moved to
   another slice it's a leftover, and a smell; only devalbo lets one be left.
10. **The safe path is the default path.** The checked thing is what runs by default; opting out for speed is said.
    _Here:_ `pnpm check` is every check, and a land runs it whole.
11. **Portability over convenience.** The core never branches on its platform; differences live in adapters.
    _Here:_ `node:*` only in adapters and Node's stores (AGENTS.md: dalbo will run in browsers).
12. **Latest, but pinned.** Current versions, pinned exactly; ask before adding one. _Here:_ each slice lists
    what's out of date.
13. **Adopt incrementally, retire deliberately.** Rigor where the risk is; an abstraction goes when its reason does;
    limits written honestly.
    **Rigor is staged, and the stage is named:** what stage it is, what that puts off, and the event that ends the putting off. "A
    deferred commitment with no trigger is an omission wearing a better word." While stored data is disposable, and says so, its shape changes freely, but it
    carries its version from the first, one that isn't known is refused, and export works. Once anyone would be upset to lose it, a
    change is a migration, designed before it ships. It's for what lasts over time only: never for correctness, types, tests or failing loudly.
    _Here:_ the shared store is past that line, so its shape changes by `facts migrate`.
14. **<a id="async-apart-from-logic"></a>Async behaviour apart from logic.** Logic is pure; time and scheduling come in through interfaces (devalbo,
    2026-11-13: "separate async behavior from logical behavior and leverage interfaces for behavior... apply for all agents").
    - **What happens next is worked out from what happened and when,** never by waiting: `(state, event, now)` gives the next state, the deadline it
      holds and what to do. No `setTimeout`, `Date.now()` or "a turn later" in logic.
    - **Whatever runs the logic is given its time:** a clock, and a "later" that can be cancelled; the platform's own, or in tests one stepped by hand. Only the
      platform's touches real timers, in a few lines tested once.
    - **A test never waits on the event loop for logic.** Real time, fake timers and waiting are for a real boundary (a process, a relay), and have a bound.
    - **Why:** a result that depends on when a step ran tests the machine, not the code. When a check varies with load, look first for logic tangled with timing.

    _Here:_ `Clock`, given to `holdLock`. _Not held yet:_ `retried` and `waitFor`, which slice-033 puts right.

15. **Interoperable by default.** What leaves is readable without this code: established formats and vocabularies, a documented schema, so the data outlives the tool.
    _Here:_ an export is a zip of CSVs; the store's logs are JSON a line; the pages are Markdown.
16. **Minimal setup.** One clone and one install, or one command, and it runs: no account, no server, nothing to configure. Anything more is opt-in, and says so.
    _Here:_ `dalbo init`; a relay only for one who wants it.
17. **Legible to agents, and easy to try things in.** Clear types, the same patterns throughout, a steady command surface and written rules serve agents as they do people. Trying something breaks nothing.
    **Working before polished:** rough edges are fine, broken foundations aren't. _Here:_ the catalog, AGENTS.md, and a scratch store for any trial.
18. **<a id="observe-then-adapt"></a>Observe, then adapt; no restriction without its reason.** (devalbo, 2026-12-23: "i don't want clankers to manage machine limits or prescribe behavior without real reasoning... we should leverage observations and compensate/adapt rather than try to be optimal up front... this ends up with unreasoned restrictions being set up and being observed wihtout understanding the why".) Start without the limit, keep what's
    measured, and change what the measurements show is wrong. A limit or a rule of behaviour that's needed says what was seen that made it so, beside it, so whoever
    meets it can tell when it no longer holds. One with no such reason is a finding at review, and goes. _Here:_ how hard the stress cases press was limited by cores, and then by time, before anyone had seen a fault from either (slice-031e's retro).
19. **<a id="tolerate-and-show"></a>Tolerate faults, and show them; parameters and relationships, never magic numbers.** (devalbo, 2026-12-23, beside 18: "we should be designing fault tolerance into our system with observability to end up able to make informed design choices and ideally, be based on parameters and relationships, not hardcoded magic numbers".)
    A design says what happens when each part fails, is slow or is gone, and how the rest goes on. It never does so quietly (4): what was met, and what was done about it, is kept where it can be counted, so the next choice rests on it (18).
    A number has a name and one home, where it can be set; one that follows from another is worked out from it, and not written beside it.
    _Here:_ `usage --locks` shows how long commands waited for each other; how hard the stress cases press is one setting, `dalbosAtOnce`, and each case's authors and places follow from it.
20. **<a id="firmer-decisions"></a>Information grows into a form that decisions can rest on.** (devalbo, 2026-12-26: "ideally, code will never work out a decision from prose, but that is really going to depend on how confidently that decision can be made and based on what data... so the ideal case is information gets evolved into a format to make decisions more confidently/firmly".)
    What starts as talk may be read by code while there's nothing firmer, and only as far as that can be trusted: it says what it read and from where, and where it isn't sure it says so, and takes the reading that hides nothing (4, 19).
    A decision that matters, or that code keeps having to make, moves to a firmer form: a mark by whoever decided, then a typed row (1, 5). The words stay beside it, to check it against.
    _Here:_ `view questions` worked out from its answer's wording whether an ask was closed, and was wrong four times (slices 046b and 046c's retro); next its asker's mark says so, and later a row.
21. **<a id="ask-what-it-can-do"></a>Code asks what a thing can do, and never which kind it is.** (devalbo, 2026-12-29T20:39:42.939Z: "yes", to these words. Of stores, 2026-12-29T13:23:09.636Z: "non-store code should not be aware if they're talking to the single store or 3 store or any combination of pairs store". Of version control, 2026-12-29T16:04:40.205Z: "it's going to be a real code/pproccess smell if a clanker makes decisoins based aon a type determination".)
    dalbo can keep its facts in one store, in two or in three, and a repo may one day be in Fossil or Jujutsu instead of git. The code that uses them has to work the same whichever it has. So when it needs to know something, it asks for that: "do you keep pages, and where?", never "are you the JSON store?" (7, 11).
    If there's no way to ask, the interface is missing a question, and that's what to add. A name may still be printed for a person, kept in a record, or used to tell whether two records are about the same thing.
    - **Pages.** Not "if it's the JSON store, write the pages", but "where do you keep pages?", and a store that keeps none says so. A new store that keeps pages then works without changing any command.
    - **Backups.** `facts migrate` tells people a backup has secrets in it by checking `store === "evolu"` (so on 2026-12-29). It should ask the store whether its backups hold secrets. If a second store had secrets, that code would describe its backups wrongly, and nothing would fail.
    - **Version control.** Not "if it's git, take twelve letters of the first commit", but "which repo is this?", and each system answers in its own way.
    - **Fine as it is:** a message like "couldn't write to SQLite: the disk is full". It names the store for a person to read, and nothing is decided by it.

    _Here:_ slices 062d, 062e and 066. The code that makes, upgrades and copies stores may ask which it has until slice-062f.

And from [principles.md](principles.md#two-way-doors): **prefer two-way doors.** A choice that can be walked back
costs little when it's wrong; one that can't is asked first.

## How a slice puts them to work

- **<a id="one-coherent-change"></a>A slice is one coherent change, its size judged by how simple it is to verify** (devalbo, 2026-12-23: "guiding rule about slices is "how
  simple is it to verify"? unrelated tasks in a slice complicate verification, so prefer lots of smaller pieces and organize them up later") (7, 9). **Coherent is
  by the work, not by the repo:** "the principle isn't to have independent verifications so much as coherent/related verifications in the same parts of the work
  process, not necessarily repo... updating agent/process docs because of a change in behavior is part of same "change set" or release notes you'd want to send"
  (devalbo, the same day). So code, tests, `AGENTS.md`, the guide and the catalog for one change in behaviour go together. A second, unrelated change is a finding
  at the design's review, and so is a change in behaviour whose docs are left for later. The working test is [planning](processes/planning.md)'s: would it be one
  note to those it touches?
- **The contract, at the end of design** (planning.md section 2): types and branded types (1), as code that compiles
  (2), zod schemas with their types inferred (5), refusals with their codes (4), step stubs that parse their data
  and throw (3, 4), each sentence one definition between words and branded data, both ways (1, 5), and function stubs
  for them to run against. Its interactions and data are exact; its words rough, since little depends on them directly.
- **<a id="seams"></a>The seams:** each port injected, the functions that take it, what it's asked and its fake (7,
  11). They're chosen at design by the planner, builder and verifier together, a design and testability decision
  (8), so the system stays composable and every seam is a two-way door: code can move across it, or parts be
  re-organized, without the contract changing. The verifier's seam checks are written from them, in `tests/integration/pairs/`,
  each naming its pair.
- **Where, how and when data persists, decided at design** (devalbo, 2026-12-21: "as a general rule, where/how/when data persists (if there aren't established patterns already) are some of the most important decisions to handle in DESIGN PHASE... once patterns are there, builder should leverage those, but shouldn't be pioneering new methods without design feedback"): the store's shapes are the system's
  most lasting choice, a one-way door where the code around them is two-way (6, 7); a design names each new thing kept
  and the pattern it follows, and the builder follows the patterns there, asking before a new one.
- **Time is one of the seams** (14): whatever waits, retries or reads the time is given its clock in the contract, with the stepped one
  its tests use, never a default.
- **The halves apart:** the builder's unit tests carry the coverage (8); the verifier's scenarios, seam checks and
  planted faults assume it's broken (9).

## When in doubt

| Situation                             | Default move                                                             |
| ------------------------------------- | ------------------------------------------------------------------------ |
| A type error at a call site           | Fix the type where it's defined; parse or construct, never cast          |
| Untrusted input arrives               | Parse it at the boundary, with its schema; trust it after                |
| A value "can't" be missing            | Throw; don't `!` it or default it away                                   |
| A test is hard to write               | Refactor the code, don't grow the test; find the missing seam            |
| A change breaks a test                | Decide: wrong code or wrong expectation; never edit it silently          |
| Code and its tests both need tidying  | One, its tests passing; then the other, in a commit of its own (8)       |
| Code that waits or asks the time      | Give it a clock; step it by hand in tests                                |
| A check varies with load              | Look first for logic tangled with timing (14)                            |
| A new operation                       | A command returning a structured result, its adapters injected           |
| A page that shows and changes things  | A view given its data, and the commands there are, met at a button (7)   |
| A limit, or a rule for how to behave  | None till something seen calls for it; then with what was seen (18)      |
| A number in the code                  | A named parameter, or worked out from one (19)                           |
| A library                             | Portable, strictly typed, maintained; ask first, exact version           |
| Code reads a decision out of prose    | Ask how sure it can be, show what it read, and plan its firmer form (20) |
| Code asks which store or system it is | Ask it for what's needed; if it can't be asked, add the question (21)    |
| A real decision                       | Write it down, with what was rejected and why, quoted and dated          |
