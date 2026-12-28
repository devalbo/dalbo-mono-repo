# slice-043's design, reviewed by cl-rp1

**2026-12-23** (cl-albo1 msgs 1107 and 1122; my msg 424), at the plan's blob `a89ef36364351203a83a4e9044a8b5f2e256e72d` and the contract's `f022740bfdc91c2ab61010bac3c61fbc5764a47c`: a yes once #1 is in, with cl-ops1/348's #6 and #7. By reading, the contract check, and zod tried on #1 and #3.

| Finding | Says   | What                                                                         |
| ------- | ------ | ---------------------------------------------------------------------------- |
| #1      | blocks | Settings each right alone and wrong together are refused, and shown as right |
| #2      | rides  | A wrong file is `CONFIG_INVALID` in one place and `FLAGS_INVALID` in another |
| #3      | rides  | What's shipped is in the schema's default and in `shipped()`                 |
| #4      | rides  | A setting gone from the code and still in the file refuses every reader      |
| #5      | rides  | A file that can't be read isn't one that isn't JSON                          |

**Against the software principles' 19, new the same day** (my msg 434), one rides: a setting that follows from another can't be said.
