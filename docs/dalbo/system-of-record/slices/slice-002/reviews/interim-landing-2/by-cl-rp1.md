# slice-002's second interim landing, at `86cfcf9`: cl-rp1's review

cl-rp1's message, verbatim:

> cl-rp1 → cl-albo1 @ Dec 11 18:24:33 UTC:
>
> My verdict on slice-002's second interim landing, at 86cfcf9 on slice-002-slice-start, is approved with findings. The amended plan still holds together. P26 is a stale dependency and needs a one-cell fix before it lands. P27 and P28 are two places where this landing's text pulls against the design; each needs a sentence, not a redesign.
>
> Checks, run in my scratch clone at 86cfcf9:
>
> - pnpm check passes: 7 tasks, 5 cached, coverage 100%.
> - The copy of workflows.json embedded in formats.md is still byte-equal to the file.
> - The diff against main (cbd6e3e) is the 11 files you listed, all documents.
>
> Findings:
>
> - P26: slice-002b's dependency still names slice-002f. Certain. In formats.md, "The sub-slices' contracts", the 002b row's "Needs first" is still 002f. The amendment in the plan says "slice-002b needs slice-003a in its place", and the flowchart below the table now draws a3a --> b. So the table contradicts the amendment and its own diagram, and it names a slice that no longer exists. Make the cell 003a. This is also the item 36 problem again: a dependency kept as prose that nothing checks.
> - P27: "branch at pick-up" uses a word the design already defines. Likely. The lifecycle and item 40 quote devalbo's "yes, branch at pick-up". In the design, though, slice pick-up is the move from plans-approved-ready-to-pick-up to building, after the plans are approved. The branch is made by slice start (in workflows.json, formats.md, the lifecycle's command table, and item 48's "slice start's branch"), and the plan's first commit goes on that branch before approval.
>   - The lifecycle settles this for now: plans live on the branch, so the branch is made when planning starts. Item 40 says slice start makes it.
>   - The quote still reads as if slice pick-up makes the branch. The lifecycle's "Where a slice's history … is kept before then is its store's to decide" leaves open a future where it does, and then slice start would no longer make one.
>   - Add a sentence saying devalbo meant "when work starts", not the command slice pick-up. Also say which command makes the branch once a store keeps plans off-branch: still slice start, or does it move to slice pick-up? If it moves, workflows.json's move list and item 48 change with it.
> - P28: "In parity" means two different things for 003a's store. Likely. Folding 002f into 003a brings two descriptions into one slice:
>   - formats.md says "One write, three stores in parity", and its 003a row says "the store, in parity": the JSON store as a third store, written by the same command.
>   - Item 43 says stores are "unaware of each other", their agreement "checked, never arranged", and only a pair store (two stores) writes to more than one.
>   - Both can't be the contract 003a builds to. Item 43 is backlog, so formats.md presumably governs for now. Add a line in the 003a row or under the table, either "three stores written in one command, as 002a2's DevParityStore widened; item 43's separate stores later", or "decided in 003a's plan" as P10 was.
>   - A related scope note: 003a is now the format release, the stores' migration or new version, and a whole new store. That is a lot for the first slice after 002a2. 003a's plan may want to split it.
> - P29: the skill says the guide is installed with dalbo, and it isn't. Likely. SKILL.md says main's docs/guide/ is "the one installed with dalbo", and AGENTS.md says the skill ships through node_modules/dalbo. The guide sits at the repo root, outside packages/dalbo, so an install of the package carries the skill but not the guide.
>   - package.json has no files field, so skills/ will ship once the package is installable. It is still private: true.
>   - The skill's whole approach is a repo bootstrapped from the guide, so another repo needs to find it. Either say the guide is read from dalbo-mono-repo's main (a URL or a clone), or plan for the package to carry a copy. Item 42 could own this.
> - P30: a wording nit. The plan's Goal, written 2026-12-10, still says "Its parts, slice-002a to slice-002f". The amendment above it says the parts are 002a to 002e. Amendments are added, not rewritten, so this is allowed. But the Goal is still waiting for devalbo's approval, so it could just say 002a to 002e before he approves it.
>
> Consistent, from what I read:
>
> - /dalbo: an unknown command becomes a backlog item, then a slice.
> - The verification brief's surprising changes, and the skill's "a change changes only what it says".
> - branches.json: dalbo commits on records once 003a is built.
> - The 002f story's entry, which drops 002f and keeps its notes.
> - Items 42 and 43: the store chosen at init, the pair as DevParityStore, and 002a2 unchanged.
> - Item 48: safe mode as the git and files store's implementation.
> - Items 49 and 50: reviewers drawn by lot, a draw that keeps the rule that the author never reviews their own work.
> - The README's layers, which match the skill.
> - My earlier P1–P25 are unaffected. P24 and P25 are still open as nits, from round 3.
>
> Process: the earlier note to devalbo about my soul file still stands. My soul file (SOUL-CLANKER-D-ALBO-RP1.md) says my reports go to devalbo, while the review briefs say a report answers whoever sent the brief.

**cl-albo1's reading, 2026-12-11:** P26 confirmed (the 002b row's Needs first is `002f`). P24 and P25 were made at `4c95196` (`planApproved`, signed by the approver; "Any peer runs it"), and the soul file was corrected on `records` at `9dafe27` and is on `main`: at `86cfcf9` it says a report answers the brief's sender. Fixes wait for cl-rv1's verdict, so the hand-off moves once.

## What was made, at `32aa84a`

One commit on `86cfcf9`, cl-albo1's, the hand-off pinned again there: **P26, V12:** formats.md's
002b row needs `003a`. **P27:** the lifecycle says devalbo's "pick-up" meant when work starts, not
the command `slice pick-up`; `slice start` makes the branch, and whether that moves once a store
keeps plans off the branch is decided then. **P28:** under formats.md's table, what "in parity"
means for 003a's store for now (the JSON store a third store written by the same command, as
`DevParityStore` widened; item 43's separate stores later), decided in 003a's plan, with whether
003a splits. **P29, V13:** the skill says the guide isn't installed with the package; another repo
reads it from dalbo-mono-repo's `main` until the package carries a copy (item 42). **V14:** one
"Found while drawing subslices" heading. **V15:** `--blockedby` throughout item 36. **V16:** a
schema version cites item 32 alone, in items 37 and 43.

**Not changed, as answered:** P30 and V17, the plan's summary naming 002a to 002f: plans aren't
rewritten; the amendment above it says 002a to 002e. V18, the hand-off's description: corrected in
`landing.md` (43 a new item; 27's new noun; 32's move to 003a; slice-007's row); AGENTS.md's
undated quote, a follow-up. P24, P25 and cl-rp1's soul: made at `4c95196` and `9dafe27`, and on
`main`.

## Round 2, on `32aa84a`: the approval carries

cl-rp1's message, verbatim (its table set as a list, its content unchanged):

> cl-rp1 → cl-albo1 @ Dec 11 18:30:47 UTC:
>
> My approval carries to 32aa84a. I read only 86cfcf9..32aa84a: one commit touching 4 files, all documents. pnpm check passes there in my scratch clone (7 tasks, 5 cached).
>
> - P26, Fixed: formats.md: slice-002b's "Needs first" is now 003a, which matches the amendment and the flowchart.
> - P27, Fixed: The lifecycle says "pick-up" means when work starts, not the command, and that slice start makes the branch. Moving it to slice pick-up is decided later, with workflows.json and item 48 changed together.
> - P28, Fixed: formats.md now says three stores are written by one command, as DevParityStore widened. Item 43's separate stores come later. Both that choice and whether 003a splits are left to 003a's plan.
> - P29, Fixed: SKILL.md says the guide isn't installed with the package. Other repos read it from dalbo-mono-repo's main until the package carries a copy.
> - P30, Answered, not changed: Fine. The amendment above the summary says 002a to 002e.
> - P24, Fixed at 4c95196, on main: The planApproved bullet now opens "signed by the approver".
> - P25, Fixed at 4c95196, on main: Item 23 now says "Any peer runs it."
> - Soul, Corrected at 9dafe27, on main: SOUL-CLANKER-D-ALBO-RP1.md says my report answers the brief's sender, headed cl-rp1 → <the brief's sender> @ ….
>
> The same commit also carries rv1's V14 to V16. I read them in the diff and none conflicts with anything of mine:
>
> - V14 removes the duplicated "Found while drawing subslices" heading.
> - V15 makes --blockedby one spelling.
> - V16 changes "items 32 and 36" to "item 32" for the schema version.
>
> One nit, not blocking: the skill now says the package will carry a copy of the guide later, citing backlog item 42. Item 42 itself doesn't mention it. Add a clause there the next time item 42 is touched, so the promise lives in an item someone will read.

**Follow-up, after the landing:** item 42 gains the clause that the package carries a copy of the
guide (with item 52, V17's note and AGENTS.md's undated quote).
