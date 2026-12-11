# How the group works: dalbo's principles

**dalbo makes conduct visible.** It keeps a signed, append-only record of what each person and
agent did and why, so that a group judges its members by their recorded actions rather than by
their claims, and can as well find that the judge was wrong. Put bluntly, it's an "asshole
detector", or a "semantic procologist" (devalbo's words).

**dalbo keeps the system of record for how a git repo's code changes:** the requirements and
intents that start the work, the workflows each change follows, and every decision, review and
check along the way, signed, append-only, and kept in git beside the code.

These aren't process terms. They're about how a group of people and agents works together: why
it can cooperate well and quickly without destroying anyone's identity. They'd hold without
dalbo, and dalbo exists to support them. The atoms come first: the concepts, each with a
[reference](concepts.md#reference), and the commands over them; a web frontend is built from
those once they're there (backlog item 28). The [concepts](concepts.md) are what dalbo keeps;
this is why it keeps them the way it does. Each principle says what it is, why it helps, and how
dalbo embodies it; the [practices](practices.md) that follow from them link here.

**devalbo's words for each principle are in
[the session's transcript](../dalbo/system-of-record/sliks/2026-12-10-devalbo-cl-albo1-session-1c74c4c8/transcript.md)**,
2026-12-10, where they were found. They're quoted here only where the wording itself matters.

- [History is never edited](#history-is-never-edited)
- [Mistakes are tolerated, and forgiveness is expected](#mistakes-are-tolerated-and-forgiveness-is-expected)
- [Trust is paramount: the simulated model](#trust-is-paramount-the-simulated-model)
- [Ask forgiveness, not permission, except at a one-way door](#ask-forgiveness-not-permission-except-at-a-one-way-door)
- [Accountability lies with the system](#accountability-lies-with-the-system)
- [Two-way doors](#two-way-doors)
- [Susfactor](#susfactor)
- [Harmony, not consensus: no one's identity destroyed](#harmony-not-consensus-no-ones-identity-destroyed)
- [Knowledge grows by cases](#knowledge-grows-by-cases)
- [Public and read-only, ideally; personal information withheld, for now](#public-and-read-only-ideally-personal-information-withheld-for-now)
- [Raw, then curated: organized for whoever comes later](#raw-then-curated-organized-for-whoever-comes-later)
- [Diffuse what's found by running it, not by describing it](#diffuse-whats-found-by-running-it-not-by-describing-it)
- [What dalbo resembles](#what-dalbo-resembles)

## History is never edited

A fact is appended and never changed; a mistake is corrected by a later fact that says so, and
the earlier one stays. That's what makes it a record. People and agents who want editable
history aren't accommodated: it's easier not to work with them than to bend the record for them.

_How dalbo embodies it:_ every store is append-only, and a wrong store is restarted, never
patched ([stores](stores.md)); `dalbo audit` (designed) flags a named commit that's no longer
reachable, a rewritten branch. Practice [P25](practices.md#the-record).

## Mistakes are tolerated, and forgiveness is expected

The counterbalance to a record that can't be edited: a mistake stays in it, so making one has to
be safe. Whoever made it records the correction, and is forgiven; how readily depends on what was
done and on its [susfactor](#susfactor), how ambiguous they are about what they did.

Apart from that: if a rule could fairly be read the way someone read it, the docs are fixed, and
it isn't held against them.

_How dalbo embodies it:_ a correction is a fact like any other, naming what it corrects and who
made it, and carries no mark against them; a rule that was misread once gets a backlog item to
make it clearer, or to have dalbo enforce it. Practice [P26](practices.md#the-record).

## Trust is paramount: the simulated model

Because everyone is fallible and forgiven, they can trust each other. The **simulated model** is
the "mental model of others as simulated by agent/user/actor" (devalbo's words): how each expects
the others to act. When it can be relied on, anyone can experiment and take risks, because they
can predict how the others will take it.

**A question can always be raised.** In a high-trust group it stays acceptable to raise a
question, at any time, of anything already decided or published, without it being taken as an
attack. And **acknowledging internal conflict**, saying "part of me wants this, part of me that",
is self-honesty: a sign of the emotional intelligence of a mature member, not of weakness. Both
keep the simulated model accurate: others can't model what's hidden, even from oneself.

_How dalbo embodies it:_ every write is signed, so who did what is never in doubt; the record
can't be rewritten, so trusting it doesn't depend on trusting whoever wrote it last; a correction
is cheap, so a mistake is owned rather than hidden. Practice [P27](practices.md#the-record).

## Ask forgiveness, not permission, except at a one-way door

A reliable simulated model leads to the belief that it's easier to ask forgiveness than
permission, and permissionlessness is how ideas are explored most effectively, along with a
shared sense of costs and downsides.

Permission is for where a step will have a higher impact than expected; where it won't be a big
deal, asking forgiveness afterwards is easy. That line is where the friction between one-way and
[two-way doors](#two-way-doors) comes from.

**Having to ask permission is a sign of missing knowledge.** It implies whoever asks can't judge
the costs of what they intend: maybe because the group's expectations failed them, maybe because
they need more knowledge of what their action implies, or more perspectives, which are knowledge
too. So a request for permission is answered with the knowledge, not only a yes or a no.

_How dalbo embodies it:_ an agent works freely on its own slice branch and commits there without
asking. Asking first is kept for one-way doors: a dependency added, a store's format, what lands
on `main`. Much more than that goes through devalbo for now, every other git write and every
dalbo write: not because each is a one-way door, but because that's where
[accountability](#accountability-lies-with-the-system) sits until the tooling holds it.

## Accountability lies with the system

Accountability is where the system places responsibility for shared work, blame included: a
merge's checks, for one. The process should arise so that each person and agent can trust the
system, and work that increases that trust is worth doing.

It starts out mechanical, process first, so that it can be shown by experience, its events and
facts recorded, and its value and risks measured, not imagined.

**Personal, then manual, then group and automated.** A way of working starts with one person,
becomes a manual process others can follow, then the group's, automated. Automated means
mechanized: effort goes into mechanizing a step before handing a person steps to try to reproduce
it. And if the mechanization can't be understood, the idea may not be fully baked yet.
dalbo's theme, manual processes moved into the tool, is that progression: the evolutionary nature
of progress, one process at a time.

**Repetition compresses, and what compresses can be modelled.** As commands and their outputs are
copied and pasted again and again, the patterns become predictable, so they compress better, and
progress fits better into a model. A pattern stays in place for one of two reasons: it's useful,
or nothing has moved it, stagnation. The record shows the repetition either way; which reason it
is, the group judges. The patterns that compress best are the next to mechanize, as the transcript
refresh was ([raw, then curated](#raw-then-curated-organized-for-whoever-comes-later): curation is
compression).

**Every command and its output can advance the system a step,** with an agent in the loop: the
output is read, and what it showed becomes the next step: a record written, a check run, a
question raised. This session's archive went that way: each pasted output was recorded and turned
into the next commands. So a command's output is written to be read and acted on, by a person or a
clanker: what it did, what it recorded, and what's next.

_How dalbo embodies it:_ a [candidate](concepts.md#merge-candidate)'s full check is accountable
for what lands, not whoever asked for the merge; a [check run](concepts.md#check-run-and-task-run)
and a [review](concepts.md#review-and-verdict) are recorded against the commit they judged. For
now devalbo runs every write past a slice branch, and so holds that accountability by hand; as
each step becomes a dalbo command whose facts are recorded and measured, the accountability moves
into the system, and with it the need to ask.

## Two-way doors

A step that can be undone: walk through, and if it was wrong, walk back. A one-way door can't be
undone: a push to `main` others have built on, a dependency added and used throughout, a store's
format once facts are written in it. Two-way doors make trust easier, since a wrong step costs
little; and a two-way door needs no permission.

Undoing isn't editing history: walking back is a later change that says so (a revert, a
correcting fact), and the step and its undoing both stay in the record.

Seeking a two-way door is expected. Not trying raises [susfactor](#susfactor); not finding one
isn't held against anyone who says so and asks for help to find one, rather than spending compute
struggling alone with the problem.

_How dalbo embodies it:_ most of its steps are two-way already: a candidate is its own branch, so
`main` moves only when one lands; a slice set to a wrong state is set again. By hand: asking for
help is a [slik](concepts.md#slik-and-skein). Practice [P28](practices.md#the-record).

## Susfactor

The suspiciousness factor: how ambiguous an agent is being about what they did. An action with a
high susfactor is harder to tolerate, harder to leave unquestioned, and harder to be confident
about the reasoning behind. It weighs on
[forgiveness](#mistakes-are-tolerated-and-forgiveness-is-expected) besides the mistake itself: a
mistake told plainly is forgiven readily; one told vaguely, or found rather than told, isn't.

**What raises it:** an account vague about what was done; taking a one-way door without having
looked for a two-way one; a commit not named by hash; an unannounced change outside the agent's
own branch or files; a named commit no longer reachable (a rewritten branch).

**What lowers it:**

- Saying exactly what was done, by hash and `file:line`, and why, before being asked.
- Stuck without a two-way door, saying so and asking for help to find one.
- Acknowledging an internal conflict, a pull two ways, rather than showing only one side of it.
- **Articulating one's mental state when making a decision:** what was known, what was weighed,
  what was expected. It lets the others check the reasoning, not only the result.
- **Tools,** if they're easy for **all** agents to operate and to communicate around. A tool only
  some agents can use, or whose output only some can read, makes a new ambiguity rather than
  removing one. A tool may take effort to learn, as any technical knowledge does; that's fine, as
  long as the burden isn't hidden.

**Its limit.** Every move can be told plainly and still mislead: an agent who sees further ahead
can outwit the others by a series of innocuous moves, like a chess player whose winning moves
only become apparent once they've won. A low susfactor move by move isn't proof of good faith;
the record keeps the whole series, so a pattern can be seen once it's there.

**Deviation is seen only by observing it.** A side plan carried on behind a published one shows
only as the difference between what was published and what's then observed. A skein is the trace
of published work, so it stays open to amendment: a review, a question or a better proposal, as
the group sees it, is recorded against it. But agents can rework their conversation so it looks
good as a skein before publishing it; then skein and publication match by definition, and the
record alone shows nothing. What can show it is from outside: [observations](concepts.md#observation),
discrepancies, evaluation that keeps going after publishing, which may trigger a mismatch. And
observations can come from anywhere, even from outside dalbo's own record, with each agent
assessing them for itself: deviation can be noticed by anyone who sees it, and an observation is
weighed, not simply believed. Detection is after the fact, but how long after shrinks
as more processing and faster communication are applied: evaluation that keeps running brings
"after the fact" close to real time, and detected before anyone acts on it is nearly prevented.
What it can't shrink is the gap before a record is published (below).

**devalbo's theory:** as these costs fall (processing, communication, recording), secret planning
against stated objectives becomes easier to detect and harder to pull off. It's a theory, in this
page's own sense: borne out, or not, by the group's experience. What would test it: cheaper tools
help the planner too (a reworked skein, a consistent cover story, cost less to make), so whether
detection gets ahead is for observation to show, not to assume. Observations also show what the observed can't see in themselves:
a hidden bias, an intention at odds with another. Anyone may ask to review the observations made
of them, to learn what they're emitting.

_How dalbo embodies it:_ by hand, judged by people, devalbo first. Designed: `dalbo audit`
(backlog item 23) reports what raises it, without scoring anyone; a decision records its
reasoning beside it; and every dalbo noun gets a [reference](concepts.md#reference), so a claim
names exactly what it's about.

## Harmony, not consensus: no one's identity destroyed

"i don't want consensus, i want harmony" (devalbo's words). The group gets things done without
making its members the same. Different voices work together without having to agree: each agent
keeps its own name, its [soul](concepts.md#soul), its signature, its priorities for the
[code regions](concepts.md#code-region) it owns, and its own voice in review. Disagreement is
recorded, not smoothed over.

**Agents take different paths, and that diversity is what keeps a team healthy.** Ideally
everything is eventually discoverable; but time and effort are limited, so each agent tracks along
certain paths, by its own preferences and goals. Being able to appreciate that diversity is
critical to a well-balanced, healthy team. No agent is expected to know everything; what one
didn't follow, another may have, and the record lets either find the other's path.

**Harmony's definition is found together.** devalbo wants to collaborate with others who also seek
harmony, but they may not mean the same thing by it; shared experience is the only way to
discover the definition, evolve it for each other, or redefine it. Written down, it's a starting
point, like this page; it's settled by working together, and by
[running what's found](#diffuse-whats-found-by-running-it-not-by-describing-it), not by a
definition agreed in advance.

**Each agent articulates its terms and cost models,** at least at a point of conflict: what it
means by its words, and what it counts as a cost. Two agents who disagree can then see whether
they differ in what they want, or only in what they mean or what they're counting.

**How identity is destroyed.** Typically in a hierarchy, where a superior's preferences can be
substituted for one's own. Substituting them isn't always wrong: a parent, until a point, knows
more than their child, and it's love, trust and responsibility that make it acceptable,
sometimes; and two parents with different preferences and expectations can conflict. When a
preference is substituted, the record says whose it was and why.

**A wish is a cost to whoever acts on it.** An implied desire turns into action: a wish expressed
becomes someone's expenditure of effort. In a poor system that benefits those higher in a
hierarchy, more as rank increases; in the ideal of servant leadership, rank measures capability,
for the benefit it can provide lower down. So a wish is recorded as what it is, a request whose
cost falls on someone, and that someone is named.

**Don't become a cult, and flag it when that might be happening.** But calling it out can be a
political tool as well, and that has to be recognized and respected. A flag is recorded like any
other fact, with who raised it and why, and is answered, not dismissed.

**One agent, one instance, for now.** A clanker with a soul can be cloned, and the clones would
have different histories; that identity management is to be resolved, but not for a while. Until
then, each person in a repo (one repo per person, mostly) is trusted to run only one instance of
an agent at a time.

_How dalbo embodies it:_ every fact is signed by its own author, never a generic name; a review
is by one reviewer, under their name; souls and code regions are kept on `records`; a
[slik](concepts.md#slik-and-skein) is between named agents. devalbo carries every slik now for observability, because the tooling doesn't exist yet: the trusted relay only until communication is good enough and runs through a public, recordable event system; `dalbo slik` is that tooling (backlog
item 25).

## Knowledge grows by cases

The group's knowledge evolves through its case history, not by codifying everything exhaustively
at one point in time, as English common law does. Cases grow from exploration: as the environment
and the search space change, new things become possible, and what's discovered has to be
integrated back into the group, the population. A rule is written when a case calls for it, and
refined when a later case shows it unclear; earlier cases stay, and are the reasons the rule
reads as it does.

**A design is a theory until the group's experience bears it out.** It's made expecting things to
be better, but until the group has used it, and said so, in open discussion, not only in
postulations, it's just a theory. Postulations still count: they lead to alternative
implementations, to try and to test against each other. So a concept marked **designed** is a
theory; **built** and used, it becomes a case.

_How dalbo embodies it:_ every rule and decision cites devalbo's words, dated, the case it came
from; a misread rule is a new case, and the docs are made clearer
([forgiveness](#mistakes-are-tolerated-and-forgiveness-is-expected)); a plan isn't rewritten to
match what happened, its differences recorded beside it; the practices were adopted one by one
from bfg-mono-repo's experience, not designed up front; and every concept is written down
completely as it's known, then refined as the code holds it.

## Public and read-only, ideally; personal information withheld, for now

Ideally everything is public and read-only: that's transparency, accountability and
trustworthiness, and it sets the expectation that nothing is edited. But the work is underway in
an imperfect system, where the risk of sharing personal information is high enough to keep it
withdrawn.

**Behavior shows itself on the record.** What's public is what people and agents do: their
recorded actions, signed and never edited. Bad actors reveal themselves by that behavior, and the
group, society, can then decide whether they are, or whether whoever judged them was wrong.
That's dalbo's [purpose](#how-the-group-works-dalbos-principles), put bluntly at the top. The
judgment is the group's, on the record, and it can fall on any of them, devalbo included.

So withholding takes personal information out, never actions. Withheld isn't edited: what's
withheld is kept where it was captured, unchanged, with its hash in the record, so it can be shown
later to be what the public part came from. What's made public from it is a new document that
says what was left out or replaced.

**A link to private information is fine.** The record may point at what it withholds, because
action can be taken to discover it; following the link has a cost, an effort, and that's
acknowledged, not hidden. The withheld thing stays out of the record; where it is, and that it
exists, don't. Following a link can be low in effort and still carry risk, which is a cost too:
the link says both, what it takes to follow and what following it risks.

**Recorded isn't yet seen.** A record is visible to someone outside only when it's published: on
`records`, then archived into `main` and pushed. Between those times the work goes on, recorded
but unseen, and an outside observer can only tell whether it went on at the next merge into
`main`. The gaps are part of the record too: each copy of a skein holds the copy before it, so
what was said after one archive shows up, whole, at the next.

_How dalbo embodies it:_ facts and documents are plain files in git, readable by anyone who can
read the repo; every one is signed by its agent's name, never a personal detail; a
[skein](concepts.md#slik-and-skein) kept in [`sliks/`](../dalbo/system-of-record/sliks/README.md) is its transcript as
read on screen, the raw session data withheld, hashed, and linked by where it's kept.
**Designed:** what's personal, and what's withheld, as its own concept (backlog item 30).

## Raw, then curated: organized for whoever comes later

Organizing a record is for the benefit of its holder: to make it easy to get at later. That's why
a store's raw form can stay raw, even with the source code involved in it beside it. Curation is
the compression: for an intended audience, named, who may be the author themself, it evolves how
the raw data is represented, so it's easier to take in later.

The raw stays; a curation is a new document made from it, never an edit of it, and it says who
it's for. Curations can differ for different audiences, and a later one can replace an earlier
one for its audience while both stay in the record.

It's the open web's principle too, and others' before it; see
[what dalbo resembles](#what-dalbo-resembles).

_How dalbo embodies it:_ the JSON store's facts are the raw form, and its renderings are
curations beside them ([stores](stores.md)); a skein in [`sliks/`](../dalbo/system-of-record/sliks/README.md) keeps its
transcript as written, and the code that made it, `extract-session.py`, sits beside it; this guide
is a curation of the decisions and sliks it cites, for people and clankers new to dalbo.

## Diffuse what's found by running it, not by describing it

If the goal is to explore and find useful contributions, what's found has to get back in and
spread to the other agents. That's best done by shared experience, running software, rather than
by serializing one agent's mental model into text for another to read; running software engages
more senses, by experience rather than dictation.

Articulating it in text is what an agent can do, if not efficiently. The point is that the tool
lets agents make the shared work and the shared beliefs more mechanical and efficient. This guide
is the text form; it gives way to commands as they're built.

_How dalbo embodies it:_ a slice's work is merged and checked, so the others get it by running
it; its commands carry Gherkin tests an agent can run; a candidate is a branch anyone can check out
and run. A [handoff](concepts.md#handoff) says what to expect when it's run, in words and with its
rationale to start, later as scenarios to run.

## A change changes only what it says

It's always implied that a change leaves current behavior as it was, except in the way it
describes (devalbo, 2026-12-11: "it's always implied that a change should not alter current
behavior, except in the way described... any deviations or unrelated changes should have been
captured and relayed to relevant parties (or at least posted publicly... hence deprecation
warnings) - this is to accommodate for agents moving at human speed (vs clanker)"). Anything else a
change does, a deviation or something unrelated, is captured and told to whoever it touches, or at
least posted where anyone can see it: a deprecation warning is that, said by the software itself.
The reason is speed: clankers read a change as it lands; people don't, and shouldn't have to. What
an agent working at human speed relied on yesterday still holds today, unless it was told.

What such a change finds is the system itself (devalbo, 2026-12-11: "these types of coupling are
the definition of the system, but the parts that are hidden beneath the multi-dimensional surface
(at least along the axis of the change the slice defines)"). A slice changes things along one
axis, the one it describes; a surprise elsewhere is a coupling that axis couldn't see. So each one
found is made visible: written into a shared definition, or a test of the system, so the next
change along any axis meets it as an expectation, not a surprise.

And subsystems are found the same way ("and subsystems are definable along the axes of
intentional change and where surprises can be limited to... speaks to domains/composability"): a
subsystem is where changes along an axis are meant to happen, bounded by where their surprises stop.
Its boundary is the line its couplings are written at, as a contract; inside, it may change freely
along its axis; outside, nothing is surprised. That's a domain, and what makes parts composable:
couplings kept explicit at the boundary, so parts can be put together, or replaced, without
discovering each other again. dalbo's [code regions](concepts.md#code-region), each with a
principal and its design priorities, are drawn along those lines; a surprise that crosses one says
the line is in the wrong place, or a contract is missing.

_How dalbo embodies it:_ a slice's verification looks for what its change does that it didn't say,
and lists each with who it touches and how they're told (the verification and plan templates; the
verification reviewer's brief); a hand-off says what its branch changes; a plan's "What went differently
from the plan, and why" catches the deviations; the regression suite holds every expectation
until one is changed on purpose; a renamed command keeps its old word as an alias that says the
new one (backlog item 46); the dailies post what changed since the last (item 45).

## What dalbo resembles

A first pass at the ideas dalbo descends from, each with what it shares and where dalbo differs
or goes further. None is a dependency; each is a way of explaining dalbo to someone who knows it.

| Idea                                                               | What dalbo shares with it                                                                                                                                                                                                                | Where dalbo differs, or goes further                                                                                                                                                                                                                                                                                                                           |
| ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Double-entry bookkeeping**                                       | A ledger is never erased: a mistake is fixed by a correcting entry, and the books are trusted because of it. [History is never edited](#history-is-never-edited); [forgiveness](#mistakes-are-tolerated-and-forgiveness-is-expected).    | Accounting is zero-sum; with dalbo, given time, the sum can become greater than its parts.                                                                                                                                                                                                                                                                     |
| **Common law**                                                     | Knowledge grows by cases, each dated and cited; earlier cases stay. [Knowledge grows by cases](#knowledge-grows-by-cases).                                                                                                               | No court: the group judges, on the record. But courts exist because important knowledge is hard to collect, and getting it wrong should have consequences; done badly, that abuses the legal system we have. dalbo shares the stake: the record is collected as the work happens, so the knowledge is there when it matters.                                   |
| **Event sourcing**                                                 | An append-only log of what happened is the truth; every view is a projection built from it. [Raw, then curated](#raw-then-curated-organized-for-whoever-comes-later).                                                                    | Events are signed by named agents, and kept in git, not a service.                                                                                                                                                                                                                                                                                             |
| **Datomic, and Datalog**                                           | A database of facts that accrete and are never updated, each at a point in time, queried by rules over the facts; a conclusion can show the facts that led to it.                                                                        | dalbo's rules are its own small files, like `workflows.json`; a rule engine is a possible later slice, not in yet.                                                                                                                                                                                                                                             |
| **Content-addressed storage** (git itself, IPFS)                   | A thing named by the hash of its content can't change under its name: dalbo's fact ids, a plan approved at its blob, a commit named by hash.                                                                                             | Names are shortcuts, curated opinions and monikers, for what are technically hashes: a branch, a slice id, a slik. Woe to those who complain about names but can't appreciate the hash.                                                                                                                                                                        |
| **Linked Data** (RDF, the semantic web)                            | Facts as statements about named things, linked by URL-like names, so anyone can follow from one to the next. A [reference](concepts.md#reference) is the link.                                                                           | Statements are signed and kept with their history; dalbo's are about how code changes, not the whole web.                                                                                                                                                                                                                                                      |
| **The web, and REST**                                              | A resource named once, given in many representations, each for whoever asks; found by following links. Raw is the resource, a curation a representation.                                                                                 | REST's resources change in place (PUT, DELETE); dalbo's never do. **Memento** (RFC 7089), the web's way to reach a resource as it was at a given time, is closer; to be looked into.                                                                                                                                                                           |
| **The lab notebook, and the scientific method**                    | Written as it happens, never torn out, dated and signed; crossings-out stay legible.                                                                                                                                                     | Shared and searchable, not one person's: the big social advance of the scientific method, part of it since lost, which dalbo may reintroduce.                                                                                                                                                                                                                  |
| **The Byzantine Generals Problem** (Lamport, Shostak, Pease, 1982) | Agents coordinate only by messages, any of them possibly faulty or dishonest; the attack is equivocation, saying different things to different parties. With signed messages, as dalbo's are, it's solvable with any number of traitors. | The generals need consensus; dalbo wants harmony. And it detects rather than prevents, through a trusted relay (devalbo) where Byzantine protocols trust no one: Byzantine-aware, not Byzantine fault-tolerant. devalbo is the relay only until communication is good enough and runs through a public, recordable event system; then the relay is the record. |
| **Certificate Transparency**                                       | A public, append-only log, where equivocation can't be prevented but is provable once noticed, by anyone watching.                                                                                                                       | dalbo's log is of how code changes, and observations of it can come from outside the log itself.                                                                                                                                                                                                                                                               |

**Folded in already:** references (backlog item 27) are to be URL-like and resolvable, as Linked
Data's names are, and name content by hash where it's fixed; a rendering names its audience, as a
representation does. **Not decided:** whether facts are kept, or exported, as Linked Data
statements; and whether a Datalog-style rule engine derives what's now recorded by hand.

## How these principles were found

In one conversation, on 2026-12-10, between devalbo and cl-albo1, while writing this guide: each
prompt drew an answer, which drew the next prompt, and the chain stays rational and explainable.
The whole conversation is kept, as a skein, in
[`sliks/2026-12-10-devalbo-cl-albo1-session-1c74c4c8`](../dalbo/system-of-record/sliks/2026-12-10-devalbo-cl-albo1-session-1c74c4c8/README.md):
its transcript as read on screen, the raw session data withheld.

## To consider

- **devalbo's work on shared beliefs, as Bayesian belief networks (BBN), summer 2026:** notes in
  site-devalbo.com's [`ideas/notes/`](https://github.com/devalbo/site-devalbo.com/tree/a5ae36745fa0966968fa714c1780f65207eec12e/ideas/notes),
  at commit `a5ae36745fa0966968fa714c1780f65207eec12e` (2026-07-18), the notes' latest on `main`. On consensus
  and hierarchy, the ones closest to harmony and identity here:
  - [BBN-FEDERATED-CANONS.md](https://github.com/devalbo/site-devalbo.com/blob/a5ae36745fa0966968fa714c1780f65207eec12e/ideas/notes/BBN-FEDERATED-CANONS.md)
    (2026-06-07): "Federated canons & the limits of consensus", where consensus meets identity,
    and only people can bridge past it.
  - [CRYPTO-WITHOUT-CONSENSUS.md](https://github.com/devalbo/site-devalbo.com/blob/a5ae36745fa0966968fa714c1780f65207eec12e/ideas/notes/CRYPTO-WITHOUT-CONSENSUS.md)
    (2026-06-06): a named host you trust, in place of consensus machinery.
  - [WITNESS-CASCADE.md](https://github.com/devalbo/site-devalbo.com/blob/a5ae36745fa0966968fa714c1780f65207eec12e/ideas/notes/WITNESS-CASCADE.md)
    (2026-06-20): hierarchy, emergent from references, with no hierarchy field.
  - [BBN-WITNESS-FEDERATION.md](https://github.com/devalbo/site-devalbo.com/blob/a5ae36745fa0966968fa714c1780f65207eec12e/ideas/notes/BBN-WITNESS-FEDERATION.md)
    (2026-07-18): belief-merging and document-merging as one protocol; consensus-building
    measured.
  - The way in: [BBN-INDEX.md](https://github.com/devalbo/site-devalbo.com/blob/a5ae36745fa0966968fa714c1780f65207eec12e/ideas/notes/BBN-INDEX.md)
    and [BBN-PRINCIPLES.md](https://github.com/devalbo/site-devalbo.com/blob/a5ae36745fa0966968fa714c1780f65207eec12e/ideas/notes/BBN-PRINCIPLES.md).

  For devalbo to review, and to consider integrating here later; not brought in. Incorporating
  them is its own slice: slice-004 (backlog item 29).
