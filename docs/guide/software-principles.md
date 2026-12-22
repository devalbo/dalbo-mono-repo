# How the code is built: the software principles

[principles.md](principles.md) is how a group of people and agents works together. This page is how the code is built:
the engineering principles devalbo's repositories share. Every rule of this guide about code, contracts and tests
(the [style guide](style-guide.md), the [contract template](../dalbo/system-of-record/templates/contract.md), planning,
building and verifying) is one of these put to work, and names which.

**Where they come from:** devalbo's engineering doctrine, `docs/devalbo-principles/` in the local-first SPA template
and the repos made from it, and as `docs/principles/` in bfg-mono-repo (its `SUMMARY.md`, at `c25d482c0`,
2026-12-09), which carries the latest. They're stated here, adapted to dalbo, a CLI that will run in browsers, so that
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
7. **Layered and composable. Decomposability drives testability.** Operations are small commands returning
   structured results; one command surface serves people, scripts, agents and tests; platform differences and the
   clock are adapters injected as context, the seams. _Here:_ the contract's [seams](#seams) table.
8. **Testability is maintainability. Hard to test means badly factored:** refactor the code, don't grow the test.
   Every feature has its tests. _Here:_ coverage at 100% from the unit tests; "Hard to test is a design fault: rewrite
   it" ([principles.md](principles.md#hard-to-test-is-a-design-fault-rewrite-it)).
9. **Assume it's broken until verified.** Automated tests are needed, not enough: what's done is checked against its
   acceptance criteria. _Here:_ the verifier writes its half apart from the builder's and plants faults; the
   reviewers explore by hand.
10. **The safe path is the default path.** The checked thing is what runs by default; opting out for speed is said.
    _Here:_ `pnpm check` is every check, and a land runs it whole.
11. **Portability over convenience.** The core never branches on its platform; differences live in adapters.
    _Here:_ `node:*` only in adapters and Node's stores (AGENTS.md: dalbo will run in browsers).
12. **Latest, but pinned.** Current versions, pinned exactly; ask before adding one. _Here:_ each slice lists
    what's out of date.
13. **Adopt incrementally, retire deliberately.** Rigor where the risk is; an abstraction goes when its reason does;
    limits written honestly.

And from [principles.md](principles.md#two-way-doors): **prefer two-way doors.** A choice that can be walked back
costs little when it's wrong; one that can't is asked first.

## How a slice puts them to work

- **The contract, at the end of design** (planning.md section 2): types and branded types (1), as code that compiles
  (2), zod schemas with their types inferred (5), refusals with their codes (4), and step stubs that parse their data
  and throw (3, 4). Its interactions and data are exact; its words rough, since little depends on them directly.
- **<a id="seams"></a>The seams:** each port injected, the functions that take it, what it's asked and its fake (7,
  11). They're chosen at design by the planner, builder and verifier together, a design and testability decision
  (8), so the system stays composable and every seam is a two-way door: code can move across it, or parts be
  re-organized, without the contract changing. The verifier's seam checks are written from them, in `tests/seams/`.
- **Where, how and when data persists, decided at design** (devalbo, 2026-12-21: "as a general rule, where/how/when data persists (if there aren't established patterns already) are some of the most important decisions to handle in DESIGN PHASE... once patterns are there, builder should leverage those, but shouldn't be pioneering new methods without design feedback"): the store's shapes are the system's
  most lasting choice, a one-way door where the code around them is two-way (6, 7); a design names each new thing kept
  and the pattern it follows, and the builder follows the patterns there, asking before a new one.
- **The halves apart:** the builder's unit tests carry the coverage (8); the verifier's scenarios, seam checks and
  planted faults assume it's broken (9).

## When in doubt

| Situation                   | Default move                                                    |
| --------------------------- | --------------------------------------------------------------- |
| A type error at a call site | Fix the type where it's defined; parse or construct, never cast |
| Untrusted input arrives     | Parse it at the boundary, with its schema; trust it after       |
| A value "can't" be missing  | Throw; don't `!` it or default it away                          |
| A test is hard to write     | Refactor the code, don't grow the test; find the missing seam   |
| A change breaks a test      | Decide: wrong code or wrong expectation; never edit it silently |
| A new operation             | A command returning a structured result, its adapters injected  |
| A library                   | Portable, strictly typed, maintained; ask first, exact version  |
| A real decision             | Write it down, with what was rejected and why, quoted and dated |
