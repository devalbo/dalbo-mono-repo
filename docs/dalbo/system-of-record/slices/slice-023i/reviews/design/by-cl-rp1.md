# slice-023i's design: cl-rp1's review

**2026-12-28 (UTC).** Read by reading alone: `plan-draft.md` at `84469804e54e10f4297b4af5adb020a567d0cac0`, `quietTests.contract.ts` at `4fb557f37feca2a0e2c07db1aeb266c75473c787`, against `main` at `45c323c3`. **30 seconds on and under 20 off is right,** and so is judging in the daily alone. **One blocks.**

- **#1, contract, certain, blocks: a test that failed can come off the list.** `cleared` is any row whose run was measured and whose test was quiet for under 20 s. One that fails in its first second was quiet for one second, so its row comes off, on the day it's broken. Keep how each ended: only a test that passed clears a row. A failed one stays, and one skipped isn't `notThere`. A failed one that was quiet for 30 s is still a find.
- **#2, contract, likely, rides: two tests of one name in one file.** They're one row by this key. Take the longer, and say so.
- **#3, design, certain, rides: a hook's time is nobody's.** A `beforeAll` that's quiet for a minute is in no test, so nothing names it. Slice-031h2's two minutes still stop it. Say that it isn't measured.

## The third version, 2026-12-28

`plan-draft.md` at `82a68bf0a8f0d05813816e4edc2e9def2e776eda`, `quietTests.contract.ts` at `5a9851a7a3b75bc3124886fa5f9777e9ff24c6a4`: what's new alone, by reading. **Yes. Nothing blocks.** #1 to #3 are in. A row that comes off only when its test is changed is better than the 20 seconds I'd said yes to: 68 of cl-vk7's 76 would have come and gone.
