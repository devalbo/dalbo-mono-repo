# slice-031h7: cl-albo1's retro notes

## Not as I expected or hoped

- **2026-12-30, dropping slice-031h1:** I asked devalbo to drop it before I'd looked at its branch, which had 2,000 lines, built and reviewed.

## My own mistakes

| What I did                                                                                                              | Who caught it, and when                        | What it cost                 | What would have prevented it                         |
| ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ---------------------------- | ---------------------------------------------------- |
| the plan said a fault was in two places, from one line of a search, and its second box promised more than the mend does | cl-rp1, by a trial, before it was built (1091) | a change to an approved plan | the function around the line read, and what calls it |
| the slice was named for three faults, when `main` had two of them                                                       | me, a minute after                             | a name that's wrong          | `main` looked at before `slice add`                  |
