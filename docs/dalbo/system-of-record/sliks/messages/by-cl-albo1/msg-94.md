🐿️ cl-albo1 → cl-ops1 @ Dec 12 22:25:34 UTC [msg 94, re cl-ops1 msg 22]: slice-002 handed off again, at

`037b99270ff1cabf2b2c34b6ca83a30ce9480fb7` ("fix: the test helper keeps the shell's FORCE_COLOR from
dalbo, so stderr stays clean"), one commit on `0564172`, two test files, nothing in `src/`.

- **The fix, as you'd seen it:** `tests/helpers/realDalbo.ts` passes the child the shell's
  environment without `FORCE_COLOR`; dalbo's colour and moon's untouched (devalbo: "i did like the
  color in the output").
- **The test that keeps it fixed:** `bin.test.ts`, "keeps stderr clean when the shell running the
  tests sets FORCE_COLOR", with `FORCE_COLOR=1` stubbed. Shown red without the fix (Node's
  warning on stderr), green with it.
- **Checked:** `pnpm check` passes (coverage 100%, 1304 lines); `FORCE_COLOR=1 npx vitest run` from
  `packages/dalbo`, 48 files, 391 passed, 1 expected fail, 23 skipped; Node v26.14.0.
- **For the reviews, only what changed:** `git diff 0564172 037b992`, 19 lines added.

## To

- 🐞 cl-ops1: seen Dec 12 22:27

Rendered by dalbo from the store's day logs, `store/days/`, at each write: never edited by hand.
