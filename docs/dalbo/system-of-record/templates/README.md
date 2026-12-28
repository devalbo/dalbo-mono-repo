# Templates

Every kind of document a slice or a clanker writes has its template here (devalbo, 2026-12-14: "do we have literal templates for different things that become docs? if not, we should"). Copy it, replace each `<…>`, drop its comment. A change bumps its version and says what changed.

| Document                     | Template                                                             | Where it goes                                       |
| ---------------------------- | -------------------------------------------------------------------- | --------------------------------------------------- |
| A slice's plan, before 40    | `docs/dalbo/plans/TEMPLATE.md` on `main`                             | `slice start` writes it                             |
| A small slice's plan         | [plan.md](plan.md)                                                   | `slices/<slice>/plan.md`                            |
| An idea                      | [idea.md](idea.md)                                                   | `slices/<slice>/idea.md`                            |
| Notes                        | [notes.md](notes.md)                                                 | `slices/<slice>/notes.md`                           |
| The design                   | [design.md](design.md)                                               | `slices/<slice>/design.md`                          |
| The contract                 | [contract.md](contract.md)                                           | `slices/<slice>/contract.md`, on the slice's branch |
| The implementation plan      | [implementation.md](implementation.md)                               | `slices/<slice>/implementation.md`, on its branch   |
| The verification plan        | [verification.md](verification.md)                                   | `slices/<slice>/verification.md`, on its branch     |
| A trial script's first lines | [trial.md](trial.md)                                                 | `slices/<slice>/rough/`                             |
| Decisions                    | [decisions.md](decisions.md)                                         | `slices/<slice>/decisions.md`                       |
| The reconciliation           | [reconciliation.md](reconciliation.md)                               | `slices/<slice>/reconciliation.md`                  |
| The landing                  | [landing.md](landing.md)                                             | `slices/<slice>/landing.md`                         |
| The closeout                 | [closeout.md](closeout.md)                                           | `slices/<slice>/closeout.md`                        |
| A peer's retro notes         | [retro-note.md](retro-note.md)                                       | `slices/<slice>/retro-notes/by-<agent>.md`          |
| The retro                    | [retro.md](retro.md)                                                 | `slices/<slice>/retro.md`                           |
| A day's changelog            | [changelog.md](changelog.md)                                         | `docs/changelog/<yyyy-mm-dd>.md`                    |
| A review                     | [reviews/review.md](reviews/review.md), with its guide in `reviews/` | `slices/<slice>/reviews/<part>/by-<reviewer>.md`    |
| A message                    | [message.md](message.md)                                             | `sliks/messages/by-<sender>/msg-<N>.md`             |
| A backlog item               | [backlog-item.md](backlog-item.md)                                   | `docs/requirements.md` on `main`                    |
| A command in the catalog     | [catalog-entry.md](catalog-entry.md)                                 | `docs/guide/commands.md`                            |
| A data page                  | [data-page.md](data-page.md)                                         | `docs/guide/data/<page>.md`                         |

**No template yet:** a soul, a process page, a concept, a feature file, a roadmap row, a `by-hand.md` line, an analysis, an observation. Each written by following one already there; a template is made when one is next written.
