# slice-NNN's contract

What both halves build to, agreed at design and changed only through the plan's owner (planning.md 2; devalbo,
2026-12-20: "Slice branch = design + contract", "Steps, data, cases", and "implementation of gherkin sentences becomes
a verification item, but not the meaning of it"). On the slice's branch beside its plan, written by the planner and the
reconciler alone; each half merges the slice's branch in to have a change. A difference the halves find in it is
welcome, and raised as a contract question, never worked around ("missed/conflicting expectations about
implementation of gherkin steps is actually a good conversation to have").

**As code, and as this file** (devalbo, 2026-12-21: "ideally, the contracts would be commits to the shared/starting
branch", then "Code stubs + md"): in a `*.contract.ts` beside where they'll be built, typechecked: **each structure
its zod schema, and its type inferred from the schema** (devalbo, 2026-12-21: "zod schemas should be part of design/contract phase, and defining types in terms of those
schemas as well"), each function's type over those; the schemas the build
imports, never writes again; each new step sentence a stub (devalbo, 2026-12-21: "stub implementations of gherkin steps helpful (they match on expected data, but throw
exceptions because they're not implemented or chained together)... we should do this going forward as well"): it matches its words, parses each capture into the
branded type the contract gives it, and throws, the verifier writing its body in place. **Each sentence and each printed line is
one definition, both ways** (`sentence`, `tableRow`), **and each exposed function a stub in its own file** (`notBuilt`), so the steps have something to run
against (devalbo, 2026-12-22; [planning.md](../../../guide/processes/planning.md) 2). Both are committed on the slice's branch before the halves branch from it;
this file keeps the meanings, the cases and the answers. **Done well, never changed** ("if the job was done well, those
contract files wouldn't be changed (but it's ok to change them as clankers learn more about problem/testing it)").
**The interactions and the data first, the words roughly** ("for UI elements and text (e.g. CLI wording) rough
agreement is OK, but the interactions and data are important to get right early in process"): what's called with
what, in which order, what's refused and what's kept, exactly; a command's printed lines agreed in their shape, their
wording settled at the build. Why (devalbo): "not much other work _directly_ depends on that other than user opinion and it shouldn't be
risky or impactful workwise to make tweaks at that level".

## The interfaces

Each query function or command's part (devalbo, 2026-12-21, asked whether a contract at the end of design means
"gherkin steps (NOT implementations) as well as method/interface definitions, input and return types expected, branded
types, rough shapes of implementations": "yes"): **only what's exposed:** a command's parts, the query functions the views and
other slices call, and what the tests reach (devalbo, 2026-12-21: "these methods are only for public/API/testability
exposed functinoality"). A helper inside a file is the builder's, named in its plan, never here.

- **Its name, specific** ([software principles](../../../guide/software-principles.md) 2): `WorkspaceConfig`, not `Config`.
- **An outside library's function it names:** run on a real file of ours, and the dependency it needs, with its exact version (devalbo, 2026-12-23).
- **Its signature,** as TypeScript: each parameter and the result by its **branded type** (`Agent`, `Timestamp`,
  `SlikNumber`, never a bare `string` or `number`), `async` or not, and a `CommandResult<…>` where it can refuse.
- **The structure it gives,** its zod schema, written in the `*.contract.ts` at design, its type `Inferred<typeof …>`.
- **Its rough shape:** pure over rows, behind a port, or a command's part reading the store; what it's built from (the
  existing functions it calls, named with their files); the file it's in.
- **Where it's mounted:** the commands that call it.

A function **behind a port** names the port (`ctx.files`, `ctx.facts`, `ctx.code`) in its comment. Each can be moved
without its contract changing; a change to a signature is a contract change.

**Can it stop partway, or leave work for later?** Then a test with two commands arriving at once, and what each finds (devalbo, 2026-12-28). Else say that it can't.

**The refusals,** a table for every command (devalbo, 2026-12-21, slice-012d's retro, cl-rp1's ask 13, 1), each code, the commands that give it, and in which order a command's refusals come, first
to last (cl-rp1, 2026-12-21, slice-012e's design review round 4, as slice-012d's Design 1 listed them).

| Code | Commands | Comes after | Exit |
| ---- | -------- | ----------- | ---- |

**Every option that takes an agent, a slice or an id, with each odd value** (slice-012e's retro, cl-albo1: `nobody`
answered "no messages" at the build, answer 19): for each such option, what `--self`, `nobody`, an unknown name and a
retired one each give, a refusal or a result, in its own row; and a list of them, `a,b`, with each of those in it
(devalbo, 2026-12-21, slice-012e's retro, cl-rp1's ask 14, 1).

**The order of every list a command prints or returns,** by a key of the rows' own, written here: a list whose order
isn't said is one no test may rely on (devalbo, 2026-12-21, slice-012e's retro, cl-rp1's ask 14, 1, 3).

**The order of every list** a command prints or a function returns, and its tie-break (slice-012e's retro: a
message's addressees came back in Evolu's order, SLIKS-01b, answer 18): `by <key>, then <key>`, never "as stored".

**The catalog's shape, if the slice needs it changed** (slice-012e's retro: a group's own command and a use's own line
both came from the build): the catalog is data every parser and help page reads, so a change to its schema is a
contract change, named here, decided at the design.

## The seams: what's injected where

The [software principles](../../../guide/software-principles.md#seams) 5, 7, 8 and 11 put to work.

(devalbo, 2026-12-21: "as part of contracts, maybe we need to be explicit about what will be injected where, so
subsystems can be verified more piecemeal".) Each port the slice's code is given (`ctx.files`, `ctx.facts`,
`ctx.code`, the clock, a store), and for each: the exposed functions that take it, what they ask of it, and the fake
that stands in for it in a test (`tests/helpers/fakeContext.ts`, or a new one, named and typed here). So each subsystem
can be verified on its own, its ports faked, before the whole is wired. **The seam checks are the verifier's**
(devalbo, 2026-12-21, asked whether the verifier owns them: "yes, i love the idea of "the seams"!"): written from this
table, apart, as the scenarios are from the cases, in a folder and a run of their own, `tests/seams/`; the builder's
unit tests still carry the coverage.

**Chosen together, at design** (devalbo, 2026-12-21: "the seams should really be a design and testability mutual decision... they should be such
that the system is composable and can be re-organized/two-way door friendly"): the planner proposes the seams, the builder (can it be
built this way?) and the verifier (can it be tested this way?) each agree them before the contract is approved, a seam
either finds wrong being a contract question. **What makes a seam right:** the system stays composable, each part
working through its ports alone; a seam is narrow, asked only what its table row says; and it's a two-way door, so code
can move across it, or the parts be re-organized, without the contract changing, only the table's "Taken by".

| Port | Taken by | What it's asked | Its fake |
| ---- | -------- | --------------- | -------- |

## What each command prints

Every line, as it's printed, in a fenced block a case: the success, each refusal with its code and exit, each
warning.

## The step sentences

Each `Given`, `When` and `Then`, its words as written in a scenario, and **what it means**: what it sets up, does or
holds. The code behind each is the verifier's; the meaning is this file's. Every step a scenario uses is here, a step reused from
another slice too, with where it's defined.

| Step | Means |
| ---- | ----- |

## The fixtures

Each shared fixture: its path, what it holds, and how it's made (by a command, never by hand where a command can).

## The cases

**A row names one command and one place;** one that would name two is two cases (devalbo, 2026-12-21, slice-012d's retro, cl-rp1's ask 13, 3).

Every case, by its id, its kind (scenario, unit, property, by hand) and what it shows; the verifier writes the
scenarios from these, apart, adding cases its own reading finds through this file. **One by hand says why it can't be a test** (devalbo, 2026-12-23, slice-031b's retro proposal 2). **A new check's or rule's are what's refused and what's let by,** each a row, for the verifier to write as tests before it's built, halves or none (proposal 1).

| Case | Kind | Shows |
| ---- | ---- | ----- |

## What waits for the build

Each answer still open when the contract is approved, and who settles it (devalbo, 2026-12-22, slice-012's retro
proposal 4: "Take it (Recommended)"). **Words may wait; data, and how commands affect each other, may not:** one of
those here means the contract isn't ready to approve.

| Waits | Settled by |
| ----- | ---------- |

## Changes

Dated, each with who asked and why; never a line rewritten without one here. **An answer that replaces another marks the
old one in the same edit** (devalbo, 2026-12-22, slice-012f's retro proposal 2: "Take it (Recommended)"): struck through,
with the new one's date, so nobody builds to the old.
