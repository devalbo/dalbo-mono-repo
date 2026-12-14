# slice-003a2a: an amendment, the `workDone` and `workAccepted` facts

**Approved by devalbo, 2026-12-13** ("yes, approve the new facts and the renames"), and in the plan and formats.md on `slice-003a2a-facts`, which are the
ones to read. Drafted by cl-albo1. From devalbo's interview the same day (`slices/slice-003b/notes.md`). Facts 22 and 23. First drafted
as one fact, `attested`; split and named with devalbo ("or should the facts be workApproved and mergeApproved?",
then "workAccepted?").

```ts
workDone     { repo, slice, of: "build" | "checks", branch: BranchName, commit: Commit,
               check: FactRef | null, open: Note | null, slik: FactRef | null, at }
workAccepted { repo, slice, branch: BranchName, commit: Commit,
               check: FactRef | null, open: Note | null, slik: FactRef | null, at }
```

- **`workDone`:** its signer's own part is good at `commit`: `build`, the builder's; `checks`, the verifier's. Not an
  approval, since nobody approves their own work.
- **`workAccepted`:** the verifier accepts what the reconciler brought together, at `commit`: the sign-off. Never by the
  builder. `dalbo handoff` asks for one at the slice's commit, or a clean merge past it.
- **The signer is the fact's author,** never a field (no field may be `author`).
- **`check`:** the run it rests on, a `runStarted`; null until runs are recorded (slice-003a4).
- **`open`:** what's still open, a check still `@fails` among it; null for nothing.
- **`slik`:** the message that goes with it, if there's one ("there could be an associated message").
- **No verdict:** work that isn't good is neither; what's wrong goes back as a message.
- **A new commit is a new fact.** Nothing is edited; the latest by that signer stands.
- **`review` stays as designed:** it answers a hand-off, so it can say no, and carries findings.

**Why now:** a fact's fields are dear to change once written, and this release is the one that makes them. The
command, `dalbo slice attest`, writes whichever fits, and comes with its guard in slice-003b.
