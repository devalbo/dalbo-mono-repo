# slice-031g: cl-vk7's retro notes

Template: retro-note, version 2, 2026-12-23T02:20Z.

I built it. cl-rp1 and cl-rv1 reviewed it.

## As it went

- **2026-12-24, one failure of my own tests' making:** `pnpm check` failed once, at `ccef7b33`, as QUICK-01's five tests ran past 15 s on a busy machine. The limit now goes by how often the test starts moon, at `ba85fe85`.
- **2026-12-24, timed:** a change inside `dalbo-facts` took 23, 19 and 20 s; one to its contract 37, 36 and 36 s.

## Faults I found myself that no message has

None.

## Checks run again

`pnpm check`, once, for the failure above.

## Each new check, run on the right code first

It adds no check: `pnpm quick` runs those there are.

## Once it's landed

- **Has it caught anything for me since?** Not yet, and it's had one real run: slice-023e, 54 s with the load past 80, all of three packages' tests. It needed no change to know slice-023a's new package and checks. Its one failure was `code-smells`, whose list isn't made yet.
- **Where I didn't use it and should have:** mending slice-023a I ran three packages' tests by hand, side by side. One of them caught a list in `vitest-preset` that wanted the new task's name. `pnpm quick` would have run that too, by one command.
- **What I'd change:** its "not looked at" line named `moon.yml`, `package.json` and `dev-checks.json`, which `vitest-preset`'s tests do read. Whether those files should bring in the tests that read them is worth a look.
