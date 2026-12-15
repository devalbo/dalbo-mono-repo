# Highlights: the fresh readers' sessions, and one with no clanker

By session, oldest first, and in each by day (UTC). See the [README](README.md) for how they were made.

## Session ba19b230 (no clanker)

2026-12-10 17:52 to 2026-12-10 17:54 UTC, 6 turns. A session with no clanker name where a failed `git push` is explained, and devalbo corrects the use of their SSH key.

### 2026-12-10

- devalbo pastes a failed `git push origin main` (missing or invalid credentials, a VS Code git socket refused). The reply: the keychain has no GitHub credential and VS Code's prompt is stale.
- devalbo asks "is it https vs ssh?" The reply: `origin` is HTTPS, and it had tested devalbo's SSH key.
- Correction from devalbo: "i don't like you using my keys without asking". The reply apologizes: it ran `ssh -T git@github.com`, which signed in as devalbo; it should have given devalbo the command. It says nothing else used devalbo's credentials.

## Session cafee960 (fresh reader)

2026-12-12 18:29 to 2026-12-12 19:06 UTC, 24 turns. A fresh reader reviews slice-002's formats.md (about 950 lines) at 966573e, interviews devalbo, then confirms cl-albo1's fixes.

### 2026-12-12

- The reader names what the document decides, what devalbo would be approving unasked, and what a first reader trips on. Two blockers: three different answers for the default store, and signing that contradicts answer 18.
- devalbo: "interview me for this; your output will be a file whose path you will give to me to return to the asker". Result: 15 decisions plus nits in a file.
- Default store, devalbo: "i want to operate all 3 in parallel for parity testing, but only the JSON store is what gets persisted... this might be a problem for parity testing if a DB becomes unrecoverable, but maybe we should do some type of "daily" backup process to try to compensate". A lost SQLite or Evolu store is rebuilt from the JSON store.
- Guard decisions: the builder is the handOff's author; planApproved compares "Any planPart author"; guardModule: "this should be driven by repos "system of record" store version... if they want to change guard module, system of record should reflect it", recorded as its blob in sliceWorkflow.
- Candidate evaluation, devalbo: "i think it should be defined by a "candidate evaluation process" as defined by the set of the packages/areas of code changes involved... for whole project, a candidate is the complete set of packages/areas". Direction now, design later (003c or after).
- 18:52 devalbo pastes cl-albo1's diff 966573e..2ec20da to check. The reader: most landed; one stuck hand-off route and a missing guard into main need fixing; one unrequested change (signer reads "--author, else the session clanker").
- 18:59 second diff to 715d6fd: fixes landed; answer 19 contradicted its fix, and guards that read `reviewAsked` need to run on the facts the command is about to write. 19:03 devalbo: "please confirm from sender... (or deny, if they're incorrect)". The reader checks each claim at bfeee85: all correct.
- 19:05 third diff 715d6fd..bfeee85: all landed (a-review-asked, MOVES_AMBIGUOUS, guards see the command's own facts). Nit: the kept interview lost code marks in the confirmations. Interview committed on records at dda9dcc.

## Session 4c3ebd2c (fresh reader)

2026-12-12 20:45 to 2026-12-12 21:06 UTC, 24 turns. A fresh reader walks devalbo through slice-003a1's plan design (own stores) at 3239750, by interview.

### 2026-12-12

- cl-albo1's brief (pasted) says: read only, no soul, sign nothing. The reader reads the plan and the code each design point names, and presents Design 1 to 5.
- devalbo: "interview me for these, write results to a file, and give me path to file at end when we're done". Later: "include my responses (with appropriate context) as part of the interview handoff".
- Design 1 (the sets): devalbo: "all updates and reads should be going through a single interface so that command/app logic stays consistent and this can be 100% unit tested and must be; store implementations should also be 100% covered, but yes, having each under its own project so different implementations can be evolved differently makes sense".
- Design 2 (default store): devalbo asks "what do we mean by default store? default in here or default when dalbo gets initialized in a new repo?" The reader explains; devalbo picks "Pair now; 003a3 decides".
- SQLite is not all or none under the exclusive lock; devalbo answers "something along the lines of 3... i think i was discussing this with another clanker, but it should get resolved ASAP"; later set to "003a1's first step". devalbo drops `partRefusal`, agrees the pair is exempt (dormant until 003a3), and has the re-run match author too.
- On approving, devalbo wrote: "ideally, facts will be collected/written in logical groupings so that there aren't many non-batch/transaction sets of facts... in fact, maybe that non-atomicity is a design smell". devalbo then chose "Principle; look again".
- Misread: the reader took "look again" as devalbo's own second read; devalbo: "oh, i thought YOU would re-evaluate the plan is how i read that". The reader re-evaluated and proposed the pair keep SQLite's write open until Evolu stores; devalbo adopted it.
- Result: design approved once cl-albo1 writes the changes in, with no other look. devalbo: "write the relay message to cl-albo1"; the reader gives a message (the file is in its scratchpad).

## Session 93465834 (fresh reader)

2026-12-12 23:47 to 2026-12-13 00:17 UTC, 27 turns. A fresh reader walks devalbo through slice-003a2's plan design (format release), in two rounds.

### 2026-12-12

- The brief names the sources (plan-draft.md, interview.md, cl-rp1's two review rounds, formats.md, code). The reader reads `records` at 86934f4 plus cl-albo1's uncommitted edits taking in cl-rp1's round 2 (A to C).
- Findings per design point: Design 2 bounds can break reads of stored facts that are longer than the new `.max()`; Design 3 canonical JSON uses `localeCompare` (store.ts:77); Design 9 count is six command files, not five; Design 8 dot in `slice-003a1.verification.a`; Design 10 `planned` is not in workflows.json.
- devalbo's answers: bounds "Prove it in the rehearsal"; fact id "Name RFC 8785"; migration "Explicit migrate".

### 2026-12-13

- 00:00 Design 10a, devalbo: "at the move only, but if we run into data troubles, we might need "god mode" commands to patch data up (e.g. shorten too long strings) rather than add code to compensate for data issues". slice-lifecycle.md moves to 003a2b.
- 00:02 devalbo on god mode: "a note for now, in case we need it; maybe we create a fact which can supercede facts that "got buggy"".
- 00:07 first verdict: "Another round". The reader lists the changes by section.
- 00:10 second reader brief (pasted). The second walk-through is on `dalbo facts migrate`, at records 63191d5. SQLite holds; Evolu keeps no version and makes any missing table on every open, so it does not hold as written.
- 00:16 devalbo picks: "SQLite's list, before any open", "Entry by entry, four cases", "Every store command" refused on an older store, "Copy aside first".
- 00:17 verdict: "Approve once written in". The design is approved once cl-albo1 writes the changes in, with no other look needed.
