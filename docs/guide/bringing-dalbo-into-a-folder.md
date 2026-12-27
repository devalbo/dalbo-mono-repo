# Bringing dalbo into a folder with no repo

For a clanker starting work in a project that isn't a git repo: a folder of documents, where the work is tracked the
dalbo way and every change is made by hand (devalbo, 2026-12-14: "make sure that if there is never a repo, dalbo can
still work on just a directory of documents where stuff is tracked but all done manually"; 2026-12-15: "i have a new
non-repo project i'd like to start using dalbo"). Read it whole before anything else.

**dalbo's code doesn't run there yet.** Every dalbo command in such a folder is refused, `ROOT_NOT_FOUND`, `init` too
(tried on a scratch folder, 2026-12-14): dalbo finds its root by `pnpm-workspace.yaml` and names a repo by its first
commit. Making it work is backlog item 96, which needs item 93 (the repo interface) first; what's in the way is in the
concepts, [A folder with no repo](concepts.md#a-folder-with-no-repo). Until then, **the whole of dalbo is done by hand,
from this guide**, as dalbo was bootstrapped: the guide says what each command does, and a clanker does it
([bringing dalbo in](bringing-dalbo-in.md), and the `dalbo-init` skill).

## Where to read from: `main` only

**Only what's published on dalbo-mono-repo's `main` is used** (devalbo, 2026-12-15: "i only want it to use the
"published" version on main"): never its `records` branch, a slice's branch or a worktree, which hold what isn't
reviewed or landed yet. The main checkout is `/Users/ajb/Projects/devalbo.com/dalbo-mono-repo`, kept on `main`; read
what's committed there, `git -C /Users/ajb/Projects/devalbo.com/dalbo-mono-repo show main:<path>`, so nothing
uncommitted is read. Reading is all: nothing is written in dalbo-mono-repo, and no `git fetch` or `pull`, which are
devalbo's.

- **The guide:** `docs/guide/`. Start with `README.md`, then `concepts.md`, `principles.md`, `commands.md` (the
  catalog: what each command does, built or not), and `processes/` (planning, building, reviews, messages, dailies,
  roles).
- **The skills:** `packages/dalbo/skills/dalbo-init/SKILL.md` (bringing dalbo in, and whether it fits) and
  `packages/dalbo/skills/dalbo-work/SKILL.md` (working day to day).
- **The templates** for every kind of document: `docs/dalbo/system-of-record/templates/`.
- **dalbo-mono-repo's own `AGENTS.md`**, as an example of the rules a project's `AGENTS.md` carries. Its git, pnpm,
  test and store rules are that repo's, not yours.

## Keeping up to date

**Which `main` you've read is written down:** the project's `AGENTS.md` names the commit of dalbo-mono-repo's `main` its
rules were brought from (`git -C /Users/ajb/Projects/devalbo.com/dalbo-mono-repo log -1 --format="%h %cs" main`).

**The changelog is a page a day** (devalbo, 2026-12-17: "i'd like a single changelog per day for project subscribers to be able to review and understand what's new since the previous one"): `docs/changelog/<yyyy-mm-dd>.md`, begun by the day's lands and finished with the daily (before 2026-12-17, the dailies themselves, `dailies/<yyyy-mm-dd>.md`), each saying what
landed on `main` since the last: dalbo's commands, the stores and formats, and **the process and rules**, the part that
changes how you work here ([the dailies](processes/dailies.md), part 0). When devalbo says to catch up:

1. Note `main`'s commit now, as above.
2. Read each daily on `main` dated after the one you last read, its "The process and rules" and "dalbo's commands" first.
   What landed after the newest daily: `git -C /Users/ajb/Projects/devalbo.com/dalbo-mono-repo log --first-parent
   --oneline <the commit you last read>..main`, and the guide's pages it changed, read from `main`.
3. Bring what applies into the project's `AGENTS.md` and souls, as a change for devalbo to approve, and the new commit
   with it.

**dalbo's code, when it runs here** (item 96): only `main`'s, as dalbo-mono-repo's own clankers use it on the shared
store.

## At the start

1. **Ask devalbo which soul you are,** before anything else. A new project's clankers have new souls, written with
   devalbo, kept in the project's own folder (below). Your name is `clanker-<project>-<id>`, signed short as `cl-<id>`;
   devalbo picks it.
2. **Check `DALBO_CLANKER`** (`echo $DALBO_CLANKER`). devalbo starts each session with it set (`DALBO_CLANKER=cl-<id>
   claude`). If it's unset, or names another clanker, say so loudly, with the command the session should have been
   started with.
3. **Is dalbo a fit here?** Ask, as `dalbo-init` says, under "First: is dalbo a fit here?": what the project wants from a
   record of its work, and whether there are enough agents for the workflow, an author and two reviewers who aren't the
   author. If it isn't a fit, say so plainly. Record the answer either way: it's the first thing written.

## The folder's shape

The same documents dalbo-mono-repo keeps on its `records` branch, in the project's folder instead of on a branch. Give
devalbo the layout to approve before making it. Suggested:

```text
<project>/
  AGENTS.md                         the project's rules for agents, read first (from dalbo-mono-repo's, cut to what applies)
  dalbo/
    requirements.md                 the backlog: each item with devalbo's words quoted, dated, and what it needs first
    roadmap.md                      what's underway and what's next
    by-hand.md                      a dated line for each dalbo command done by hand
    souls/SOUL-<NAME>.md            each clanker's soul
    slices/<slice>/                 a slice's plan, notes, reviews, landing, from the templates
    messages/by-<agent>/msg-N.md    each agent's message box, one file a message
    dailies/<yyyy-mm-dd>.md         the day's daily
```

Every name here is a suggestion; devalbo's choice is what goes in `AGENTS.md`.

## How the work goes

Everything in [processes/](processes/README.md) holds, except what needs git or dalbo's stores:

- **`/dalbo <command>`, by hand.** Look the command up in the catalog and do what it would do, writing documents only,
  then add a line to `by-hand.md`: the command as typed, who handled it, what was done, and the backlog item that would
  build it (most will be item 96). A command not in the catalog: say it doesn't exist, and ask what it should do. Give
  the catalog's errors (`AGENT_REQUIRED` for `poll` with no agent). Never run dalbo itself here, and never point it at
  dalbo-mono-repo's shared store.
- **Facts dalbo would record** (a slice added, assigned, started, set; a review; an approval) are written as dated lines
  in the slice's `notes.md` or the roadmap, signed by whoever's act it is, quoting devalbo where it was their decision.
  These are the rows dalbo will one day take over, so write each as its catalog entry names it.
- **No branches, no commits.** A slice is a folder. What a review was of is named by the document's blob: `git
  hash-object <file>` reads a file and prints its hash with no repo needed. With no git the reviewed text is gone once
  it's edited, so ask devalbo whether a reviewed document's copy is kept, and where, before the first review.
- **Messages go through devalbo** (devalbo, 2026-12-09: "ALL COMMUNICATION GOES THROUGH ME!!! I SEND ALL MESSAGES FROM
  CLANKER TO CLANKER!!!"): write it in your box, `<from> → <to> @ <Mon D HH:MM:SS> UTC [msg N]:` first, and give devalbo
  the short form to paste. A message is never edited once it's sent. Read messages only when devalbo says (`/dalbo poll
  --self`, or a pasted message), and do what they ask.
- **Each agent writes only in its own areas:** its message box, its own notes, its scratch folders. Anyone reads.
- **Every write that's devalbo's stays devalbo's:** an approval, a decision, a change to a shared document they haven't
  given to you. Ask, giving the exact words.

## Rules carried over

- Never use devalbo's credentials without asking: SSH, tokens, the keychain, `gh`.
- Keep devalbo's email and personal details private.
- Look only at your own session transcripts and what's handed to you; ask before reading anything else that's implicitly
  someone's (devalbo, 2026-12-15).
- How you behave is kept in the project's `AGENTS.md` and your soul, not in memory files; write a rule there the turn you
  learn it, quoted and dated.
- Remember accurately: say when a number is an estimate, and when something wasn't kept.
- Notice what's done by hand that dalbo should do, and say so: that's what this project teaches dalbo, through item 96.

## What's still open

To ask devalbo at the start, not decide alone: the folder's layout; the souls and their roles; where reviewed copies are
kept; whether `by-hand.md` and the backlog are the project's own or carried back to dalbo-mono-repo's (item 96 learns
from them either way, through cl-albo1).
