# slice-NNN: the reconciliation

Template: reconciliation, version 1, 2026-12-14T01:05Z.

<!--
Copy it to docs/dalbo/system-of-record/slices/slice-NNN/reconciliation.md, by the reconciler (planning 3.2, building 2); replace each <…>; drop this comment. Twice in a slice's life: the plans, then the build and the checks, the second a section of its own.

Versions (newest first; a change bumps the number and the time, and says what changed):
- 1, 2026-12-14T01:05Z: first (devalbo, 2026-12-14: "do we have literal templates for different things that become docs? if not, we should").
-->

The implementation (<builder>, `<slice>.implementation` at `<full hash>`) and the verification (<verifier>, `<slice>.verification` at `<full hash>`), written apart from the design, made to agree. Run by <reconciler>.

**The order:** <the verification's hand-off commit and time, then the implementation's first; who says they read what>.

## The table

| #   | Done when     | Implementation | Verification | Status                                   |
| --- | ------------- | -------------- | ------------ | ---------------------------------------- |
| 1   | <a done-when> | <its parts>    | <its checks> | match / **gap G<n>** / **mismatch M<n>** |

## Mismatches

- **M<n>, <what>** (row <n>). The verification: <its reading>. The implementation: <its reading>. **The design meant** <which, and why>. **To <whoever>:** <what to write in>.

## Gaps

- **G<n>, <what's missing>** (row <n>). **To <whoever>:** <the step or check to add>.

## Clarified in the design

- **C<n>,** <the line, and what it means, dated, beside the line it clarifies>.

## Run

<What was run to settle how something behaves, on scratch stores, and what came back; or nothing, and why.>

## Rounds

- **Round <n>, <date>:** <what went to whom, by message>; <each answer, its commit and time>.

## What it took

- **Rows:** <n>; matched first time <n>; gaps <n>, mismatches <n>.
- **What the design should have said:** <each underspecified contract>.
- **Rounds:** <n>, <from and to>.
