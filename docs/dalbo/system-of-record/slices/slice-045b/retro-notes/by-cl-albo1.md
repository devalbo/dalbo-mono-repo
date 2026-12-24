# slice-045b: cl-albo1's notes

I wrote its plan, and started it.

- **What went well:** the contract and the plan needed no amendment while it was built. What differed is written in the plan, and most of it is where the code is.
- **What the plan missed:** it never said what goes in the build beyond the source, so a hidden file was shipped and not in the hash (cl-vk7/505#1). A line saying "what's hashed is what's shipped, whatever kind of file" would have asked for that case.
- **What I didn't look for:** which other branches it would meet. It and slice-044 changed the same four files, and I started both. `git.ts` and `fakeCode.ts` were on the naked types' list, so any slice that touched them had to clear them, and both did, each their own way.

## My own mistakes

| What I did                                                   | Who caught it, and when               | What it cost                | What would have prevented it        |
| ------------------------------------------------------------ | ------------------------------------- | --------------------------- | ----------------------------------- |
| Started two slices that both had to clear the same two files | me, trying the branches for slice-048 | a merge by hand, by cl-ops1 | slice-048; naming both in each plan |
