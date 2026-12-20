# slice-NNN's contract

What both halves build to, agreed at design and changed only through the plan's owner (planning.md 2; devalbo,
2026-12-20: "Slice branch = design + contract", "Steps, data, cases", and "implementation of gherkin sentences becomes
a verification item, but not the meaning of it"). On the slice's branch beside its plan, written by the planner and the
reconciler alone; each half merges the slice's branch in to have a change. A difference the halves find in it is
welcome, and raised as a contract question, never worked around ("missed/conflicting expectations about
implementation of gherkin steps is actually a good conversation to have").

## The interfaces

Each query function or command's part: its parameters, the structure it gives (by its zod schema's fields), and where
it's mounted. Each can be moved without its contract changing.

## What each command prints

Every line, as it's printed, in a fenced block a case: the success, each refusal with its code and exit, each
warning.

## The step sentences

Each `Given`, `When` and `Then`, its words as written in a scenario, and **what it means**: what it sets up, does or
holds. The code behind each is the verifier's; the meaning is this file's.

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
