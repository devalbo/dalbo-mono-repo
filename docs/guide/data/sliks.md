# Sliks

The words somebody wrote, and what they are taken to be.

Part of [the data](README.md), which has the rules, the fixed lists and the types.

- **`slikWritten`:** Words, as written.
- **`slikRelatesTo`:** How it relates to a slik it names: `re`, it answers it; `adds`, it adds to it; `corrects`, it corrects it; `after`, it follows it without answering; `supersedes`, it supersedes it, which stands, shown superseded (R12: devalbo, 2026-12-20, "Supersedes only, no replace"). A row for each slik named, so "supersedes msgs 47 and 48" is two (slice-012c, Design 1, in place of `slikAnswers` and `slikWritten.replacesSlikId`; devalbo, 2026-12-16, R4: "B: slikRelatesTo (Recommended)"). Answered, for an agent, is an `re` written by that agent alone; `adds` and `corrects` never answer (cl-rp1's read of R11, msg 138; devalbo, for slice-012d: "A `re` by the agent itself").
- **`slikAddressedTo`:** It is to this agent; a slik may be to nobody.
- **`slikSeen`:** This agent has read it: written by `sliks rx` and by `poll` (never `poll --check`), after it shows them, one for each message it showed, named by id and no other, so one written while it reads waits for the next run (slice-012d, Designs 2 and 7).
- **`slikHighlighted`:** These words matter, and are about that row.

```mermaid
erDiagram
  slikWritten ||--o{ slikRelatesTo : "relates to"
  slikWritten ||--o{ slikAddressedTo : "to"
  slikWritten ||--o{ slikSeen : "read by"
  slikWritten ||--o{ slikHighlighted : "words picked out"
  slikWritten {
    AgentName writtenByAgent
    SlikNumber slikNumber "the writer's next, from 1"
    SlikFreeText slikText
  }
  slikRelatesTo {
    SlikId slikId
    SlikId toSlikId "one row each slik it names"
    SlikRelation relation "re, adds, corrects, after or supersedes"
  }
  slikAddressedTo {
    SlikId slikId
    AgentName toAgent
  }
  slikSeen {
    SlikId slikId
    AgentName seenByAgent
  }
  slikHighlighted {
    SlikId slikId
    SlikFreeText highlightedText "or none, for all of it"
    RowKind aboutKind "or none"
    RowId aboutId "or none, with aboutKind"
  }
```

## The words, and what they're taken to be

devalbo, 2026-12-13: "if someone's making an observation, should it come from a slik since that's the fundamental unit of "text input"?"; then "observations are just highlighted
sliks?"

- **`slikWritten`:** words somebody wrote, as they wrote them, to nobody in particular or to as many as `slikAddressedTo` says.
- **Each has its writer's number** beside its id, `slikNumber`, so it's named as people name it, "cl-vk7 msg 55" (devalbo, 2026-12-13: "Keep numbers"): the highest that writer has, plus one, given under the store's lock, never a count; an imported one keeps its own, gaps and all.
- **`slikHighlighted`:** some of those words picked out, and the row they're about, if any. `highlightedText` is the words exactly, refused if the slik doesn't have them, and empty for
  the whole slik.
- **What they are is a label,** put on the highlight: an observation, a nit, a decision ([what's said about a row](said-about-rows.md)).

**The writer and the highlighter are two people:** devalbo says something in passing, cl-albo1 highlights it, and both are on record. One slik may have many highlights.

**Not every word is a slik's:** `note` and a `Because` are part of the row they're in, and mean nothing apart from it.
