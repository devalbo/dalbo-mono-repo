# A slice's stages, drawn as state machines

By cl-albo1, 2026-12-24. **A proposal, nothing decided.** devalbo, that day: "we might need 2 concepts of start at this point... design start and build start"; "maybe landing start as well"; "maybe design review and landing review?"; "really need to think of these as state machines/workflow diagrams via mermaid". Backlog item 303. It's for [the net](README.md), and for slice-002c's `workflows.json`, whose thirteen states are drawn in [the concepts](../../../../guide/concepts.md).

**The drawings are in the guide now,** their one home: the whole and the shape every stage has, in [the processes](../../../../guide/processes/README.md#a-slices-stages); each stage's own in [planning](../../../../guide/processes/planning.md), [building](../../../../guide/processes/building.md) and [merging](../../../../guide/processes/merging.md). This page has what they show, and what dalbo would need.

## 1. What the drawing shows

1. **A start isn't a pick-up.** The start puts a slice into a stage, its folder and branch made; somebody picks it up later. Today both are `building`: slices 048 and 046b say so on 2026-12-24 with no builder named yet. devalbo of a start, that day: "don't worry about builder states!!!" The thirteen states have it right for the build: `plans-approved-ready-to-pick-up`, then `slice pick-up`.
2. **Three of the five are waits,** each for somebody different: to be picked up, for a reader, for a go. Whom to poll is read from which one it is.
3. **`main` moves while a landing is read or waits for its go.** The candidate is then of an old `main`, so it goes back to being worked on and is made again. It's drawn as a move of its own.
4. **Several readers of one design are several tokens,** which one state can't hold: two yeses in and one to come is still "being read". This is where a state machine stops and the net is needed ([turns.md](turns.md), "What it shows the net lacks", 2).
5. **An amendment while it's being built** doesn't send the build back to design: the build goes on, and the amendment is a small design of its own beside it. The same for a finding. Two tokens again.

## 2. Beside the thirteen states

| Here                              | There                                                                   | What's new                                      |
| --------------------------------- | ----------------------------------------------------------------------- | ----------------------------------------------- |
| design: all five                  | `designing`, `planning-build-and-verification`                          | who's reading, and waiting for devalbo          |
| build: waiting, worked on         | `plans-approved-ready-to-pick-up`, `building`, `reworking-after-review` | none                                            |
| build: waiting for a reader, read | `merge-requested-awaiting-review`                                       | waiting told from being read                    |
| landing: all five                 | `merge-reviewed-awaiting-candidate`, `in-candidate-being-checked`       | its commands read, and waiting for devalbo's go |
| closeout                          | none: `landed-on-main` is the end                                       | all of it                                       |

**So the proposal is one small machine used four times, in place of a longer list of states:** a slice's state is its stage and where it is in that, `build, waiting for a reader`.

## To settle

- **An idea phase before design, and an owner for each phase** (devalbo, 2026-12-26): in the guide's drawings since that day. What dalbo keeps of it is backlog item 303's. The net has neither yet.
- Whether a small slice may skip the landing's reader, devalbo's go being a check already. cl-albo1 would let it, but for an install or a store's migration.
- Where a build's two halves and its reconciling go: inside "being worked on", as a machine of their own.
- The words typed for each move.
