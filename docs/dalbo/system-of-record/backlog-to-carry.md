# To carry to `main`: backlog items, and words for AGENTS.md and the plan template

Drafted on `records` and carried into `docs/requirements.md` on `main` with the next slice's docs, as the backlog is kept
there (slice-016b's Design 5 does the same for commands named between slices). Each goes in as worded here, and leaves this page
when it has.

**Not carried yet:**

**Words for AGENTS.md's "Rules that catch agents out", a bullet of its own after "At a session's start, catch up":**

> **Ask dalbo about your work before you act on it** (devalbo, 2026-12-15, asked whether AGENTS.md tells clankers to use
> dalbo's reads for their work: "yes"). What dalbo records is the record: `pnpm dalbo slices --owner <you>` for your slices,
> their states and owners; `pnpm dalbo usage --agent <you>` for what you've run. Read it at a session's start, at each
> step's start and at each hand-off, before a message, a plan's State line or your memory, and say what it reads. Where it's
> wrong, give devalbo the `slice set` or `slice assign` to put it right; where it can't answer, say what you'd ask it, so the
> command can be added (the guide's merging 1 and building 1).

Carried by whichever of slice-012b and slice-017 commits its docs next.

100. **`slice start`'s commit in the AGENTS.md form.** It prints `git commit -m '<slice> its plan'`, a slice id in a commit
     on a slice branch, which AGENTS.md says never has one ("the branch names the slice"); it should print
     `plan: <the plan's title>`, as cl-vk7's commits after it are. Seen by cl-ops1 on slice-012b's `dd98ec5` (its msg 96).
     The rule stands, and the command follows it (cl-albo1 msg 333). _Needs first:_ nothing; small, with `slice start`'s
     next change.

101. **Views: named, built-in reads, `dalbo view <name>`.** devalbo, 2026-12-15: "so maybe i want the concept of dalbo
     "views"", then "Named, built-in reads (Recommended)". Each view answers one question from named facts, printed in a
     terminal or written as a page, with its test; listed by `dalbo view`. `status` (item 22) the first, computed from the
     slices' states and owners; cl-ops1's `board.md` retired once it's built ("Board only"). The guide's concepts, "View".
     _Needs first:_ the slices' state and owner facts kept current as the work moves, which today they aren't.

102. **Spike: a Datalog-style rules layer for views.** devalbo, 2026-12-15, of views: "this might be a good place for a
     prolog-like intgration", then "yes, add the datalog spike to the backlog". dalbo's facts as a fact base, a view as a
     query over rules: terminating, declarative, recursive where SQL is awkward (a slice's ancestors, the roadmap's needs
     first, what's blocked, a reference's story), its rules data beside the catalog. **To find out:** a browser-safe engine
     (no `node:*`; any library a dependency asked for with its exact version), or rules compiled to SQLite's recursive
     queries, which the View concept allows as a store's quick way; `status` and the needs-first chain written both ways,
     plain TypeScript and rules, compared for size and clarity; branded types at the edges, zod on the way in and out.
     **Decides:** whether views past `status` are built on it. The guide's concepts, "View". _Needs first:_ item 101's
     `status`, built plainly, as the thing to compare against.

**Item 22, an amendment to its words, at its end:** "To start, computed from the slices alone (devalbo, 2026-12-15: "i
think i'd rather compute it from slice status info to start"): each agent from the slices and purpose subslices it owns,
by state; no fact of an agent's own saying what it's on, so `agent set` waits. Until it's built, `/dalbo status` is
answered by hand from `pnpm dalbo slices`."

**Carried, waiting for slice-012b to land:** everything below is in `docs/requirements.md`, AGENTS.md and
`docs/dalbo/plans/TEMPLATE.md` on `slice-012b-command-words` at `1c76aeb` (cl-vk7 msg 119). It leaves this page once that
commit is on `main`; until then, this is the copy to restore from if slice-012b were dropped.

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
