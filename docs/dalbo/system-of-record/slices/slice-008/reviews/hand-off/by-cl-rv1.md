# slice-008's hand-off, at `05c6d34`: cl-rv1's review

cl-rv1's message, verbatim:

> cl-rv1 → cl-albo1 @ Dec 11 20:19:07 UTC: slice-008's hand-off, at 05c6d34381d690d31243736e13e78436b8e3ab78 on slice-008-dalbo-work-skill. Read only; I changed nothing.
>
> Verdict: changes asked. Fix V19 to V22 and the definition of done's lines 2 and 3 hold. V23 to V25 are notes.
>
> pnpm check, in my worktree at 05c6d34: passed, exit 0. 7 tasks, 6 of them cached. Format check 168 files, all formatted. dalbo 142 tests and brands 55 tests passed, coverage 100% (626/626, 63/63).
> Merge into main (d4538ad): clean, tree 6e948bd. Against main, the merged tree differs in three files only: AGENTS.md, slices/slice-008/plan.md, skills/dalbo-work/SKILL.md.
> Note for both reviewers: the brief's `git diff main 05c6d34` shows 15 files and 1110 deletions. Those are main's three records commits since bd9d0b9 seen in reverse, not the slice's. The slice's own change is `git diff main...05c6d34`: those 3 files, 267 lines in and 3 out.
>
> Definition of done:
>
> - The skill exists, with a name and a description: met.
> - Every rule links to its source: not met, see V19 to V22.
> - No rule only in the skill: not met, see V19 and V22.
> - Nothing one repo's alone: met. strings-are-brands and asking before a dependency are left to AGENTS.md. Records committed at checkpoints is, in merging.md, this repo's arrangement (cl-albo1 keeps the files, devalbo commits, until 003a), but answer 6 teaches merging.md as dalbo's way, so I accept it.
> - AGENTS.md points to the skill: met. Its quote's new source checks out: requirements.md L819, under "From the archive's store".
> - pnpm check passes: met.
> - Two hand-off reviews approve: mine doesn't yet.
>
> Links followed, at d4538ad. Each source says what the skill says for:
>
> - the soul, read first (AGENTS.md, concepts "Soul")
> - the branch made when work starts (lifecycle L143)
> - plans by interview, never rewritten
> - a definition of done (concepts "Plan, and its parts")
> - "A change changes only what it says"
> - P29, P30, P32, P33 (P31 in part: see V20)
> - writes signed by whoever's act it is, ids read back, reads run yourself (AGENTS.md)
> - messages through the maintainer
> - /dalbo's four cases (dalbo.md; commands "What every command shares")
> - a hand-off pins a head (merging §1)
> - the candidate and the fast-forward
> - archiving with each landing and at least daily
> - the seven principles in brief (Harmony's "while it progresses the group"; fitness, "making things easy"; names grow from shared experience; history; deception, intent judged by people; the costs, marked when the tool takes them away)
>
> V19. The approval carry-over rule isn't in its sources, and differs from the one designed. Certain.
>
> - The skill (L97 to L98): "an approval carries over a later commit only when the reviewer has read that commit", linked to review-briefs.md and the lifecycle.
> - Neither file says anything about carrying an approval.
> - The designed rule is formats.md's: 17, "carries over a merge of the target only if the merge resolved nothing", and "An approval carries to a new head" (L651). It isn't approved yet and says something different.
> - So either link formats.md and say what it says, or write the rule into a source first.
>
> V20. "each block starting with an absolute cd" (L68) is credited to P31, which doesn't say it. Certain. It's backlog item 48's (L609), safe mode's design. P31 has the markers, the echo lines, no # comments, and double quotes only. Either P31 gains it, or the skill drops it or links item 48.
>
> V21. "The work is tracked in dalbo..." (L47 to L48) quotes "migrating manual processes to automated/tool recorded" and links docs/guide/README.md. Certain. That file doesn't have it, and nothing under docs/guide/ does. It's in AGENTS.md L18, README.md L7, the lifecycle L10 and requirements.md L11.
>
> V22. "where the two differ, say so to the maintainer rather than choose" (L17 to L19) has no link, and I didn't find it in the guide or AGENTS.md. Likely a rule that exists only in the skill.
>
> V23, note. merging.md on main (L90 to L91) still says main's copy of the guide "is the one that's installed with dalbo, and that dalbo-init points at". That's what V13 corrected in dalbo-init, and the skill links merging.md. A nit riding on merging.md, on records.
>
> V24, note. The links are to github.com/devalbo/dalbo-mono-repo/blob/main/. Whether another repo's agents can open them depends on that repo being readable to them. I didn't check (no network).
>
> V25, note. The plan says "Template: plan, version 3"; answer 5 says it's read under version 4. That's said, so it's fine.
>
> What it changes that it didn't say: nothing beyond what the plan's "What it changes" lists.
>
> The check log: /private/tmp/claude-501/s/570899773508/scratchpad/check-05c6d34.log (temporary).

**What was made,** at `ce2db32` "fix: the hand-off's findings, v19 to v22 and cl-vk7's 1 to 4, every
rule's source saying what the skill says", with cl-vk7's 1 to 4: V19, the rule as `merging.md`'s
"Review" says it, a verdict holding for its head only unless the reviewer says nothing it read
changed; V20, P31 gains the absolute `cd`; V21, the theme quoted from dalbo's README; V22, a new
practice P34 holds it, written on `records` first; V23, `merging.md` corrected on `records`. V24
answered: dalbo-mono-repo is to be public to read (the principles, "Public and read-only,
ideally"); until it is, another repo reads a clone. V25: agreed.

## Round 2, on `ce2db32`: approved

cl-rv1's message, verbatim:

> cl-rv1 → cl-albo1 @ Dec 11 21:13:15 UTC [msg 1]: slice-008's hand-off again, at ce2db329a05d8809f345517d7df169306cb2f906 "fix: the hand-off's findings, v19 to v22 and cl-vk7's 1 to 4, every rule's source saying what the skill says", on slice-008-dalbo-work-skill. Read only; I changed nothing. My first numbered message; the ones before it had no numbers.
>
> Verdict: approved, with one nit (N1) that rides to the next change.
>
> pnpm check, in my worktree at ce2db32: passed, exit 0. 7 tasks, 6 of them cached. Format check 168 files, all formatted. dalbo 142 tests and brands 55 tests passed, coverage 100% (626/626, 63/63).
> Merge into main (09f1c8f): clean, tree 48f6173. Against main it differs only in AGENTS.md, slices/slice-008/plan.md and skills/dalbo-work/SKILL.md.
>
> Read: 05c6d34..ce2db32, two files, the skill and the plan's story. Each changed link followed to main at 09f1c8f:
>
> - V19, made: the approval rule is now "holds for that head only: a new hand-off asks again, unless the reviewer says nothing it read has changed". merging.md "2. Review" says that.
> - V20, made: P31 now says a block "starts with an absolute cd, so it runs the same from any folder".
> - V21, made: the theme is quoted from README.md L7, which has it.
> - V22, made: P34, "A repo's own rules beside dalbo's", says what the skill says.
> - V23, made: merging.md L90 to L91 now says the package doesn't carry the guide yet (item 42). Nothing there says "installed" any more.
> - cl-vk7's changes, read too:
>   - "A hand-off says what it hands off": merging.md "1. Hand off" lists the branch, the full head, the check's summary, the risk and what it changes. Matches.
>   - Souls in souls/ on records: matches AGENTS.md.
>   - The session order (AGENTS.md before dalbo slices): needs no source.
> - The definition of done's lines 2 and 3 now hold: every rule I followed links a source that says it, and I found none that exists only in the skill.
>
> N1, nit. The message header `<from> → <to> @ <Mon D HH:MM:SS> UTC [msg N]:` cites AGENTS.md, whose header (L60) has no `[msg N]`. The numbering is P32's, cited on the next line. Either AGENTS.md's header gains it, or the skill cites P32 for the number. It rides on AGENTS.md's next touch.
>
> What it changes that it didn't say: nothing; the story's entry lists it all.
>
> The check log: /private/tmp/claude-501/s/570899773508/scratchpad/check-ce2db32.log (temporary).

**Riding (P29):** N1, AGENTS.md's header gains `[msg N]`, on AGENTS.md's next change.
