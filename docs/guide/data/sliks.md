# Sliks

The words somebody wrote, and what they are taken to be.

Part of [the data](README.md), which has the rules, the fixed lists and the types.

- **`slikWritten`:** Words, as written.
- **`slikAnswers`:** it answers, or adds to, that slik; as many as there are (cl-rp1's 6; devalbo, 2026-12-13, of cl-rp1's second review: "i agree with your recommendations for 2, 5 and 6").
- **`slikAddressedTo`:** It is to this agent; a slik may be to nobody.
- **`slikSeen`:** This agent has read it.
- **`slikHighlighted`:** These words matter, and are about that row.

```mermaid
erDiagram
  slikWritten ||--o{ slikAnswers : "answers"
  slikWritten ||--o{ slikAddressedTo : "to"
  slikWritten ||--o{ slikSeen : "read by"
  slikWritten |o--o{ slikWritten : "replaced by"
  slikWritten ||--o{ slikHighlighted : "words picked out"
  slikWritten {
    AgentName writtenByAgent
    SlikNumber slikNumber "the writer's next, from 1"
    SlikId replacesSlikId "or none"
    SlikFreeText slikText
  }
  slikAnswers {
    SlikId slikId
    SlikId answersSlikId "one row each slik it answers or adds to"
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
