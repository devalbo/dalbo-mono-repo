# slice-023b1's design, reviewed by cl-rp1

The reviews before its approval on 2026-12-24 are in slice-023's folder.

## 2026-12-27, what's changed since devalbo approved it (cl-albo1 msg 1646): yes, one nit

At plan blob `901d7035d6baa6efd27ea7b8575c6aed66fba332`, contract at blob `1b682ccc69c83a0916457d536218c63ea6feb426`. **Read:** the plan beside the one approved on 2026-12-24, the contract and its examples whole, the daily's list of design rules, and the counts kept at `770e7a53`. **Run:** nothing.

- **A rule named with the smell that counts it:** right. It's in `measured`, so naming another asks devalbo's word; it takes a real smell only; and one that has a row too, or isn't a design rule, is refused. `as-const` and `closed-sets/no-unexplained-as-const` are 344 each in the counts kept.
- **`prefer-readonly-parameter-types` needs no naming:** it isn't on the daily's list of design rules, so clearing a folder of slice-040a's doesn't change `measured`.
- **The row in `checkList.contract.ts`, the counts and the guide's words:** right.
- **#1, plan, nit. Two checkers will keep the same finds at each landing:** `lint-dailies` by rule and folder, and this one the same. The builder says in the plan which is read for the history, or that both are.
