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
branded type the contract gives it, and throws, the verifier writing its body in place. Both are committed on the slice's branch before the halves branch from it;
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

- **Its signature,** as TypeScript: each parameter and the result by its **branded type** (`Agent`, `Timestamp`,
  `SlikNumber`, never a bare `string` or `number`), `async` or not, and a `CommandResult<…>` where it can refuse.
- **The structure it gives,** its zod schema, written in the `*.contract.ts` at design, its type `Inferred<typeof …>`.
- **Its rough shape:** pure over rows, behind a port, or a command's part reading the store; what it's built from (the
  existing functions it calls, named with their files); the file it's in.
- **Where it's mounted:** the commands that call it.

A function **behind a port** names the port (`ctx.files`, `ctx.facts`, `ctx.code`) in its comment. Each can be moved
without its contract changing; a change to a signature is a contract change.

**The refusals,** a table: each code, the commands that give it, and in which order a command's refusals come, first
to last (cl-rp1, 2026-12-21, slice-012e's design review round 4, as slice-012d's Design 1 listed them).

| Code | Commands | Comes after | Exit |
| ---- | -------- | ----------- | ---- |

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

Every case, by its id, its kind (scenario, unit, property, by hand) and what it shows; the verifier writes the
scenarios from these, apart, adding cases its own reading finds through this file.

| Case | Kind | Shows |
| ---- | ---- | ----- |

## Changes

Dated, each with who asked and why; never a line rewritten without one here.
