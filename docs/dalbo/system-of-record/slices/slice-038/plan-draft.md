# slice-038: our types locked down, and hard to mess up

Part by part, each with its own plan, review and yes. By cl-albo1, 2026-12-23. **slice-038** (`1YZS0LLE`).

**The goal,** in devalbo's words, 2026-12-23: "get all check types locked down, hard to mess up, easier to reason about when explaining to someone". A value that has a meaning has a type that says so, a wrong one doesn't compile or fails `pnpm check`, and nobody has to remember the rule.

| Part                    | What's checked                                                                         | Plan                                   | When                                             |
| ----------------------- | -------------------------------------------------------------------------------------- | -------------------------------------- | ------------------------------------------------ |
| slice-038a (`VJKJfp_9`) | a check's name is a `DevCheckType`; one renamed in one place fails                     | [plan](038a-check-names.plan-draft.md) | once slice-031e is on `main`                     |
| slice-038b (`S28wmw6B`) | a plain `string` or `number` added fails, by line; today's are listed and only go down | [plan](038b-naked-types.plan-draft.md) | started now; its list made last, once 038a is in |

**Why that order:** "having devchecktype replacement ready to go makes sense from only having to look at the lines of code one time each" (devalbo, 2026-12-23). **Another loose type found** is a part of its own, slice-038c.

**Not here:** `/ask-dalbo`, backlog item 243, whose draft is [ask-dalbo.md](ask-dalbo.md); and clearing the plain strings there are today, some 968 in `src/`, done as files are worked in.
