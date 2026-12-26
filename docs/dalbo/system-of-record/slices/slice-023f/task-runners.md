# slice-023f: four task runners, and what an interface over them can ask

By cl-albo1, 2026-12-24, at devalbo's word: "reserach turbo and maybe another similar kind of runner cache to make sure interface doesn't overfit to moon or turbo or other stuff". moon 2.6.10 and turbo 2.11.13 were tried; Nx and Wireit are from their own docs, read the same day.

| Asked                             | moon                                     | turbo                                                     | Nx                                                                                 | Wireit                                  |
| --------------------------------- | ---------------------------------------- | --------------------------------------------------------- | ---------------------------------------------------------------------------------- | --------------------------------------- |
| Where a command is written        | moon's files                             | each `package.json`'s scripts                             | worked out by plugins from tools' configs, then `nx.json`, then the project's file | each `package.json`, in a `wireit` part |
| One definition for many packages  | yes, by tags and the like                | of what a task waits for and caches, never of its command | yes, `targetDefaults`                                                              | none                                    |
| A package going its own way       | its `moon.yml` adds to it or replaces it | its script's text                                         | its own file, over the default                                                     | its own text                            |
| A package without it              | `exclude`, or tags that don't match      | no script, or `extends: false`                            | not in the docs read                                                               | no script                               |
| The root's own tasks              | yes                                      | yes, `//#format`                                          | yes                                                                                | not in the docs read                    |
| A task that only waits for others | a `noop`                                 | one no package has a script for                           | not in the docs read                                                               | not in the docs read                    |
| What it settled on, without a run | `moon query tasks`, JSON                 | `turbo run <tasks> --dry=json`                            | `nx show project <name>`; JSON not in the pages read                               | nothing                                 |
| One task with several variants    | no: a task each                          | no: a task each                                           | yes, `configurations`: a task each here, as `build:production`                     | no: a task each                         |

## What that changed

The first interface asked, of each task in a package, whether it's as shared, changed, left out or never there. **Only moon can answer that,** and Nx mostly:

- **turbo and Wireit have no shared command** for a package's to differ from.
- **turbo doesn't tell "left out" from "never there" for certain.** Tried: a package with no `lint` script is listed, its command `<NONEXISTENT>`; one with `extends: false` isn't listed at all. In moon one that's left out is as absent as one that never was.

**What all four can answer is which package runs what.** So that's all the interface asks: a package, a task, and the line it runs, with the runner's defaults already in it. Whether packages differ is then worked out once, by the check.

- **moon and turbo print it themselves,** tried on this repo, 11 projects, and on a made-up one with turbo, its packages in folders of two depths.
- **Nx's** would need a word for a target with no command, its executor and options in a line. **Wireit's** would read each `package.json`.
- **A cache isn't in it:** whether a result came from one changes nothing in how a package is set up.

## Not looked at

Bazel, Buck and the like, which build from files of their own with no packages of pnpm's; and Nx or Wireit running. Neither is planned.
