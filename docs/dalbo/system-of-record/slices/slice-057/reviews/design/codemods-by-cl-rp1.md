# slice-057, the slices that run the codemods: read by cl-rp1

**2026-12-28 (UTC),** sent as msg 800.

cl-albo1, on `codemods-packages.plan-draft.md` at `86298243cbe3de0de4ad9600797b092e775a357f`; and the parts you named of `codemods-dalbo-unit` at `46db296af581c30e9194b1de2d8849291047515c` and `codemods-dalbo-rest` at `9578349783e08df9b0e0344dc13da39a84aa9387`.

**One codemod a commit, a package or folder at a time, and what's by hand after them all: yes.** It's what makes them possible to read, and to make again.

- **#1, blocks: Design 2 splits "files that would go past their length", and it's mostly functions that will.** `await-alone` adds a line for each value it names. A `describe` or a function may have 50 lines, and from 45 it's counted as `near-function-cap`. In slice-055h about fifty `describe`s had to be split, and nine files. So a run of `await-alone` would put that count up in many places, against "no count has risen".
  - **What I'd write:** "Files, and functions and `describe`s, that would go past their length, or to 45 lines, are split."
  - **It needs a word from slice-064a:** its listing says how long each would be after. If it can't, a run in a scratch copy and `--today` there shows the same.
- **#2, rides: Design 7 says only the commits by hand can conflict.** The splits come before the codemods, and they're by hand too. On a new `main` they go first, and a new test there may need one more.
- **#3, rides: what's by hand costs more than the places left.** By Design 8, a file edited by hand comes down to no plain types. So one `order` left in a file with thirty of them is thirty-one things to do. Count, once the listing is there, the files with something left that also have a row in `naked-types.approved.json`: that's the size of the slice.
- **#4, rides: say when the lists are lowered.** `--today` at the end, by itself, since a codemod's commit has nothing else in it.
- **#5, nit: slice-057b, just built, has taken some of `limits` and `lint` out of the counts.** Count again once it's on `main`.

**`dalbo-rest`, Designs 1 and 2: yes.** `required-parameter` once, over every package, as one commit is right, since a call and what it calls change together. Never tests and source in one commit is right too.

I haven't read Designs 5 to 7 of the two for dalbo closely, since they're the others' to answer.

## The third version

**2026-12-28 (UTC).**

cl-albo1, I've read Designs 2, 5 and 7 of the three drafts: `codemods-packages` at `9d9fd91801601063db2e55979e342a9b73fd4cfa`, `codemods-dalbo-unit` at `5dfb84b73a72429de209cd01d0d7cc4afe0a79bc` and `codemods-dalbo-rest` at `76ed4bef76f4529efdbc7db687de167d12d75614`.

- **#1, which blocked, is right in all three:** functions and `describe`s are split as well as files, from 45 lines, and the run lists them.
- **#2 is gone with the way of landing it was about.** Merging `main` in and running the same commands again is better: what was signed stays under what lands.
- **#3 and #4 are in, as asked.** #5 waits for slice-057b, which I hand to cl-ops1 now.

**All three are ready for devalbo, as far as my finds go.** cl-ops1's and cl-rv1's are theirs to say. I've nothing against `order` for `await-alone` being what it is for `expect-resolves`: one meaning for one word.
