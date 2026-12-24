# Every smell count and check value, day by day

Made by `check-values.py` from each day's `runs.json` and the approved lists at the commit it read; not written by hand. An empty cell is a value not counted that day. devalbo, 2026-12-24: "to make sure they don't go up and ideally go down".

| Value                                                         | 2026-12-15 | 2026-12-16 | 2026-12-17 | 2026-12-20 | 2026-12-21 | 2026-12-22 | 2026-12-23 | 2026-12-24 |
| ------------------------------------------------------------- | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: | ---------: |
| files left out of coverage                                    |          0 |          0 |          0 |          0 |          0 |          0 |          0 |          0 |
| folders past 12: entries                                      |            |        212 |        212 |        212 |        198 |        193 |        127 |        127 |
| folders past 12: how many                                     |            |          9 |          9 |          9 |          8 |          8 |          6 |          6 |
| libraries with a newer version                                |          8 |          8 |          8 |         10 |          2 |          4 |          5 |          6 |
| limits raised                                                 |            |          0 |          0 |          0 |          0 |          0 |          0 |          0 |
| oxlint by the day: complexity/complexity                      |            |            |            |            |            |            |            |         57 |
| oxlint by the day: design                                     |            |            |            |            |            |            |            |      6,132 |
| oxlint by the day: eslint/complexity                          |            |            |            |            |            |            |            |         45 |
| oxlint by the day: eslint/func-names                          |            |            |            |            |            |            |            |          1 |
| oxlint by the day: eslint/init-declarations                   |            |            |            |            |            |            |            |         34 |
| oxlint by the day: eslint/max-depth                           |            |            |            |            |            |            |            |          1 |
| oxlint by the day: eslint/max-lines                           |            |            |            |            |            |            |            |         22 |
| oxlint by the day: eslint/max-lines-per-function              |            |            |            |            |            |            |            |         80 |
| oxlint by the day: eslint/max-nested-callbacks                |            |            |            |            |            |            |            |          6 |
| oxlint by the day: eslint/max-params                          |            |            |            |            |            |            |            |        164 |
| oxlint by the day: eslint/max-statements                      |            |            |            |            |            |            |            |         22 |
| oxlint by the day: eslint/new-cap                             |            |            |            |            |            |            |            |        296 |
| oxlint by the day: eslint/no-continue                         |            |            |            |            |            |            |            |         25 |
| oxlint by the day: eslint/no-multi-str                        |            |            |            |            |            |            |            |          1 |
| oxlint by the day: eslint/no-nested-ternary                   |            |            |            |            |            |            |            |         12 |
| oxlint by the day: eslint/no-template-curly-in-string         |            |            |            |            |            |            |            |          1 |
| oxlint by the day: eslint/prefer-destructuring                |            |            |            |            |            |            |            |         28 |
| oxlint by the day: eslint/prefer-named-capture-group          |            |            |            |            |            |            |            |        223 |
| oxlint by the day: eslint/prefer-template                     |            |            |            |            |            |            |            |          3 |
| oxlint by the day: import/max-dependencies                    |            |            |            |            |            |            |            |        122 |
| oxlint by the day: import/no-anonymous-default-export         |            |            |            |            |            |            |            |          1 |
| oxlint by the day: import/no-cycle                            |            |            |            |            |            |            |            |          3 |
| oxlint by the day: import/no-unassigned-import                |            |            |            |            |            |            |            |          6 |
| oxlint by the day: layout                                     |            |            |            |            |            |            |            |     12,917 |
| oxlint by the day: oxc/no-accumulating-spread                 |            |            |            |            |            |            |            |          1 |
| oxlint by the day: react/function-component-definition        |            |            |            |            |            |            |            |          1 |
| oxlint by the day: react/rules-of-hooks                       |            |            |            |            |            |            |            |          3 |
| oxlint by the day: typescript/consistent-generic-constructors |            |            |            |            |            |            |            |          1 |
| oxlint by the day: typescript/consistent-indexed-object-style |            |            |            |            |            |            |            |          7 |
| oxlint by the day: typescript/consistent-type-imports         |            |            |            |            |            |            |            |          4 |
| oxlint by the day: typescript/dot-notation                    |            |            |            |            |            |            |            |        218 |
| oxlint by the day: typescript/explicit-module-boundary-types  |            |            |            |            |            |            |            |        116 |
| oxlint by the day: typescript/method-signature-style          |            |            |            |            |            |            |            |          7 |
| oxlint by the day: typescript/prefer-string-starts-ends-with  |            |            |            |            |            |            |            |          1 |
| oxlint by the day: unicorn/catch-error-name                   |            |            |            |            |            |            |            |         27 |
| oxlint by the day: unicorn/consistent-existence-index-check   |            |            |            |            |            |            |            |          1 |
| oxlint by the day: unicorn/custom-error-definition            |            |            |            |            |            |            |            |         28 |
| oxlint by the day: unicorn/error-message                      |            |            |            |            |            |            |            |          1 |
| oxlint by the day: unicorn/no-await-expression-member         |            |            |            |            |            |            |            |        494 |
| oxlint by the day: unicorn/no-nested-ternary                  |            |            |            |            |            |            |            |          9 |
| oxlint by the day: unicorn/no-unreadable-array-destructuring  |            |            |            |            |            |            |            |          5 |
| oxlint by the day: unicorn/numeric-separators-style           |            |            |            |            |            |            |            |          3 |
| oxlint by the day: unicorn/prefer-array-find                  |            |            |            |            |            |            |            |          7 |
| oxlint by the day: unicorn/prefer-export-from                 |            |            |            |            |            |            |            |          1 |
| oxlint by the day: unicorn/prefer-set-has                     |            |            |            |            |            |            |            |          7 |
| oxlint by the day: unicorn/prefer-spread                      |            |            |            |            |            |            |            |          3 |
| oxlint by the day: unicorn/prefer-string-raw                  |            |            |            |            |            |            |            |         10 |
| oxlint by the day: unicorn/prefer-structured-clone            |            |            |            |            |            |            |            |          3 |
| oxlint by the day: unicorn/prefer-ternary                     |            |            |            |            |            |            |            |          4 |
| oxlint by the day: unicorn/require-array-join-separator       |            |            |            |            |            |            |            |          9 |
| oxlint by the day: vitest/consistent-test-it                  |            |            |            |            |            |            |            |         40 |
| oxlint by the day: vitest/consistent-vitest-vi                |            |            |            |            |            |            |            |          1 |
| oxlint by the day: vitest/expect-expect                       |            |            |            |            |            |            |            |         11 |
| oxlint by the day: vitest/max-expects                         |            |            |            |            |            |            |            |        117 |
| oxlint by the day: vitest/no-conditional-expect               |            |            |            |            |            |            |            |         14 |
| oxlint by the day: vitest/no-conditional-in-test              |            |            |            |            |            |            |            |        321 |
| oxlint by the day: vitest/no-conditional-tests                |            |            |            |            |            |            |            |          2 |
| oxlint by the day: vitest/no-standalone-expect                |            |            |            |            |            |            |            |        150 |
| oxlint by the day: vitest/prefer-called-with                  |            |            |            |            |            |            |            |          2 |
| oxlint by the day: vitest/prefer-comparison-matcher           |            |            |            |            |            |            |            |          1 |
| oxlint by the day: vitest/prefer-expect-resolves              |            |            |            |            |            |            |            |        780 |
| oxlint by the day: vitest/prefer-strict-boolean-matchers      |            |            |            |            |            |            |            |          1 |
| oxlint by the day: vitest/prefer-strict-equal                 |            |            |            |            |            |            |            |      1,990 |
| oxlint by the day: vitest/prefer-to-be                        |            |            |            |            |            |            |            |          3 |
| oxlint by the day: vitest/prefer-to-contain                   |            |            |            |            |            |            |            |          1 |
| oxlint by the day: vitest/prefer-to-have-length               |            |            |            |            |            |            |            |         15 |
| oxlint by the day: vitest/require-hook                        |            |            |            |            |            |            |            |        335 |
| oxlint by the day: vitest/require-to-throw-message            |            |            |            |            |            |            |            |         15 |
| oxlint by the day: vitest/require-top-level-describe          |            |            |            |            |            |            |            |         36 |
| oxlint by the day: vitest/valid-expect                        |            |            |            |            |            |            |            |        172 |
| oxlint by the day: vitest/valid-title                         |            |            |            |            |            |            |            |          1 |
| plain types: files listed                                     |            |            |            |            |            |            |            |        556 |
| plain types: how many                                         |            |            |            |            |            |            |            |      2,756 |
| secrets scan: lines allowed                                   |            |            |            |         46 |         46 |         46 |         46 |         46 |
| smells, the first seven: all                                  |        188 |        204 |        216 |        218 |        237 |        284 |        314 |        340 |
| smells, the first seven: complexity                           |         22 |         29 |         30 |         31 |         31 |         34 |         36 |         45 |
| smells, the first seven: max-depth                            |          1 |          1 |          1 |          1 |          2 |          0 |          0 |          1 |
| smells, the first seven: max-lines                            |          8 |         10 |          9 |          9 |         14 |         17 |         21 |         22 |
| smells, the first seven: max-lines-per-function               |         43 |         46 |         49 |         49 |         53 |         58 |         73 |         80 |
| smells, the first seven: max-nested-callbacks                 |          3 |          3 |          3 |          3 |          3 |          3 |          6 |          6 |
| smells, the first seven: max-params                           |         97 |        100 |        109 |        110 |        118 |        154 |        158 |        164 |
| smells, the first seven: max-statements                       |         14 |         15 |         15 |         15 |         16 |         18 |         20 |         22 |
| switched off in the code: .only                               |            |            |            |            |            |            |          0 |            |
| switched off in the code: @ts-expect-error                    |            |            |            |            |            |            |          9 |         11 |
| switched off in the code: @ts-ignore                          |            |            |            |            |            |            |          0 |            |
| switched off in the code: @ts-nocheck                         |            |            |            |            |            |            |          0 |            |
| switched off in the code: all                                 |            |            |            |            |            |            |          9 |         12 |
| switched off in the code: approved rows                       |            |            |            |            |            |            |            |          1 |
| switched off in the code: coverage ignored                    |            |            |            |            |            |            |          0 |            |
| switched off in the code: eslint-disable                      |            |            |            |            |            |            |          0 |            |
| switched off in the code: formatter off                       |            |            |            |            |            |            |          0 |            |
| switched off in the code: not approved                        |            |            |            |            |            |            |            |          0 |
| switched off in the code: oxlint-disable                      |            |            |            |            |            |            |          0 |            |
| switched off: rows allowed                                    |            |            |            |            |            |            |            |          1 |
| unused: dependency, nothing uses                              |            |            |            |            |            |            |            |          5 |
| unused: export, nothing uses                                  |            |            |            |            |            |            |            |         31 |
| unused: export, only tests use                                |            |            |            |            |            |            |            |         23 |
| unused: found                                                 |            |            |            |            |            |            |            |        145 |
| unused: type, nothing uses                                    |            |            |            |            |            |            |            |         83 |
| unused: type, only tests use                                  |            |            |            |            |            |            |            |          3 |
