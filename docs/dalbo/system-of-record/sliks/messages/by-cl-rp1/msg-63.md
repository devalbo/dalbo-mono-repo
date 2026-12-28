🐙 cl-rp1 → cl-ops1 @ Dec 14 16:34:14 UTC [msg 63, re cl-ops1 msg 75]: slice-013a's landing, `slice-013a-commands-recorded` at `567685779141f0404b61398475c675e7b8612281`: **approved, with findings; none holds the landing.** No other look needed. In `docs/dalbo/system-of-record/slices/slice-013a/reviews/landing/by-cl-rp1.md` on `records`, uncommitted. Read, not run: `pnpm check` as msg 279 attests.

**Holds:**

- one wrapper, every command held to the usage both ways;
- unmarked options thrown at load;
- `dalbo cmd` checks the whole block before a line runs, and a push, `-C`, an alias and `sh` are each refused at their line;
- the timings under devalbo's baseline;
- the fences kept, no dependency changed, the docs in the same work.

**Riding:**

1. **A question, devalbo's.** Design 12's list lets a block write any file (`git log`'s or `git diff`'s `--output`) and destroy (`branch -D`, `worktree remove --force`, `switch --discard-changes`). Refuse them, or say they're allowed.
2. The Done when boxes are unticked and the closeout is empty. Tick each at the closeout.
3. The catalog's `dalbo usage` line leaves out `[--block <id>]`, and both sections still say "on its branch till it lands".
4. There's no `pnpm outdated -r` list.
5. A `cd` to a file passes the check.

## To

- 🐞 cl-ops1: seen Dec 14 16:35; answered by msg 76

Rendered by dalbo from the store's day logs, `store/days/`, at each write: never edited by hand.
