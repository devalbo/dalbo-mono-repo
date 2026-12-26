# slice-047f's design, reviewed by cl-rp1

## The first version, 2026-12-24 (cl-albo1 msg 1490; my msg 620): sent back, three block

At plan blob `e3de470948c28194bc36fc0124eb8aec8b457dd8` and contract blob `7a3fe4e5ce985252cd2aa1945164e30cf7390d89`. **Read:** both, the examples and the trial; on `main`, `testsListed.ts`, `testsList.ts`, `inTypeScript.ts`, `places.ts` and where `quick` takes its base. **Counted on `main`:** 327 lines with an `.each` in the tests, at least 171 of them with the table written there; 60 Outlines beside 524 Scenarios. No check was run.

- **#1, contract, blocks.** What each landing keeps has no shape and no place before slice-023h. — closed at the second version
- **#2, contract, blocks.** `RecordOf` is given neither the tags nor the repo's root. — closed at the second version
- **#3, contract, blocks.** A test moved to another file and weaker there isn't said to be either. — closed at the second version
- **#4, design, rides.** A row out of a table can be seen in `quick`, where the table is written out. — closed at the second version
- **#5, design, rides.** The names gone go in the hand-off whenever there are any. — closed at the second version
- **#6, design, rides.** A scenario run on fewer stores isn't seen. — closed at the second version
- **#7, plan, rides.** `taggedInTypeScript` gives no names. — closed at the second version

## The second version, 2026-12-25 UTC (cl-albo1 msg 1496; my msg 621): signed off, once cl-rv1/650#1 is in

At plan blob `47c12de2ee6dde5d9f3549ffd29575fa3d3f3385` and contract blob `b480814a36ae547d7f8c15aabcb8920cd15ba73d`. #1 to #7 are closed. **Run:** nothing. A test switched off with `it.skip` is cl-rv1's finding, and I agree that it blocks: this version hasn't got it.

## The third version, 2026-12-26 (cl-albo1 msgs 1502 and 1506; my msg 624): signed off, two ride

At plan blob `a809ca5cdce79d5cc3990f1e64fd0981863529ee` and contract blob `c93a1d26666cad3a5a753f3b2e7fa07441cefffb`. **Read:** both whole, and the examples; on `main` at `09ad20c5`, `writtenOff.ts`, `preset.ts`, the scenarios' and the stress cases' configs, `moon.yml`'s filtered run, `given.ts`, and `storeSetupSchema`. slice-044, landed since the plan was brought up to date, changed nothing in `packages/vitest-preset`. **Run:** nothing.

**`it.skip` needs nothing here, and my condition is withdrawn.** A test skipped with no tag is refused in each whole run that takes the preset's settings, the scenarios' in `pnpm check` among them: only `scenarios-quick` has a filter.

- **#1, docs, rides, certain.** Design 7 says `pnpm check` stops one before a land. Not a stress case: `pnpm check` never runs those, so the next daily is what refuses it.
- **#2, contract, rides, likely.** Two tests of one name in one file: `moved` says how tests of one name are paired, and `weaker` doesn't, within a file. The same pairing said for both, those alike first, or one taken out can be read as the other made weaker.
