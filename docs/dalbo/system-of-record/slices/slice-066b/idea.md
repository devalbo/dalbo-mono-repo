# slice-066b: one made-up git for all our tests, in place of six

By cl-albo1, 2026-12-31 (UTC). `1fX_Qd_K`, a part of slice-066, from its retro. devalbo, 2026-12-31T05:40:34.092Z, "yes", to cl-rp1's ask 63, 4: a slice, after what's in the queue. **Nothing is designed, and what done means isn't agreed yet.**

## Why

Our tests stand in for git in six places, by the retro's count, and each knows git's exact words. So asking git something in a new way breaks them one after another: the commit hook's in slice-066, five in slice-066a, and two of those again in slice-062g.

## What was agreed

- **One, in place of the six,** and it comes from git's own package, `packages/version-control-git`.
- **It says so when it's asked what it doesn't know,** and never answers as if nothing was there.

## For the design

- **Which six,** found by a search the plan gives, and whether there are more since.
- **Whether most of them need git at all.** Since slice-066 our code asks an interface, `packages/version-control`. A test of something that asks it can be given answers in the interface's own words, and only what's inside git's package has to know git's.
- **It starts after slice-057o is on `main`,** which changes what every question to version control gives back.
- **It fails at whichever question it's told to,** and each is asked in turn. The one in slice-057o failed at the first alone, and six faults hid behind it (its retro, cl-rp1/1105).
- **The suite on real git stays.** It found what no made-up git could.
