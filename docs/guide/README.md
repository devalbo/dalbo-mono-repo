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
The guide is written as dalbo is to be, and marked where it isn't yet, or differs (devalbo,
2026-12-11: "we should write the usage guide/reference as if this is fully implemented, but
annotate which features are/aren't implemented, or deviate from final behavior... note that even
the usage guide will change, but internally it should be self consistent at a point in time"):
the design changes, and the guide with it, but at any commit of `records` its pages agree with
each other.

**Bringing dalbo into another repo?** Read [Bringing dalbo into a repo](bringing-dalbo-in.md) first. A folder of documents with no repo: [Bringing dalbo into a folder](bringing-dalbo-into-a-folder.md).

**The way of working changes as it's used** (devalbo, 2026-12-11: "yes, we are tweaking/updating
our SDLC process in real time"): a change to the process is made when it's found to be needed, in
the middle of the work if that's where it's found, and recorded as it's made: an amendment to the
plans it touches, quoted; a practice or principle here; the slices it reorders, said in the
roadmap. Not saved for later, and not made silently. It's why everything here is kept flexible,
adaptable, well organized and **always decomposable**, which is what makes it testable ("'the way of
working changes as it's used' is one of the main reasons to keep things flexible, adaptable, well
organized, and ALWAYS decomposable, which leads to testable"): a process that's going to change has
to come apart into pieces that can each be changed, and checked, on their own: slices into
subslices, a command into its catalog entry and its scenarios, a rule into its one home, a check
into its lanes.

## How dalbo is defined: the layers

Each layer answers one question, and a report of something wrong goes to the layer it's about
(devalbo, 2026-12-11: "so naive validation can run with only the command catalog, which defines
the scope of possibilities"; "a functional bug should be reportable only against the command list
document/structure itself"; "the widening is where commands/expectations form a "system" and
integration tests should live"; "the breakdown/layers should be part of intro docs as well").

1. **The command catalog: what's possible.** Every command and option, once, with its meaning and
   where it stands. A typed command is checked against it with no code at all. What it doesn't
   name isn't part of dalbo: wanting it is a feature, for the backlog. **By hand:** the tree in
   [commands](commands.md); **designed:** backlog item 49.
2. **The guide: what each means, and what to expect of it.** These pages, written as dalbo is to
   be and marked as it is. Documentation that can be read two ways is a bug here.
3. **The shared definitions: the system.** What no one command owns: the workflow's states and
   moves (`dalbo/workflows.json`), the [concepts](concepts.md), the record formats, the stores
   agreeing. Where commands meet, and where the integration tests live. Some of the system is hidden, a
   coupling no one wrote down; a slice's verification finds it as a change it didn't say it
   makes, and it's written in here ([principles](principles.md#a-change-changes-only-what-it-says)).
4. **The contracts: exactly how, case by case.** Each command's cases
   ([the contracts](../dalbo/features/README.md)), becoming Gherkin scenarios (slice-002a3): a
   command's own scenarios test its entry; scenarios that run commands together test the system.
   **The features come first, before any code** (devalbo, 2026-12-11: "we can start with
   gherkin/feature files, even if we don't have code to back it up"): a designed command's
   scenarios are written as soon as it's designed, tagged with where it stands (`@blocked-by:` the slice that builds it, or `@test-phase:by-hand`), and skipped until the code is there; then the tag comes off and they run. So the
   expectations exist before the code, and a command run by hand can be checked against them
   too.
5. **The code,** tied to the catalog by its constants (backlog item 46): it does what the catalog
   says, and nothing it doesn't. A behavior that differs from the catalog's documentation is a
   bug here.
6. **The other requirements: how well.** Security, performance and the rest, set by the
   requirements and whoever is responsible for each part of the code, not by the catalog.

A functional bug names a catalog entry, or a shared definition one points to, and quotes what its
documentation leads one to expect.

**Done, and working as expected, are two definitions** (devalbo, 2026-12-11: "acceptance criteria
are the "definition of done"... a full regression suite with all levels of test integrated is the
"definition of working as expected" - if you don't have an expectation, it can't be violated or
"wrong""). A slice's acceptance criteria, its definition of done, say when that slice's work is
finished. The regression suite, every level of test run together (each command's scenarios, the
system's across commands, the end to end), says that dalbo as a whole still does what's expected
of it. **The regression suite is the expectations, integrated over time** ("regression
suites are the expectations, integrated over time"): each slice's done adds its expectations to it,
and none leaves unless one is changed on purpose, so the suite is everything dalbo has been
expected to do, still checked. And only what's expected can be wrong: an expectation not written down in the catalog, the
guide, a shared definition or a test can't be violated, so the first step of a report that something
is wrong is to find, or write, the expectation it breaks.

## Contents

**Where dalbo stands now,** what can be taken from it and what's coming: [state](state.md).

1. **[Principles](principles.md):** how the group works: why the record is kept as it is, and
   how people and agents cooperate without losing who they are.
   **[Test design](test-design.md):** what to test, with which kind of test, when it runs and how it's written; for whoever designs, builds,
   verifies or reviews.
   **[Software principles](software-principles.md):** how the code is built, devalbo's engineering doctrine adapted
   to dalbo: types, schemas, seams, tests, two-way doors; each rule about code here puts one to work.
2. **[Concepts](concepts.md):** what dalbo keeps, and how it fits together.
   - The major concepts: [slice](concepts.md#slice), [subslice](concepts.md#subslice),
     [branch](concepts.md#branch-its-kind-and-its-content),
     [merge candidate](concepts.md#merge-candidate), [landing](concepts.md#landing),
     [plan](concepts.md#plan-and-its-parts), [handoff](concepts.md#handoff),
     [review](concepts.md#review-and-verdict), [fact and document](concepts.md#fact-and-document),
     [store](concepts.md#store), [system of record](concepts.md#system-of-record-and-the-records-branch)
   - The supporting concepts: [agent](concepts.md#agent-a-person-or-a-clanker),
     [soul](concepts.md#soul), [role](processes/roles.md), [code region](concepts.md#code-region),
     [workflow](concepts.md#workflow), [decision](concepts.md#decision),
     [check run](concepts.md#check-check-run-and-their-outcome), [story](concepts.md#story), [slik and skein](concepts.md#slik-and-skein), [observation](concepts.md#observation), [retention](concepts.md#retention-kept-temporary-and-rederivable), [reference](concepts.md#reference)
3. **[Commands](commands.md):** every command as a tree, what every command shares, then each:
   [`slice`](commands.md#dalbo-slice-add-assign-set), [`slices`](commands.md#dalbo-slices-list-the-slices),
   [`help`](commands.md#dalbo-help-the-usage), and those on the way.

   **[Recipes](recipes.md):** you have a question, and which command answers it; and what dalbo can't answer yet.

4. **[Stores](stores.md):** facts and documents, the stores and what each requires, the relay,
   and the system of record.
   **[Migrating the boxes](migrating-the-boxes.md)** (slice-012f): the one-time script that read the hand-written
   message boxes into rows, its report and gate; retired at 012f's wrap-up.
5. **[Working practices](practices.md)** (and [writing Gherkin](gherkin.md), P35; [planted faults](planted-faults.md), P44): how people and clankers work here, beyond the
   commands; taken from bfg-mono-repo's, each adopted, designed or not adopted.
   **[The style guide](style-guide.md):** every rule the checks hold, in words, and the principles behind them.
   **[The packages](packages.md):** what each package is for, and which uses which, drawn.
6. **[The data](data/README.md):** every kind of row a store keeps, its fields, and how they join, as defined now.
7. **[Processes](processes/README.md):** how things are done, step by step, by the kind of work
   each step is, never by who does it (P38): [planning](processes/planning.md), [building](processes/building.md),
   [merging](processes/merging.md), [messages](processes/messages.md), [the records](processes/records.md),
   [the dailies](processes/dailies.md); who does what in them, the [roles](processes/roles.md); and
   the [commands](commands.md#the-commands-by-process-and-role) that take their steps.
8. **[Use cases](use-cases/README.md):** what somebody sets out to do, followed from start to finish.

Elsewhere: the command contracts, [docs/dalbo/features/](../dalbo/features/README.md); the
[code regions](../dalbo/system-of-record/code-regions.md); [how a branch lands](processes/merging.md), by hand until dalbo does it.
