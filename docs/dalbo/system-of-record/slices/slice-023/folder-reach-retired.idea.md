# The `folder-reach` rule is retired

By cl-albo1, 2026-12-28 (UTC). slice-023l, `pMl9Gxbr`, in place of slice-065, which devalbo dropped: asked "Do you want to drop 65 and retire that rule, as bfg decided?", "yes, and i think this is related to us separating contracts from implementations in this repo (see other slices)" (cl-ops1/1216).

bfg decided on 2026-12-04 that only a package has an entry, and no folder inside one: a file is imported from where it is, by `#src/…`. `folder-reach` asks for the other thing. What keeps code apart here is a package whose entry is its contract, with what does the work behind it.

## What done means

Agreed by devalbo, 2026-12-28: "yes".

- [ ] **The rule is gone,** with its tests, its place among the counts, and the README's lines. The some 2,200 finds it counts each day, failing nothing, are no longer counted.
- [ ] **So is `waits-for-a-slice`,** the kind of "for later" that only it used.
- [ ] **The style guide says the rule we keep:** a package's entry is its one way in; inside a package a file is imported from where it is, by `#src/…`; and nothing else passes names on.
- [ ] **No other count changes,** and no other check does.

**The tests that go,** and why: those of `folder-reach` in `importSmells.test.ts` and `seenAlike.test.ts`, since what they test goes. The bucket's own test, which uses it as its example, gets another.

**Not here:** the 12 that `stray-re-export` still finds; one part of `dalbo` reaching into another before slice-049. That isn't worth a rule of its own first, as I see it: slice-063 holds each part to its packages, and slice-049 makes the parts packages.
