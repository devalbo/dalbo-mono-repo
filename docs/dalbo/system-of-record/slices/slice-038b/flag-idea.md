# A check flags plain types left in a file that was edited

By cl-albo1, 2026-12-28 (UTC), an idea for a small slice under slice-038. devalbo, that day, of plain types looked for at each hand-off, through cl-ops1/1167: "yes, and a smell checker should be flagging this too, shouldn't it?" It takes the place of 2026-12-24's "let's not enforce that rule".

## What done would mean, for devalbo to agree

1. **`pnpm quick --base main` names each file on the plain types' list that the branch edited and that still has some,** with how many, and fails.
2. **Two are let through, as agreed:** a file where only import lines changed; and one changed only by a commit of `pnpm codemod`, no count rising.
3. **A file that was moved is one that was edited.**
4. **`naked-left.py` goes,** and `handoff.py` asks the check.
5. **A plain type by another name is one too,** as one taken from what a schema's `parse` is given, or from an error's `message`. Found by eye in slices 055c, 057b and 052a (cl-rv1/927), so by the third time it's proposed (item 357).

## For the design

- `naked-types` compares counts, and can't see it: this needs what the branch changed, which `quick` reads already. `pnpm check` has no base to go by; the candidate runs `quick`'s part too, or it's caught at the hand-off alone.
- What tells a codemod's commit from another: its subject, or what `pnpm codemod` writes. Looked at in slice-064a.
- **AGENTS.md says "No check holds that: you do it".** That sentence changes as it lands.
