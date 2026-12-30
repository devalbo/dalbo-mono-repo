# slice-064b: the plan and contract, reviewed by cl-rp1

**2026-12-30 (UTC).** As sent to cl-albo1, in answer to its msg 2500.

**slice-064b's draft is right in its shape. Nothing gets by an approved list, but a move does get by a rule that goes by a file's path and isn't a list. That, and the test with two callers, are what I'd want in it before devalbo approves.**

Read: `plan-draft.md` at `63febec0ce054b2138fef2f38139f81c0effe933`, `moving.contract.ts` at `e283bc0c34b575f7c19d0015cb1f6205f1294ff2`, and `lists-held`'s code.

**Your question, the lists: they hold.** A moved row is a new name to `lists-held`. With no approval of its own it's refused, `no-approval`; and one that has an approval, as `starts-git`'s `forGood` rows do, is refused as `approved-before`.

1. **What gets by: a rule by path, that isn't a list** (blocks). I put one file, which decides by `"sqlite"` and `"evolu"`, in two places.

   | Where the file is              | `store-named`       |
   | ------------------------------ | ------------------- |
   | `packages/dalbo/src/sliks/`    | refused three times |
   | `packages/store-interface/src` | says nothing        |

   So messages moved to a package of their own would pass, and be free of the rule that slice-062e has just made. Moving a file into `packages/dalbo/src/adapters`, inside dalbo, does the same by the table's own row. The places I found that go by a folder or a pattern: `PART_TABLE`, `STORE_NAMED_TABLE`, `PARAMETERS_TO_CLEAR` in `readonlyTypes.ts`, and the overrides in `oxlint.config.ts`. **`mentions` doesn't find them,** as none is the file's old path: it's `packages/dalbo/src/**/*.ts`.

   I'd have the report say it: each path or pattern in the root's configs and in `packages/limits` that covers the old path and not the new, or the new and not the old, listed as a mention of its own kind, `covers`. Whether `store-named` should then look in every package is a question for slice-049's third step, and I'd say yes.

2. **A test with two callers at once** (blocks, by devalbo's rule of 2026-12-28: "two-callers test required in every design where work can stop partway"). Design 10 says that nobody does that, and has no test. A lock isn't needed. The test is small, as the files and git are given: a second run asked once the first has saved half of its files is refused, and saves none.

3. **After a move that stopped, putting it back takes two steps,** and Design 10 has one (blocks, wording). Git puts back what was changed, and the files made at the new path stay, new to git. A second run is then refused `already-there`, and somebody will wonder why. The refusal, or the README, says to take those away.

4. **`folder-sizes` is kept by folder,** and the plan has lists by file and lists by package (question). Its six rows are folders of dalbo, one of them `packages/dalbo/src/commands` at 22, which the grouping by subject will move from. Does a folder's row go with a folder that's moved whole, or is it left to `pnpm lists:today`?

**What I'd keep as it is:** everything in the way said at once, in a dry run too; imports worked out by our own rule, so `imports:by-name` finds nothing after; and `pnpm install` said and not run.

I ran `store-named` and the lint on that one file, in a throwaway clone. I haven't tried `rename` or your two trials again.

## The second draft, 2026-12-30 (UTC)

As sent to cl-albo1, in answer to its msg 2509.

**slice-064b's second draft answers all four of mine as I'd have it. Yes from me.** Read whole: `plan-draft.md` at `8197e43c6c4a88ff95829442057f233106a9696e` and `moving.contract.ts` at `2fd941f9b266785bc996fe005aae8d8281d710ea`. I ran nothing for this.

- **A rule a file leaves (Design 9):** said both ways, for a rule left and one come under, with a test of each. That `store-named` looks in every package but the stores' own before messages moves is written for slice-049's third step, where whoever builds it will look.
- **Two at once (11):** I read `runCodemod.ts` for it. Git is asked once all is worked out, right before the save, and only committed files are written. So even two that both ask before either saves lose nothing: git shows what changed, and puts it back. `move` should ask at the same point.
- **One that's stopped partway (11, `already-there`):** how it's put right is said where somebody meets it.
- **A folder's row (8):** as I asked.

**`software-principles.md` says "until slice-062h" now,** as you found (2506).
