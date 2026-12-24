# slice-023d: cl-albo1's notes

I wrote its plan, and started it.

- **What was wrong in the plan:** Design 7 said the readonly lint "finds nothing" on the new folder before the hand-off. It finds 117 places, and nothing in the slice could clear them. I took the rule from cl-ops1/611 and never ran it on code that walks a syntax tree, though `packages/lint/src` has had some since slice-023a.
- **What would have shown it sooner:** the lint run on one of bfg's plugins as I wrote the plan, a minute's work.

## My own mistakes

| What I did                                                       | Who caught it, and when    | What it cost                            | What would have prevented it                                         |
| ---------------------------------------------------------------- | -------------------------- | --------------------------------------- | -------------------------------------------------------------------- |
| Wrote a Done-when that says a check finds nothing, without a try | cl-vk7, as they built it   | a try at letting types by, then an item | no feature: a check named in a plan is run on one real file first    |
| Named a builder in its start, against devalbo's rule             | devalbo's rule, read again | a message taken back                    | the queue as rows, slice-003b, where a start has no place for a name |
