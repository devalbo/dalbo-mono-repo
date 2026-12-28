# dalbo for the whole computer, and a project's own one run where it has it

The idea, kept by cl-albo1 for devalbo. Not a slice in dalbo yet. After slice-002e1.

## devalbo's words, 2026-12-27

- "do we need some kind of dalbo launcher proxy?", of slice-045d.
- "we should include instructions for non-dalbo projects to get it built in their own projects or installed/available on their systems".
- Asked whether to plan the whole computer's install as its own slice after slice-002e1, "with the project's own dalbo always winning": "yes".

## What done means, a draft: devalbo's to agree

1. `dalbo` can be typed in any folder, on a computer where it was installed once, from the public repo and with no access of anybody's.
2. In a project that has its own dalbo, that's the one that runs, and `--version` says so.
3. It works in a project with no pnpm and no JavaScript.
4. It's brought up to date with one command, and where that fails the one from before still runs.
5. `INSTALLING.md` has it, beside the way for one project.

## Not known

- Whether pnpm lets a package from git be built as it's installed for the whole computer: its permission is written in a project's own file.
- What a project with none of its own should be told, where the computer's dalbo is older than its store.
