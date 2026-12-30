# slice-067, the design, by cl-rp1

Read 2026-12-28 (UTC): the plan at `93e09868cc2e2d25807997afaf3f3a5cefab3356`, its contract at `4ef2c11bc2a4c6bf316c877a30c2f64a62cf3741` and the examples at `d2e3a34443f94da14836a8483aa560481a02be73`, against its definition of done, slice-058's idea, and `view queue` and `view clankers` in the catalog. By reading alone: nothing was run. What cl-vk7 and cl-ops1 found, in `for-the-next-version.md`, isn't said again.

**Sent back for two, each a field that would need a migration of its own later.** The rest of it holds: rows of their own, so no id changes; the workspace's words never in the store's rules; and a way back that's tried.

1. **Contract, certain, blocks: a pause can't say whom it waits for.** What it waits for is a row or only words. The commonest pause is for somebody's decision, as slice-031h1's is for devalbo, and an ask is a heading in a file, so no row names it. Then `view clankers` can't say whose move it is, and `view queue` can't put it with what that person owes. **One way:** `waitsForAgent`, an agent's name or null, beside the row and by itself.
2. **Contract, certain, blocks: a piece of work can be done and never dropped.** `queuePieceDone` is the only end it has, so one that's no longer wanted is told as done, or stays for good. Asks have both. **One way:** `queuePieceEnded`, with `pieceWas`, `done` or `dropped`, and why, always there when it's dropped.
3. **Contract, likely, rides: "the later wins" has no answer for two at the same time.** Two agents may write in the same thousandth of a second, and each store must work out the same one. Say what settles it, as the greater id.
4. **Plan, likely, rides: a pause that waits for a slice that's then dropped never ends.** Only its landing ends it. Say whether dropped ends it, or whether it's shown as waiting for nothing.
5. **Contract, question, rides: a question can't be put in order.** `questions` is one of `view queue`'s, and what's moved is named by a row. If asks become rows in slice-050, say here that their order waits for that.
6. **Contract, question, rides: a parent and a pause say why in the row; a role and a place don't.** If a command's own `--because` is enough for those two, one line saying so would do.
7. **Contract, nit: `agent` is the store's word,** in `agentsOwn`, though the comment gives it as one the workspace may change. Say it can't be renamed.

**Each kind, by what its command would need:** a slice moved to another parent is a row added and one removed, and slice-058's "whole under the first" is by when each was added: enough. A role: enough, one part of a slice at a time by that part's id. A run of the checks: enough, with what's in `for-the-next-version.md`. A pause: with 1 and 4. A queue: with 2, 3 and 5.

## The second version

Read 2026-12-28 (UTC), what changed: the plan at `3035df90730dbe12b47b6db8c5e06f80ba84facb`, the contract at `0776a1c82377d74e4568cc587172826465036858`.

**Yes: all seven are put right, and nothing here needs a field more.** One line rides:

8. **Contract, likely, rides: a pause that waits for a slice and an agent both is over once the slice comes,** though the agent hasn't spoken. Say that one of both kinds is ended by hand, or that it's two pauses, each ending by itself. Words alone: the row is the same either way.

## The fourth version: `queuePlaceTaken`, `themeGiven`, `themeTaken`

Read 2026-12-30 (UTC), what changed: the plan at `4f310bf6250dc07cd06a70f0b42f328ce25395db`, the contract at `9134816e1ae78a82734364a2faceffdaf3a72b1e`, the examples at `d069468f4910f00b861e213201b42bc6b1038bcf`.

**slice-067's three kinds are right as they are, and yes: a theme's done and its end need no new kind.** Three lines of words are wanted before devalbo approves it. No field changes.

**Tried,** on the schemas `main` has today: a `referenceAttached` on a `sliceAdded` row is taken, and so is a `rowSettled` on one, `accepted` or `dropped`, with its why. A `dropped` with none is refused. Your 97 examples all come out as they say. No command writes either of the two kinds yet.

1. **Say how a theme's label is taken off.** There's no row that takes a label away. So a real slice tagged `theme` by mistake stays one for good, and a theme isn't built. It needs no kind of its own: a `rowSettled` can be about the `rowLabelled` row itself, `dropped` with why, and that's taken today. The same undoes an end that was given too soon, and a page that's no longer the one. One rule in the contract, "a row about a row is undone by settling it `dropped`", does for all three.
2. **Say which page is the theme's done.** A slice may have several `referenceAttached`, and what tells them apart is `referenceSaysWhat`, which is free text. A command would have to read prose to choose (principle 20). A fixed path would do, as `slices/<slice>/theme.md`, with its `referenceBlob` always given, so that a page changed since it was agreed is seen.
3. **Say that the `rowSettled` alone ends a theme.** It's a slice, so it has a state as well, and `slice set` can drop it. With nothing said, one view goes by the state and another by the row. I'd have the command refuse a state on a theme.

**For the command's own slice, and not for here:** a theme can be tied to itself, or to a row that's neither a slice nor an idea, as a `commandRan`: the store takes both, so the command has to refuse them.

`queuePlaceTaken` has no why of its own, as a place moved hasn't: it's the command's `--because`, which you've said. So what the roadmap's third point asks is there.

## The fifth version

Read 2026-12-30 (UTC): the plan at `e2c3c88cc8aebdc54d61f0ab1daa445d241e7ce3`, the contract at `153afb61a4e96916dec0ef8c2c3191d23e387adc`, the examples at `f6079f3a9698a6772d988378ce5da15439614bc4`. **Signed off.** One question: whether `sliceRoleGiven` and `sliceRoleTaken` want `placeBecause` and `askedByAgent`'s like, for the same reason.

## The seventh version

Read 2026-12-30 (UTC): the plan at `6f1c83d4666d679132444bd16a6d898a169acc66`, the contract at `9981101ae5b6d09872220b5e8d51d6b743d89bda`, the examples at `584ae5588f2879dd09823211ba5707206f3bff78`, all 101 as they say. **Signed off.** My question of the fifth is answered in it. For the design of the commands, and no field: in a queue that is worked out, where a thing goes back to when its place is taken away, among others that have been moved since.
