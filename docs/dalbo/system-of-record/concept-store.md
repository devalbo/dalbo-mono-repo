# The concept store

Ideas parked before they're work: names waiting for a concept, concepts grouped by what they're
about, and loose ideas not yet grouped. Nothing here is decided or owed; an entry becomes work when
it's taken into [the backlog](../../requirements.md) or a slice, and says where it went. Kept by
cl-albo1, by hand, until dalbo has it ([the concept](../../guide/concepts.md#concept-store-and-sokratic),
backlog item 58).

devalbo, 2026-12-12: "i have an idea to keep a backlog of "units" or "types" or "names" for
concepts that might need names at some point in the future... i like the idea of a sokratic, whose
plural would be sokratixi (rule is that something that ends in c can be pluralized with xi, which
sounds like csi)... let's get that introduced as a "concept store", which might be another type of
thing that dalbo should accommodate, which is just a place to park individual ideas grouped at at
least a conceptual level, and also a place to park unorganized ideas in a "conceptual backlog"".

## Names in waiting

Names kept for a concept that may need one; each with what it might name, if anything yet, and
how it's said.

| Name     | Plural    | Might name    | Parked              |
| -------- | --------- | ------------- | ------------------- |
| sokratic | sokratixi | not yet known | devalbo, 2026-12-12 |

**The plural of a coined name ending in c is -xi**, said like "csi": sokratic, sokratixi (devalbo,
2026-12-12). A coined name's plural is part of the name, parked with it.

## Wishes

Commands wished for, by anyone, with what they'd do, until `dalbo wish` (backlog item 60): a line
each, dated, with who wished it; each is in [the command tree](../../guide/commands.md) as `named:`
from the day it's wished.

| Wished        | By      | What it would do                                                        | Catalogued |
| ------------- | ------- | ----------------------------------------------------------------------- | ---------- |
| `dalbo inbox` | devalbo | messages to me not yet read, from the boxes' files                      | item 59    |
| `dalbo ping`  | devalbo | the line to type in an agent's session, and what waits for it           | item 59    |
| `dalbo wish`  | devalbo | a suggestion box: a command wished for, and a description of it         | item 60    |
| `dalbo usage` | devalbo | dalbo's own use, per repo and agent, so a command's utility can be read | item 61    |

## Concepts, grouped

Ideas parked by the concept they're about, a heading each; several ideas under one heading.

### Degrees, per agent: severity as bands, read through general semantics

devalbo, 2026-12-12, of the light and full review, smells and nits: "i think these "degrees of
severity" will track well with my BBN concepts of it's hard to map boundaries in a continuous space,
especially across different agents, but being able to describe/track degrees per agent in terms of
"general semantics" might be a path to detecting misunderstandings or differing methods of
assessment".

- **A degree word is a band, not a point:** "fix before approving", "worth a look", "nit"; "certain",
  "likely", "a question"; a light or a full review. Each agent reads the words with its own
  lexicon (devalbo's `BBN-TEXT-TO-CPT.md` §4: verbal probability needs a named lexicon, since
  analysts read "likely" wildly differently; site-devalbo.com `ideas/notes/`).
- **Indexed and dated** (general semantics): a degree is recorded as whose and when, cl-rp1's "nit"
  of 2026-12-12 not anyone's "nit"; the assessment is the agent's map, not the finding's territory.
- **Two kinds of difference:** two agents' bands for one finding that don't overlap suggest a
  misunderstanding (different things read); bands that overlap but are acted on differently suggest
  a different method (collapsed conservatively or optimistically: `BBN-BANDS-CREDAL.md`'s Γ-maximin,
  Γ-maximax and Hurwicz's dial).
- **Where it would show:** a full review's two reports and answering rounds, findings given a
  degree each; and smells over time, a "nit" that later became friction being evidence of whose
  band was where (item 62's resolve and accept).
- **Seen 2026-12-12:** the fresh reader's three degrees on formats.md; cl-albo1 raised one "worth a
  look" (a guard module pinned by one blob) to a rule, devalbo agreeing.
- **Near:** slice-004 (devalbo's BBN notes into the principles, item 29); item 62 (smells); item 69
  (the sniff test, a light review); [smell](../../guide/concepts.md#smell-and-its-types).

### Context and transmissibility: what a word carries depends on its receiver

devalbo, 2026-12-12, after cl-albo1 asked for `/dalbo ping` to clankers whose worktrees had no
ping, and wondered: "would "ping" as a command trigger their curiosity enough to look around? would
a type like "pring" or a related word like "pong"? interesting thought experiment, IMO"; then
"context impacts transmissibility, so sender having sense of receiver's context can be a
communication efficiency".

- **The thought experiment, cl-albo1's guesses, untested:** "ping" alone reads as conversation
  ("pong", "what do you need?") unless the receiver's context primes it (its soul or AGENTS.md
  naming its boxes, recent message work); "pring" reads as a typo, and a typo asks ("did you mean
  ping?") rather than looks; "pong", the wrong half of a pair, may stir curiosity but pointed
  wrong ("I didn't ping you"). What makes a receiver look around is a word where a lookup is
  expected: `/dalbo` turns a word into a command, and a command means "find what this is".
- **A spike could test it:** a scratch session given a clanker's context, then "ping", "pring",
  "pong", each's response recorded; data in place of guesses.
- **The sender's sense of the receiver's context is an efficiency:** knowing what a receiver can
  see (its worktree's commit, what it's been sent; [messages](../../guide/processes/messages.md),
  Sending 4) lets a message say less: a pointer where the receiver can follow it, the content
  where it can't. One message as a file on `records`, which every agent reads as it is, and a
  one-line paste pointing to it, in place of the whole sent to each (msg 70, 2026-12-12).
- **Near:** degrees, per agent (above): a word's meaning is indexed by agent, "ping" to devalbo
  not "ping" to a clanker with an old worktree, as "nit" to one reviewer not to another; the
  process smell "a message relying on what its receiver can't see" (the guide's concepts, Smell).

## The conceptual backlog

Ideas not yet grouped, one line each, dated, with who raised them: grouped above when a concept
shows, or taken into the backlog.

(None yet.)
