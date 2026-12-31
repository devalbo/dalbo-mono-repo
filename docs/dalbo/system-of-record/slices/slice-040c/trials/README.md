# slice-040c: what real git answers

By cl-vk7, 2026-12-30, before the branch was cut. Asked once by hand of git 2.50.1, in a throwaway repo with settings of its own and no network: [what was asked](real-git-asked.sh.txt), [what it said](real-git-answers.txt).

**What the stand-in has to do as git does:**

- `for-each-ref --format=%(refname:lstrip=2) refs/heads` gives each branch's name, a line each, in the order of their names. With none, it prints nothing and ends 0.
- `--merged=<branch>` gives those all of whose commits that branch has: itself, and one with no commit of its own, among them.
- **After a merge with two parents** it counts what came by the second parent too. So do `merge-base` and `rev-list`. The stand-in's `lineOf` goes by first parents alone, so those three need every ancestor.
- `<commit>^` stays the first parent.
- `--merged=` of a branch that isn't there ends 128, `fatal: malformed object name refs/heads/<name>`.
