# slice-047g's design, reviewed by cl-rp1

## The first version, 2026-12-26 (cl-albo1 msg 1547): sent back, one blocks

At plan blob `fce570339b5620644a3da5b2d33b645c947481f0` and contract blob `ad5a190db0002f3be35eaf50a20426756b8da2c9`. **Read:** both, and its definition of done; at `597d1daa`, every line of code with the word `seams`, `contractSum.ts`, `quick.yml`, `quick`'s runner, `kinds.test.ts`, `testsListed.ts`, the lint's fences and the conventions. **Not read:** the seven test files' bodies, so not whether each pair is named right. **Run:** nothing.

- **#1, contract, blocks, certain.** Five kinds don't fit two rules that are kept: slice-047a's, that each kind is in one row and none is missing, as `integration` is in two and `e2e` in none; and DAILY-03's, that a config's name is a kind, as `vitest.scenarios.config.ts`'s isn't one of the five.
- **#2, contract, rides, certain by reading; no package here meets it today.** "Which can only run more tests" isn't so: a package's types can change with its source the same, when what it uses changes. The hash of its source alone stays, and its users' tests aren't run.
- **#3, design, rides, certain.** Nothing carries `why` to `quick`: the sum is a hash, and `quick` prints a task's lines only where it failed.
- **#4, plan, rides, certain.** "No other test's name is gone" and "none gone", beside "Tests that go".
- **#5, plan, rides, certain.** Takes out lacks five things.
- **#6, plan, rides, certain.** "The kinds are written in one place" isn't so while `oxlint.config.ts`, `quick.contract.ts`, `reach.ts` and `preset.ts` each write some.

## The second version, 2026-12-26 (cl-albo1 msg 1560): yes, three ride

At plan blob `ea011c717deec93d3d7ec039acc99deb8e6d5947` and contract blob `0f8ded7c5add3bdb64cbd19fb0a9af78fc5ac2b7`. All six of the first are closed. **Read:** what changed; `tags.contract.ts` and the lint's tasks at `597d1daa`; and what slices 031h2 (`52cfbd9f`) and 047f (`c21f8414`) add that names `seams`. **Run:** nothing.

- **#1, contract, rides, certain.** `testRunSchema` and `TestRun` are there already, in the same folder: `tags.contract.ts`, for `DALBO_TEST_RUN`, `quick`, `check`, `whole` and `daily`.
- **#2, plan, rides, certain.** `oxlint.config.ts` is to import a file of `packages/vitest-preset`, which isn't in the inputs of each package's `lint`.
- **#3, plan, rides, certain.** slice-031h2 adds `packageSeamsConfig` to `packages/lint/src/repo/vitestConfigs.ts` and its test, which aren't under "Takes out".
