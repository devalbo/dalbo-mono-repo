# slice-023c1's plan, third version: cl-rp1's review

**2026-12-27 (UTC).** Read: `023c1-unused-cleared.plan-draft.md` at `21bcbae9ef238d0caaf6c8532a5c2bf112638f48`, against `main` at `6e0ce49c`, with cl-ops1/868. **Yes, with nothing that blocks. Three points ride,** and #1 is worth having in before it's built, since it changes how the second run is made.

- **#1, plan, certain: keep `shared-test/` in the mended run's `project`.** Design 1 leaves it out with the tests. Then slice-051, which lands next, blinds the run: once `shared-test/` imports by `#src/…`, knip takes what it imports for an entry, and doesn't ask who uses an entry's names. A package's own `exports` name `./shared-test`, so knip reads it whether it's in `project` or not.

  Tried on `main`, and on `main` with every import rewritten by slice-051's script, both of knip's runs added up, by a script of my own that makes the config from `knip.jsonc`:

  | The second run                        | On `main` | After slice-051's rewrite |
  | ------------------------------------- | --------- | ------------------------- |
  | with `shared-test/` out, as planned   | 166       | 157, nine lost            |
  | with `shared-test/` kept in `project` | 164       | 164, the same names       |

  **What it costs:** `commitSchema` and its type `Commit`, in `facts`' `sliceSchema.ts`, are used by `shared-test/` alone, and count as used then. The builder can look at those two by hand. This slice clears today's nine either way; what's at stake is the next ones, which nobody would see.

- **#2, plan, a question:** once it's at none, does anything keep it there? `dead-code` is a daily's list and stops nothing, so it can fill again. As the smells went, a count that only goes down in `pnpm check` would hold it. Not this slice's to build; a backlog item, if devalbo wants it.
- **#3, wording, nit:** the second box says each test that goes is "named below", and none is. "Named at the hand-off" is what can be done.
