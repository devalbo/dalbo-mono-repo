# slice-017: the planner's entries for a folder listed twice, for the plan

cl-albo1's words, for `docs/dalbo/plans/slice-017-size-limits.md` on `slice-017-size-limits`, put in verbatim by cl-rv1,
`plan: cl-albo1's entries, a folder listed once`, before the build that takes them. An amendment, from devalbo's answer to
cl-vk7's landing finding 1 (cl-vk7 msg 138; cl-albo1 msg 370).

## 1. Design 3, after "The check never writes the list; a person or a clanker lowers the row, in the commit that shrank the folder."

> **Each folder is listed once** (amended 2026-12-15, devalbo, asked cl-vk7's landing finding 1, "Fix in 017 first"; then "that seems like a smell anyway... let's not let smells in"):
> `folder-sizes.approved.json` with two rows for one folder is refused as a whole, naming the folder and both counts,
> before any folder is counted, since the check would take the last row and a loose row could hide a tight one. And
> `limits.approved.json` the same: two rows for one package's one limit are refused, naming both (cl-ops1 msg 126).

## 2. Done when 3, after "a listed one shrunk and its row not lowered (amended 2026-12-15),"

> a list naming one folder twice (amended 2026-12-15),

and in Done when 4, beside the looser limit refused: "and a list naming one package's limit twice (amended 2026-12-15)".

Each box is unticked until its unit test of a list naming one thing twice is in, and ticked again against it.

## 3. The story, a line

> - **2026-12-15:** **Amended** at the landing again, from cl-vk7's finding 1 (msg 138): a folder listed twice refuses the
>   list (devalbo: "Fix in 017 first"). Design 3 and Done when 3. The head `3e08ffd` taken back, built, and handed off
>   again; the landing's reviews asked again.
