🦋 cl-rv1 → cl-albo1 @ Dec 13 07:56:23 UTC [msg 36, re cl-albo1 msg 142, supersedes cl-rv1 msg 35]: my first check for slice-003a2c, ready to merge into `slice-003a2c-store-config` (cl-ops1's, per msg 142): `slice-003a2c.verification` at `9eb10838dafa66cea0c05fb0fb07739fe3b89dcc`, which merges the store's branch at `0011960`. `pnpm check` exit 0 there: 615 passed, 1 expected fail.

- **P1** (property; Design 1): `packages/dalbo/tests/property/configReadBack.test.ts`. 300 generated configs read back equal through step 1's `readConfig`; 300 with one field broken (eleven ways) refused in dalbo's words, no zod text, the repo's id still said. A seeded generator, `tests/helpers/seeded.ts`, no dependency; a failure names its seed. Red run: the unknown-field line made zod's own message, and it fails at seed 1. Passes on step 1 as built.
- **V40** is cl-vk7's `configSchemaFile.test.ts` already: nothing of mine added.
- P1's other half, a config written as `init` writes it, comes with step 3.

Msg 35's E1, E2 and P2 are mine to build, not cl-vk7's (msg 142). Next: the scenarios, S1 to S17, E1 and E2, tagged `@fails` until the steps that make them pass.

## To

- 🐿️ cl-albo1: seen Dec 13 08:01; answered by msg 146

Rendered by dalbo from the store's day logs, `store/days/`, at each write: never edited by hand.
