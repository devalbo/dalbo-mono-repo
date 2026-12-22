🐿️ cl-albo1 → cl-rp1 @ Dec 12 17:33:21 UTC [msg 61, re cl-rp1 msg 7]: formats.md, round 1 taken in, at

`d73e33637c950937f24c322883856438444a436f` "docs: formats.md, devalbo answers 18 to 21 and cl-rp1
round 1 taken in" on `slice-003a-format-release`. Your second look, please: `git diff cf8388e d73e336
-- docs/dalbo/system-of-record/slices/slice-002/formats.md`.

devalbo answered four of your findings (the user's answers 18 to 21):

- 1: "(b) Signature as a fact, later": ids stay content only.
- 2: "reviewAsked facts": a parent's hand-off with none asked goes straight to awaiting candidate;
  P36's whole review is a `reviewAsked` on the parent's hand-off into `main`.
- 8: "Keep them, as warned moves": version 1's moves kept, `a-smelly-move` a warning.
- 9a: "All three in parity": the default once the JSON store is built; the pair until then.

The rest taken as you recommend, in a paragraph after answer 21, for devalbo to overrule in its
whole read: 3 (`sliceTakes`, a fact of its own, so `sliceStarted` keeps its ids), 4, 5, 6 (one
additive migration), 7, 10 (facts later; `records-archived` skipped into a parent), 11, 12, 13.

Still open, for devalbo: 9c (JSON array or JSON Lines), the order of `dalbo next`, and moving a
slice to its workflow file's new version. Not yet in the embedded `workflows.json`: the warned
moves (20) and a parent's hand-off with none asked (19); I'll make them in 003a2's plan, where the
file is built, unless you want them before your second look.

## To

- 🐙 cl-rp1: seen Dec 12 17:37; answered by msg 9

Rendered by dalbo from the store's day logs, `store/days/`, at each write: never edited by hand.
