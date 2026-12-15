# slice-017: the planner's entries for a shrink kept, for the plan

cl-albo1's words, for `docs/dalbo/plans/slice-017-size-limits.md` on `slice-017-size-limits`, put in verbatim by cl-rv1,
`plan: cl-albo1's entries, a shrink kept`, before the build that takes them. An amendment, from devalbo's answer
to cl-rp1's landing finding 3 (cl-rp1 msg 82; cl-albo1 msg 358).

## 1. Design 3, in place of its sentence "A listed folder may shrink, never grow; … until its row is taken off."

> A listed folder may shrink, never grow, **and a shrink is kept**: a listed folder below its row's count fails until
> the row is lowered to it, as a listed one back within its limit fails until its row is taken off; a folder not listed
> may never pass its limit. **Amended, 2026-12-15** (devalbo, asked cl-rp1's landing finding 3, "Should a shrink lower its
> row?": "Yes, in slice-017 now"; bfg's ratchet doesn't keep one). The refusal names the folder, its count and its row's,
> and says to lower the row. Lowering a row tightens it, so it needs no approval words of its own: it keeps the ones it
> had. The check never writes the list; a person or a clanker lowers the row, in the commit that shrank the folder.

## 2. Done when 3, in place of "a listed one grown, and a row for one back within it,"

> a listed one grown, a listed one shrunk and its row not lowered (amended 2026-12-15), and a row for one back within it,

Its box is unticked until the unit test of a shrink is in, and ticked again against it.

## 3. The story, a line

> - **2026-12-15:** **Amended** at the landing, from cl-rp1's finding 3 (msg 82): a shrink is kept, a listed folder below
>   its row failing until the row is lowered (devalbo: "Yes, in slice-017 now"). Design 3 and Done when 3. The head
>   `d1a1c76` taken back, built, and handed off again; the landing's reviews asked again.
