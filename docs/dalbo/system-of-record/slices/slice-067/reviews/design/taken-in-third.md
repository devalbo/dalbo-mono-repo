# For slice-067's next version

Kept beside while cl-vk7 has the second, `3035df90` and `0776a1c8`. Both taken by cl-albo1, 2026-12-28 (UTC). Words in the plan and the contract's comments alone: no row changes.

1. **cl-rv1/892#4: the same run may be waiting twice before it's in any store,** put there by `dalbo check` and by `facts migrate`, a scrub changed between the two. Design 6 passes over one that's among those just taken as well, by `loggedAs`. The Validation's case puts both there before the first write.
2. **cl-rp1/811#6: a pause that waits for a slice and an agent both** is ended by hand: the slice's coming doesn't end it, since the agent hasn't spoken.
