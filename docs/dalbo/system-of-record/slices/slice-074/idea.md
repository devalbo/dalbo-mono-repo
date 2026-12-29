# slice-074, a spike: one tool that checks documents and the diagrams in them (item 411)

By cl-albo1, 2026-12-29. **An idea, and a spike:** it answers a question, and builds nothing that's kept. **What done means is agreed:** devalbo, 2026-12-29T18:23:17.026Z: "yes" (ask 284). Added as slice-074, `uJGLCcmH`.

- devalbo, 2026-12-29T17:52:28.245Z: "i think the concept of a document/embedded diagram reviewer/validator would be a useful generic tool"; and 17:52:36.769Z: "make a spike for this".

## Why it's worth asking

This repo's documents, `main`'s and `records`' together, are some 2,700 Markdown files, messages and transcripts left out, with 103 Mermaid diagrams: 43 flowcharts, 23 of states, 21 of tables and 16 of sequences. **Nothing here checks that a diagram draws, or that it still says what's so.** What we do check is in pieces, each made for one job:

| Today                                   | What it holds                                      | Whose documents                 |
| --------------------------------------- | -------------------------------------------------- | ------------------------------- |
| `doc-links`, in `packages/lint`         | a link goes to a file that's there                 | `main`'s                        |
| `plan-check`, a script on `records`     | a plan has its parts, in order                     | plans                           |
| `contract-check`, a script on `records` | a contract compiles, and its examples hold         | contracts                       |
| the formatter                           | the layout                                         | those it's given                |
| a reader                                | everything else: is it clear, true, and up to date | those somebody is asked to read |

## The question

**Which faults of a document or a diagram can a program find, which need a reader, and is one tool for any repo worth making, or is it there already?** Two jobs, and maybe two answers:

- **Validating,** by a program, the same each time: does the diagram draw; are the names in it ones there are; does a link go anywhere; are the parts there.
- **Reviewing,** by a clanker or a person: is it clear; does the picture agree with the words round it; is there too much in it. A program may still help, by drawing it and putting it beside its words.

## What done means

- [ ] **What goes wrong in documents and diagrams, by cases we've really had,** on one page, each marked: a program can find it, or it takes a reader.
- [ ] **What's there already is looked at first,** by its own docs, for Mermaid and Markdown, and the likeliest tried on our documents, by exact version, each approved by devalbo first.
- [ ] **A throwaway checker is run over this repo's documents, and over bfg's, read alone:** how many of the 103 diagrams don't draw, what else it found, and how much of that was right.
- [ ] **A recommendation:** use what's there, make one of our own, or leave it; if our own, what it's called by any repo with, and which slices would follow. Nothing of it goes into `main`.

## Near it already

- **slice-032,** a spike, D2 for the graphs dalbo draws: about making pictures. This is about checking them. Whichever goes second reads the first.
- **Item 327,** the packages' picture made from the rule: a picture that's made can't be wrong in the way one drawn by hand can. So "make it, and don't check it" is one of the answers for some.
- **Item 39,** the lifecycle's diagrams made from `dalbo/workflows.json`: the same.
- **slice-059e,** where a slice has got to, as a diagram.
- **slice-019 and item 395,** where documents live: a tool that's given text, and not a path, works wherever they are.
