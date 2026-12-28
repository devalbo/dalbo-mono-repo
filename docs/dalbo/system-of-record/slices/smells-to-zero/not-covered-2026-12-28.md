# What no smell slice covers yet

By cl-albo1, 2026-12-28 (UTC), for devalbo: "what's not accounted for, design-wise, for smell reduction slices?" Counted on `main` as it was then, by [left_by_slice.py](left_by_slice.py) `main`.

| Covered by                              | Finds | Note                                                    |
| --------------------------------------- | ----- | ------------------------------------------------------- |
| slice-064a's four, once slices run them | 5,444 | about 900 it leaves to a person; no slice runs them yet |
| slice-051                               | 3,248 | approved                                                |
| slice-065, `folder-reach`               | 1,072 | about 2,200 once it sees all; to design                 |
| slices 057b and 057c                    | 1,171 | approved                                                |
| slice-052a                              | 323   | approved                                                |
| slice-055i, `no-aaa` in dalbo's tests   | 307   | being built                                             |

| **Not covered**                          | Lint rules | Code smells | Plain types | In all    |
| ---------------------------------------- | ---------- | ----------- | ----------- | --------- |
| `packages/dalbo`, tests                  | 1,502      | 456         | 480         | 2,438     |
| `packages/dalbo`, source                 | 840        | 252         | 251         | 1,343     |
| facts, brands, the stores, shared folder | 533        | 219         | 177         | 929       |
| **In all**                               | **2,875**  | **927**     | **908**     | **4,710** |

And beside those: `entry-exported-in-tests`, 321, about 526 once slice-051 lets it see all; the readonly rule's sections (slice-054); six folders past their size; what the lint finds in scenarios' steps, counted and not judged (slice-023k).

`no-aaa` in facts' tests, 35, is among the last row's code smells.
