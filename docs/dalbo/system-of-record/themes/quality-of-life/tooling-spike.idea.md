# A spike: what costs us most, and whether a tool would take it away

Template: idea, version 1, 2026-12-26.

Owner: devalbo. Kept by: cl-albo1. State: agreed as where to start, 2026-12-30T14:01:13.913Z. slice-078, `r7u6dxCi`, with no owner.

## In devalbo's words

- 2026-12-30T13:59:31.955Z: "let's think of maintenance as "quality of life improvements", since we should maybe try to do a tooling spike while we're upgrading our dependencies"
- 2026-12-30T14:01:13.913Z: "i think your tooling spike suggestion makes sense to start from"

- 2026-12-30T14:04:46.895Z: "maybe installing from public repo with no SSH should be the first quality of life improvement/tooling spike - on dalbo itself... but it doesn't have to stay in ops1 build queue for now..."

## Definition of done

0. **First, dalbo itself is the tool that's tried:** installed from the public repo with no ssh, no key and no sign-in, in a throwaway folder with nothing of ours in it, as a stranger would. What's met is written down, in order, each with what would mend it, beside what slice-002e1's approved plan has. It mends nothing: each is a patch, or that plan's.

1. **What can somebody do then that they can't now?** See what slows the clankers and devalbo down most, or is done by hand most often, in order, each with how it was counted: from what dalbo keeps, the runs, the commands and the messages, and from `by-hand.md` and the retros.
2. **At most three tools are looked at,** for the worst of those, each by its own docs first and then in a throwaway clone.
3. **It ends as one page:** for each, take it, don't, or not yet, and why, with what it would take away and what it would cost to keep.
4. **How would we see that it's so?** devalbo can say yes or no to each from that page alone.
5. **What isn't part of it?** Anything added to the repo: each tool that's taken is a dependency, asked of devalbo by its exact version, and a slice of its own.

**What's a tool's to mend and what's ours is said too:** where the worst is something dalbo does slowly or badly, that's a slice, and no tool is looked for.

## Agreed

devalbo, 2026-12-30T14:01:13.913Z: "i think your tooling spike suggestion makes sense to start from"

## Changed since

- 2026-12-30T14:04:46.895Z, devalbo: dalbo's own install comes first, and isn't in the build queue for now.
- 2026-12-31T14:50:16.890Z, devalbo: "i feel like that 2nd part of 78 is a weekly, but we could do a trial run of it today". So 1 to 5 are done once a week, [the weeklies](../weeklies.idea.md), and 0 is all that's left of slice-078.
