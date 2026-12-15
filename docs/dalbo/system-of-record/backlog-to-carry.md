# To carry to `main`: backlog items, and words for AGENTS.md and the plan template

Drafted on `records` and carried into `docs/requirements.md` on `main` with the next slice's docs, as the backlog is kept
there (slice-016b's Design 5 does the same for commands named between slices). Each goes in as worded here, and leaves this page
when it has.

95. **Spike: substores, what a store is for.** devalbo, 2026-12-14: "maybe we should have the concept of store types as well... we
    have a default "system of record" store, but there could be a "messages" substore which is kept differently than a
    "documents" store... let's not box ourselves out of that as we do this design, and put the concept in a slice for a future
    spike/investigation"; then "part of the spike will be evaluating what potential substores we have already"; and of its
    place, "substore spike is for later". `StoreType` and `SubstorePurpose` (devalbo: "maybe we really want SubstorePurpose?").
    The guide's concepts, "Substore". _Needs first:_ nothing; not before slice-012.
96. **dalbo on a plain folder of documents, no repo, every change made by hand.** devalbo, 2026-12-14: "make sure that if there is
    never a repo, dalbo can still work on just a directory of documents where stuff is tracked but all done manually". Refused
    today, `ROOT_NOT_FOUND`. The guide's concepts, "A folder with no repo"; the style guide's "Git only behind its interface".
    _Needs first:_ item 93, the repo interface.
97. **Several repos, or contexts: short ids within one, qualified across, as references are.** devalbo, 2026-12-14: "if we can
    handle multiple repos, we might need to have a "single repo context" so that slices per repo stay distinguished with
    shorthand"; then "multiple repos is a "context management" UX type of problem especially when it comes to "referencability"... i think context management/whatever URL concept there is is going to be have to be based on comm/reference/substitution patterns"; "keep slice id/multiple repos or contexts in the backlog". A JSON store holding two repos'
    rows shares a page between their `slice-001`s (cl-vk7 msg 114). The guide's concepts, "Repo". _Needs first:_ a second repo
    using dalbo (bfg-mono-repo); item 27, references.
98. **A JSON store made by `facts import`.** `facts import` takes a store's type (`DALBO_STORE`: `sqlite`, `evolu`, `parity`) and no
    root, so a zip can't become a JSON store; one is made by `init`, then filled with `facts copy` (slice-003a3, Design 6). Found by
    cl-rv1 at slice-003a3's reconciliation (its msg 107): IMPORT-01 to 03 are skipped in `features-json`, and `importRoundTrip`
    isn't over `json`. _Needs first:_ slice-003a3.
99. **Under `TEST_DALBO_STORE_DIR`, git is asked for the repo's name when `package.json` has none.** `repoOf` falls back to git
    there, though `ports.ts` says git is "never asked" under test. No test reaches it, since every test's workspace has a name;
    found by cl-rv1 running `init` in a scratch folder with no repo (its msg 107). Maintenance the tests cover once one does:
    no halves (planning.md, Exceptions). _Needs first:_ nothing; item 93's repo interface, if it comes first, holds it.

## Words for AGENTS.md

**In "At a session's start, catch up"**, in place of `(…, the one that names you: every clanker's are in that folder)`:
`(…, the one that names you, and only yours: another clanker's is read only when devalbo says)`.

**In "Each agent has areas of its own"**, its heading `only it writes there, and anyone reads` becomes `only it writes
there, and what it hands over is read`, and at its end: **Read your own; ask for what's another's** (devalbo,
2026-12-15: "all clankers should only look at their own session transcripts, unless EXPLICITLY told to look at another
clanker's transcripts... this goes for all implicitly "owned" data; if you think something might be useful, you should
ask"): a message box is read when devalbo has you poll, and a branch, head or file when a message names it or its writer
says it's ready; anything else of another's (transcripts, worktree, scratch folders, a draft not handed over) only when
devalbo says, asked first with what it's for. The guide's principles, "Read your own; ask for what's another's".

## Words for `docs/dalbo/plans/TEMPLATE.md`

**Its `## Closeout`**, in place of "Filled in when the slice ends, landed or not, and committed as the branch's last
commit: …": "Written after the land, by the slice owner, in `closeout.md` in the slice's folder on `records` (devalbo,
2026-12-15: "Closeout shouldn't really go until the land is completed into main"; merging.md 5); a slice stopped
unlanded is closed out the same way. It holds: …" and the list as it is. **Its `## Retro`:** "Written after the
closeout, in `retro.md` beside it (merging.md 5)."
