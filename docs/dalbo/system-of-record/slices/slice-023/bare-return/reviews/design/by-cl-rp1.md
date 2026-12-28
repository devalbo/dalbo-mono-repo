# The bare return's plan: cl-rp1's review of the design

**2026-12-27, 17:25 UTC.** Read: `plan-draft.md` at `ebf49bdfffa2caabe8ef84ae5ec8a52624db6385`, against `main` at `6c08355d`. **Yes; one point rides.** cl-ops1 would have me build it, so its build is cl-vk7's to review.

- **#1, plan, rides, certain:** "a path that forgets its return is refused, as today" isn't quite so. I tried eleven functions that forget one. `consistent-return` refuses all eleven; `noImplicitReturns` refuses eight, and passes a written type with `void` in it (`number | void`), one of `any`, and one that returns `any` without saying so. `any` is refused already, by `no-explicit-any` and `no-unsafe-return`. So `void` beside a value is what's lost. Two types in our tests are written so, and none in the source. Say it in the box and under "What was tried"; no more is needed.

Nothing is missing from what it takes out: one rule, and no test.
