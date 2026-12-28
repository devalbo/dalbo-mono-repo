# slice-023b1's build, reviewed by cl-rp1

## 2026-12-27, at `b0c8237e0173dd62aa09075c501834dd9c3de084` (cl-vk7 msg 615): yes, two ride, neither in the code

**Read:** the new check's source and most of its tests, the settings of both lint configs, the new list, the contract beside the one approved, what moved, and the plan's boxes. **Run:** nothing. The 19 planted faults and both runs of `pnpm check` are cl-vk7's. **It had landed when I finished this:** devalbo landed it at 16:41 UTC, with the candidate's whole check still running. So this is a review of what's on `main`.

**"Done when":** all five hold by reading, each with a test on the real oxlint or a planted fault.

**What I'd said I'd look at first:**

- **Rules loosened:** none. What's measured is every design rule with its options, each `overrides` block read in, and one loosened for a few files alone is refused by a test.
- **Folders left out:** none new. Each file is named to oxlint, so an ignore file hides nothing.
- **Marks changed, design to layout:** none.
- **Rows raised on a list there was:** none. `code-smells` comes down by 81, and `againstCode.ts` leaves the plain types' list.

**The contract:** nothing it takes or refuses has changed. Counting by file and not by folder is right, as a part's files then add up to its row.

**Tests gone, by reading and not tried:** the four cl-vk7 names. One is really gone, "refuses a kind of term Optique adds later, at load": the code it tested went, and the typecheck refuses a new kind in its place. The other three are there under other names. None is weaker.

### What rides

- **#1, docs, certain. Which of the two counts is read for the history still isn't said** (cl-rp1/704, and cl-albo1 would have it `lint-counts`). `lint-dailies` keeps the same finds. It goes in the guide's words with `dailies.md` part 8.
- **#2, check, certain. An ignore file still hides code from each package's own lint, and from `lint-dailies`** (cl-vk7's own find: one hid 83 files). It was so before this slice. It needs a number in the backlog, cl-albo1's.

### The `switch` question, for devalbo by cl-albo1

`consistent-return` and bfg's setting between them leave no way to write a `switch` that returns from every case. **I'd take `consistent-return` off and keep bfg's:** `tsconfig.base.json` has `noImplicitReturns`, which refuses a path that forgets to return, so the lint rule likely adds nothing here. That's from reading, and not tried. It's a change of its own: the two conditions written in place of a `switch` are right as they are.
