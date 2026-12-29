# slice-NNN's design: <what it does, in one line>

Template: design, version 11, 2026-12-29T03:48Z.

Kind: <feature, migration, maintenance or spike: what its verification is about, [concepts](../../../guide/concepts.md#slice)>.

Author: <a caller id, a name as dalbo's --author takes it (cl-albo1, devalbo)>. Reviewer: <any peer but the author>.

<!--
The design template (bfg-mono-repo's docs/principles/practices/STARTING_A_SLICE.md, "A plan in three"). Copy it to
docs/dalbo/system-of-record/slices/slice-NNN/design.md and replace each <…>; drop this comment. The design is the contract:
what, never how. It's reviewed by any peer but its author, first, before the other plans, with
docs/dalbo/system-of-record/templates/reviews/design.md as the reviewer's guide.

Versions (newest first; a change bumps the number and the time, and says what changed):
- 11, 2026-12-29T03:48Z: "What it rests on" says what the library already offers for the job, and why it isn't used (devalbo, 2026-12-29: "send those 3 rules to albo1 as well").
- 10, 2026-12-28T18:45Z: "What it rests on", required, its sources quoted (devalbo, 2026-12-28: "how do we get "check the docs, look at the source code" to be a more native behavior?"; then "yes").
- 9, 2026-12-28T16:30Z: two callers at once, where work can stop partway (devalbo, 2026-12-28).
- 8, 2026-12-26T23:10Z: Affects names the guide's pages, their words written with the plan (three slices landed that day with a page not written).
- 7, 2026-12-26T20:35Z: Affects says what's added, reworked and taken out, tests too (devalbo, 2026-12-26: "decisions about adding code vs deleting/reworking should be handled in design").
- 6, 2026-12-26T19:00Z: the definition of done is the one agreed as an idea, copied and not written again (devalbo, 2026-12-26: "answer the question "what's the definition of done?"").
- 5, 2026-12-24T00:20Z: "The subslices", each phase tied to what it's verified and signed off by, before approval (devalbo, 2026-12-23: "maybe post planning of a slice, it should be to take phases and tie them out to subslices for verificatoin/sign off").
- 4, 2026-12-11T00:10Z: a "Definition of done", required; the reviewer any peer but the author, not an
  assigner (slice-002's reviews: devalbo, 2026-12-10, peers, not roles).
- 3, 2026-12-09T23:48Z: copied into dalbo-mono-repo from bfg-mono-repo (bf3243008); paths, the review files' place and caller names made dalbo's.
- 2, 2026-12-09T04:14Z: its author's field, and its reviewer's, as caller ids.
- 1, 2026-12-09T03:58Z: first.
-->

<Why the slice exists: the user's words that began it, quoted and dated, and what prompted it.>
<Who writes which plan: this design's author; the implementation plan's builder; the verification
plan's verifier, named by the user.>

## Definition of done

<Required; approval is refused while it's empty. **Copied from the slice's idea.md as the user agreed to it,** with the date; never
changed here, since a change is the user's. Under it, each line of it as boxes that can be checked.>

## The user's answers

1. **<The choice>:** "<the user's answer, quoted>" (<date>). <What it means for the slice.>
   Rejected: <each option not taken, and why>.

## The commands

<Every command it adds or changes, each with:>

### `pnpm dalbo <command>`

```text
<its --help, exactly as it will print: usage lines, every argument and option, and what each means>
```

```text
$ <an example run>
<what it prints>
```

<Each refusal, with its words and exit code.>

## The contract

<The schemas, as code, every object strict; the interfaces between layers, as TypeScript, with
their signatures; the rules they hold to (what's refused, what's derived and never stored, what's
UTC). Nothing that crosses an interface is a function. A ratchet or an approved list: what makes it well formed, each
key once, what a shrink does, what a row that matches nothing does. **Can it stop partway, or leave work for later?** Then a test with two commands arriving at once, and what each finds (devalbo, 2026-12-28). Else say that it can't.>

## What it rests on

<Each thing it takes for so of a library, a tool or the computer, looked up **before any trial of it**: in its own docs at the version we have, then in its
code where they're silent. The words themselves, quoted by whoever decides by them, and not a link alone. What nobody promises says "only tried", and has a
test. A trial shows what one version did once. **What the library already offers for this job, and isn't used, has a row too,** beginning
"not used:", with what it says it does, and why not, by what was tried. Where there's nothing, a line under the table: Nothing more is offered for this job, by <what was read, and its
version>. The plan check asks for one or the other. With nothing relied on, this one line and no table: Nothing outside our own code.>

| It relies on                       | The source says                                       | Where                                 | So                                                    |
| ---------------------------------- | ----------------------------------------------------- | ------------------------------------- | ----------------------------------------------------- |
| <what has to be so for it to work> | "<its own words>", or: only tried, <by whom, on what> | <a link, or a file and line; version> | <what the design does by it; the test, if only tried> |

## The subslices

<Filled in once the design is agreed, before approval is asked: each phase of the work, tied to what it's verified and signed
off by (the guide's planning 1.4). One phase to sign: "one slice, whole", and no table.>

| Subslice                       | What you get                      | How it's verified                                                | Who signs                         | Waits for            |
| ------------------------------ | --------------------------------- | ---------------------------------------------------------------- | --------------------------------- | -------------------- |
| <its id, read back from dalbo> | <in words somebody could be told> | <scenarios, unit tests, real sessions watched, devalbo using it> | <a role; a name only for devalbo> | <slices, or nothing> |

<Each phase that isn't one: the subslice it's a step of.>

## The sub-slices' contracts

<For a parent slice: what each sub-slice must provide, its commands and interfaces, each designed in
full when it's picked up. None, for a slice with no sub-slices.>

## What's kept, where, and when

<Each new thing this slice persists (a file, a row kind, a config, a log, a page): where it lives, in what form and
under which schema, written when and by whom, read when, committed or not; the existing pattern it follows, named, or
why it needs a new one (devalbo, 2026-12-21: "where/how/when data persists ... are some of the most important decisions
to handle in DESIGN PHASE"). A builder doesn't pioneer a new way without design feedback.>

## Between the lands

<For each slice this one lands before and needs: what each part built here says, and refuses, until that slice
lands (devalbo, 2026-12-21, slice-012d's retro, cl-rp1's ask 13, 1: "Table + one question").>

## Affects

<Each package and file it reaches, who owns each, and its risk: low, medium or high, and why.>

- **Changes:** <each package, and within `dalbo` each folder of `src/`, as `dalbo/cli`, `store-json`>
- **Adds:** <the bulk of it, or "nothing">
- **Reworks:** <what's there now and is changed or moved, its tests too, or "nothing">
- **Takes out:** <code, commands and tests that go, and what has their job now, or "nothing">
- **The guide's pages:** <each by name, its words written with this plan in for-the-landing.md, or "none"; a check added has a line in the concepts>
- **Reaches:** <what uses those and could be changed by it, or "nothing outside">
- **Crosses:** <each slice under way that names the same area, and which lands first>
