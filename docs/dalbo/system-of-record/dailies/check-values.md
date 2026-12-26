# Every smell count and check value, day by day

Made by `check-values.py` from each day's `runs.json` and the approved lists at the commit it read; not written by hand. An empty cell is a value not counted that day. devalbo, 2026-12-24: "to make sure they don't go up and ideally go down".

| Value                                                         | 2026-12-15 | 2026-12-16 | 2026-12-17 | 2026-12-20 | 2026-12-21 | 2026-12-22 | 2026-12-23 | 2026-12-24 | 2026-12-26 |
| ------------------------------------------------------------- | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| code-smells: allowed in all                                   |            |            |            |            |            |            |            |            |      9,546 |
| code-smells: as-const                                         |            |            |            |            |            |            |            |            |        349 |
| code-smells: counted                                          |            |            |            |            |            |            |            |            |      9,546 |
| code-smells: deep-import                                      |            |            |            |            |            |            |            |            |      1,653 |
| code-smells: default-export                                   |            |            |            |            |            |            |            |            |          1 |
| code-smells: folder-reach                                     |            |            |            |            |            |            |            |            |      1,448 |
| code-smells: hand-narrowing                                   |            |            |            |            |            |            |            |            |         95 |
| code-smells: let                                              |            |            |            |            |            |            |            |            |        246 |
| code-smells: loose-shape                                      |            |            |            |            |            |            |            |            |        129 |
| code-smells: mutable                                          |            |            |            |            |            |            |            |            |        160 |
| code-smells: near-file-cap                                    |            |            |            |            |            |            |            |            |         13 |
| code-smells: near-function-cap                                |            |            |            |            |            |            |            |            |         30 |
| code-smells: no-aaa                                           |            |            |            |            |            |            |            |            |      2,224 |
| code-smells: parent-import                                    |            |            |            |            |            |            |            |            |      2,274 |
| code-smells: rows                                             |            |            |            |            |            |            |            |            |        182 |
| code-smells: satisfies                                        |            |            |            |            |            |            |            |            |         21 |
| code-smells: stray-re-export                                  |            |            |            |            |            |            |            |            |         17 |
| code-smells: subfolder-import                                 |            |            |            |            |            |            |            |            |        150 |
| code-smells: ts-suppression                                   |            |            |            |            |            |            |            |            |         11 |
| code-smells: unknown                                          |            |            |            |            |            |            |            |            |        650 |
| code-smells: untyped-argument                                 |            |            |            |            |            |            |            |            |         75 |
| files left out of coverage                                    |          0 |          0 |          0 |          0 |          0 |          0 |          0 |          0 |          0 |
| folders past 12: entries                                      |            |        212 |        212 |        212 |        198 |        193 |        127 |        127 |        127 |
| folders past 12: how many                                     |            |          9 |          9 |          9 |          8 |          8 |          6 |          6 |          6 |
| libraries with a newer version                                |          8 |          8 |          8 |         10 |          2 |          4 |          5 |          6 |          9 |
| limits raised                                                 |            |          0 |          0 |          0 |          0 |          0 |          0 |          0 |          0 |
| oxlint by the day: boundaries/entry-exported-in-tests         |            |            |            |            |            |            |            |            |        439 |
| oxlint by the day: boundaries/stay-in-package                 |            |            |            |            |            |            |            |            |          2 |
| oxlint by the day: closed-sets/no-bare-brand                  |            |            |            |            |            |            |            |            |          8 |
| oxlint by the day: closed-sets/no-bare-closed-name            |            |            |            |            |            |            |            |            |        126 |
| oxlint by the day: closed-sets/no-bare-numeric-name           |            |            |            |            |            |            |            |            |         13 |
| oxlint by the day: closed-sets/no-plain-schema-leaf           |            |            |            |            |            |            |            |            |        184 |
| oxlint by the day: closed-sets/no-unexplained-as-const        |            |            |            |            |            |            |            |            |        348 |
| oxlint by the day: closed-sets/no-untyped-literal-collection  |            |            |            |            |            |            |            |            |         40 |
| oxlint by the day: comments/nullable-said-in-docblock         |            |            |            |            |            |            |            |            |         44 |
| oxlint by the day: comments/time-as-plain-number              |            |            |            |            |            |            |            |            |         62 |
| oxlint by the day: complexity/complexity                      |            |            |            |            |            |            |            |         57 |         71 |
| oxlint by the day: design                                     |            |            |            |            |            |            |            |      6,132 |     11,325 |
| oxlint by the day: eslint/complexity                          |            |            |            |            |            |            |            |         45 |         60 |
| oxlint by the day: eslint/func-names                          |            |            |            |            |            |            |            |          1 |          1 |
| oxlint by the day: eslint/guard-for-in                        |            |            |            |            |            |            |            |            |          1 |
| oxlint by the day: eslint/init-declarations                   |            |            |            |            |            |            |            |         34 |         34 |
| oxlint by the day: eslint/max-depth                           |            |            |            |            |            |            |            |          1 |          1 |
| oxlint by the day: eslint/max-lines                           |            |            |            |            |            |            |            |         22 |         19 |
| oxlint by the day: eslint/max-lines-per-function              |            |            |            |            |            |            |            |         80 |         91 |
| oxlint by the day: eslint/max-nested-callbacks                |            |            |            |            |            |            |            |          6 |          7 |
| oxlint by the day: eslint/max-params                          |            |            |            |            |            |            |            |        164 |        183 |
| oxlint by the day: eslint/max-statements                      |            |            |            |            |            |            |            |         22 |         25 |
| oxlint by the day: eslint/new-cap                             |            |            |            |            |            |            |            |        296 |        350 |
| oxlint by the day: eslint/no-continue                         |            |            |            |            |            |            |            |         25 |         26 |
| oxlint by the day: eslint/no-multi-str                        |            |            |            |            |            |            |            |          1 |          1 |
| oxlint by the day: eslint/no-nested-ternary                   |            |            |            |            |            |            |            |         12 |         12 |
| oxlint by the day: eslint/no-template-curly-in-string         |            |            |            |            |            |            |            |          1 |          1 |
| oxlint by the day: eslint/prefer-destructuring                |            |            |            |            |            |            |            |         28 |         29 |
| oxlint by the day: eslint/prefer-named-capture-group          |            |            |            |            |            |            |            |        223 |        263 |
| oxlint by the day: eslint/prefer-template                     |            |            |            |            |            |            |            |          3 |          3 |
| oxlint by the day: flow/await-stands-alone                    |            |            |            |            |            |            |            |            |      2,226 |
| oxlint by the day: flow/calls-nest-three-deep                 |            |            |            |            |            |            |            |            |        119 |
| oxlint by the day: flow/no-await-in-condition                 |            |            |            |            |            |            |            |            |        135 |
| oxlint by the day: immutable/inferred-readonly                |            |            |            |            |            |            |            |            |         31 |
| oxlint by the day: immutable/no-assign-onto-existing          |            |            |            |            |            |            |            |            |         17 |
| oxlint by the day: immutable/readonly-fields                  |            |            |            |            |            |            |            |            |         82 |
| oxlint by the day: import/max-dependencies                    |            |            |            |            |            |            |            |        122 |        151 |
| oxlint by the day: import/no-anonymous-default-export         |            |            |            |            |            |            |            |          1 |          1 |
| oxlint by the day: import/no-cycle                            |            |            |            |            |            |            |            |          3 |          3 |
| oxlint by the day: import/no-unassigned-import                |            |            |            |            |            |            |            |          6 |          6 |
| oxlint by the day: layout                                     |            |            |            |            |            |            |            |     12,917 |     14,456 |
| oxlint by the day: named-shapes/no-unnamed-return-shape       |            |            |            |            |            |            |            |            |         55 |
| oxlint by the day: naming/no-capitalised-function             |            |            |            |            |            |            |            |            |         24 |
| oxlint by the day: oxc/no-accumulating-spread                 |            |            |            |            |            |            |            |          1 |          1 |
| oxlint by the day: parameters/no-defaults                     |            |            |            |            |            |            |            |            |        409 |
| oxlint by the day: processes/no-child-process                 |            |            |            |            |            |            |            |            |         34 |
| oxlint by the day: react/function-component-definition        |            |            |            |            |            |            |            |          1 |          2 |
| oxlint by the day: react/rules-of-hooks                       |            |            |            |            |            |            |            |          3 |          3 |
| oxlint by the day: typescript/array-type                      |            |            |            |            |            |            |            |            |          1 |
| oxlint by the day: typescript/consistent-generic-constructors |            |            |            |            |            |            |            |          1 |          1 |
| oxlint by the day: typescript/consistent-indexed-object-style |            |            |            |            |            |            |            |          7 |          8 |
| oxlint by the day: typescript/consistent-type-imports         |            |            |            |            |            |            |            |          4 |          6 |
| oxlint by the day: typescript/dot-notation                    |            |            |            |            |            |            |            |        218 |        229 |
| oxlint by the day: typescript/explicit-module-boundary-types  |            |            |            |            |            |            |            |        116 |        163 |
| oxlint by the day: typescript/method-signature-style          |            |            |            |            |            |            |            |          7 |          7 |
| oxlint by the day: typescript/prefer-string-starts-ends-with  |            |            |            |            |            |            |            |          1 |          1 |
| oxlint by the day: unicorn/catch-error-name                   |            |            |            |            |            |            |            |         27 |         31 |
| oxlint by the day: unicorn/consistent-existence-index-check   |            |            |            |            |            |            |            |          1 |          6 |
| oxlint by the day: unicorn/custom-error-definition            |            |            |            |            |            |            |            |         28 |         28 |
| oxlint by the day: unicorn/error-message                      |            |            |            |            |            |            |            |          1 |          1 |
| oxlint by the day: unicorn/no-await-expression-member         |            |            |            |            |            |            |            |        494 |        524 |
| oxlint by the day: unicorn/no-nested-ternary                  |            |            |            |            |            |            |            |          9 |         10 |
| oxlint by the day: unicorn/no-unreadable-array-destructuring  |            |            |            |            |            |            |            |          5 |          8 |
| oxlint by the day: unicorn/numeric-separators-style           |            |            |            |            |            |            |            |          3 |          3 |
| oxlint by the day: unicorn/prefer-array-find                  |            |            |            |            |            |            |            |          7 |         10 |
| oxlint by the day: unicorn/prefer-array-index-of              |            |            |            |            |            |            |            |            |          1 |
| oxlint by the day: unicorn/prefer-export-from                 |            |            |            |            |            |            |            |          1 |          6 |
| oxlint by the day: unicorn/prefer-set-has                     |            |            |            |            |            |            |            |          7 |         10 |
| oxlint by the day: unicorn/prefer-spread                      |            |            |            |            |            |            |            |          3 |          3 |
| oxlint by the day: unicorn/prefer-string-raw                  |            |            |            |            |            |            |            |         10 |         13 |
| oxlint by the day: unicorn/prefer-structured-clone            |            |            |            |            |            |            |            |          3 |          3 |
| oxlint by the day: unicorn/prefer-ternary                     |            |            |            |            |            |            |            |          4 |          4 |
| oxlint by the day: unicorn/require-array-join-separator       |            |            |            |            |            |            |            |          9 |          9 |
| oxlint by the day: unwritable/no-throw                        |            |            |            |            |            |            |            |            |        124 |
| oxlint by the day: vitest/consistent-test-it                  |            |            |            |            |            |            |            |         40 |         43 |
| oxlint by the day: vitest/consistent-vitest-vi                |            |            |            |            |            |            |            |          1 |          1 |
| oxlint by the day: vitest/expect-expect                       |            |            |            |            |            |            |            |         11 |         12 |
| oxlint by the day: vitest/max-expects                         |            |            |            |            |            |            |            |        117 |        120 |
| oxlint by the day: vitest/no-conditional-expect               |            |            |            |            |            |            |            |         14 |         18 |
| oxlint by the day: vitest/no-conditional-in-test              |            |            |            |            |            |            |            |        321 |        345 |
| oxlint by the day: vitest/no-conditional-tests                |            |            |            |            |            |            |            |          2 |          2 |
| oxlint by the day: vitest/no-standalone-expect                |            |            |            |            |            |            |            |        150 |        182 |
| oxlint by the day: vitest/prefer-called-with                  |            |            |            |            |            |            |            |          2 |          2 |
| oxlint by the day: vitest/prefer-comparison-matcher           |            |            |            |            |            |            |            |          1 |          1 |
| oxlint by the day: vitest/prefer-expect-resolves              |            |            |            |            |            |            |            |        780 |        792 |
| oxlint by the day: vitest/prefer-strict-boolean-matchers      |            |            |            |            |            |            |            |          1 |          1 |
| oxlint by the day: vitest/prefer-strict-equal                 |            |            |            |            |            |            |            |      1,990 |      2,141 |
| oxlint by the day: vitest/prefer-to-be                        |            |            |            |            |            |            |            |          3 |          3 |
| oxlint by the day: vitest/prefer-to-contain                   |            |            |            |            |            |            |            |          1 |          1 |
| oxlint by the day: vitest/prefer-to-have-length               |            |            |            |            |            |            |            |         15 |         15 |
| oxlint by the day: vitest/require-hook                        |            |            |            |            |            |            |            |        335 |        449 |
| oxlint by the day: vitest/require-mock-type-parameters        |            |            |            |            |            |            |            |            |          2 |
| oxlint by the day: vitest/require-to-throw-message            |            |            |            |            |            |            |            |         15 |         16 |
| oxlint by the day: vitest/require-top-level-describe          |            |            |            |            |            |            |            |         36 |         39 |
| oxlint by the day: vitest/valid-expect                        |            |            |            |            |            |            |            |        172 |        184 |
| oxlint by the day: vitest/valid-title                         |            |            |            |            |            |            |            |          1 |          3 |
| plain types: files listed                                     |            |            |            |            |            |            |            |        556 |        439 |
| plain types: how many                                         |            |            |            |            |            |            |            |      2,756 |      2,252 |
| secrets scan: lines allowed                                   |            |            |            |         46 |         46 |         46 |         46 |         46 |         46 |
| smells, the first seven: all                                  |        188 |        204 |        216 |        218 |        237 |        284 |        314 |        340 |        386 |
| smells, the first seven: complexity                           |         22 |         29 |         30 |         31 |         31 |         34 |         36 |         45 |         60 |
| smells, the first seven: max-depth                            |          1 |          1 |          1 |          1 |          2 |          0 |          0 |          1 |          1 |
| smells, the first seven: max-lines                            |          8 |         10 |          9 |          9 |         14 |         17 |         21 |         22 |         19 |
| smells, the first seven: max-lines-per-function               |         43 |         46 |         49 |         49 |         53 |         58 |         73 |         80 |         91 |
| smells, the first seven: max-nested-callbacks                 |          3 |          3 |          3 |          3 |          3 |          3 |          6 |          6 |          7 |
| smells, the first seven: max-params                           |         97 |        100 |        109 |        110 |        118 |        154 |        158 |        164 |        183 |
| smells, the first seven: max-statements                       |         14 |         15 |         15 |         15 |         16 |         18 |         20 |         22 |         25 |
| switched off in the code: .only                               |            |            |            |            |            |            |          0 |            |            |
| switched off in the code: @ts-expect-error                    |            |            |            |            |            |            |          9 |         11 |         11 |
| switched off in the code: @ts-ignore                          |            |            |            |            |            |            |          0 |            |            |
| switched off in the code: @ts-nocheck                         |            |            |            |            |            |            |          0 |            |            |
| switched off in the code: all                                 |            |            |            |            |            |            |          9 |         12 |         54 |
| switched off in the code: approved rows                       |            |            |            |            |            |            |            |          1 |         43 |
| switched off in the code: coverage ignored                    |            |            |            |            |            |            |          0 |            |            |
| switched off in the code: eslint-disable                      |            |            |            |            |            |            |          0 |            |            |
| switched off in the code: formatter off                       |            |            |            |            |            |            |          0 |            |            |
| switched off in the code: not approved                        |            |            |            |            |            |            |            |          0 |          0 |
| switched off in the code: oxlint-disable                      |            |            |            |            |            |            |          0 |            |            |
| switched off: rows allowed                                    |            |            |            |            |            |            |            |          1 |          2 |
| unused: dependency, nothing uses                              |            |            |            |            |            |            |            |          5 |          5 |
| unused: export, nothing uses                                  |            |            |            |            |            |            |            |         31 |         36 |
| unused: export, only tests use                                |            |            |            |            |            |            |            |         23 |         25 |
| unused: file, only tests use                                  |            |            |            |            |            |            |            |            |         15 |
| unused: found                                                 |            |            |            |            |            |            |            |        145 |        178 |
| unused: type, nothing uses                                    |            |            |            |            |            |            |            |         83 |         91 |
| unused: type, only tests use                                  |            |            |            |            |            |            |            |          3 |          6 |
