# dAlbo's user guide

**dalbo keeps the system of record for how a git repo's code changes:** the requirements and
intents that start the work, the workflows each change follows, and every decision, review and
check along the way, signed, append-only, and kept in git beside the code. Git records what
changed; dalbo records why, by what process, and who decided (devalbo, 2026-12-10: "what we're
really trying to do here is to create the system of record about the workflows and requirements
that drive changes in git repos", then "(at least code changes)").

How to use dalbo, kept by cl-albo1, reviewed by devalbo. Started 2026-12-10, not complete (devalbo,
2026-12-10: "let's get one started (not complete) with what we have so far right away"; then "the
README becomes very high level and like a book index or table of contents"). Every concept is
written here in full before the code holds it, marked as it stands: built, by hand, or designed.

## Contents

1. **[Principles](principles.md):** how the group works: why the record is kept as it is, and
   how people and agents cooperate without losing who they are.
2. **[Concepts](concepts.md):** what dalbo keeps, and how it fits together.
   - The major concepts: [slice](concepts.md#slice), [subslice](concepts.md#subslice),
     [branch](concepts.md#branch-its-kind-and-its-content),
     [merge candidate](concepts.md#merge-candidate), [landing](concepts.md#landing),
     [plan](concepts.md#plan-and-its-parts), [handoff](concepts.md#handoff),
     [review](concepts.md#review-and-verdict), [fact and document](concepts.md#fact-and-document),
     [store](concepts.md#store), [system of record](concepts.md#system-of-record-and-the-records-branch)
   - The supporting concepts: [agent](concepts.md#agent-a-person-or-a-clanker),
     [soul](concepts.md#soul), [role](concepts.md#role), [code region](concepts.md#code-region),
     [workflow](concepts.md#workflow), [decision](concepts.md#decision),
     [check run](concepts.md#check-run-and-task-run), [story](concepts.md#story), [slik and skein](concepts.md#slik-and-skein), [observation](concepts.md#observation), [reference](concepts.md#reference)
3. **[Commands](commands.md):** every command as a tree, what every command shares, then each:
   [`slice`](commands.md#dalbo-slice-add-assign-set), [`slices`](commands.md#dalbo-slices-list-the-slices),
   [`help`](commands.md#dalbo-help-the-usage), and those on the way.
4. **[Stores](stores.md):** facts and documents, the stores and what each requires, the relay,
   and the system of record.
5. **[Working practices](practices.md):** how people and clankers work here, beyond the
   commands; taken from bfg-mono-repo's, each adopted, designed or not adopted.

Elsewhere: the command contracts, [docs/dalbo/features/](../../features/README.md); the
[code regions](../code-regions.md); [how a branch lands](../merging.md), by hand until dalbo does it.
