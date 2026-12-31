# The roadmap: five, in the order devalbo would like

By hand, by cl-albo1, till dalbo keeps it ([the idea](../slices/slice-046/roadmap.idea.md)). Set by devalbo, 2026-12-30T13:59:31.955Z: "i am ok with switching 3 and 5... questions page will help guide monitor behavior anyway... so maybe 4, 5, 3 should be the order; let's think of maintenance as "quality of life improvements", since we should maybe try to do a tooling spike while we're upgrading our dependencies"

| #   | What                                  | Slices and items                                                                                                                                                                                                                 | How far                                                                                     |
| --- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| 1   | dalbo in parts                        | slice-049, a theme, with its nine steps                                                                                                                                                                                          | the first of nine on `main`, and slice-049c; slice-049b next                                |
| 2   | quality of life improvements, a theme | slice-078, a tooling spike, dalbo's own install from the public repo first, its plan approved, for anybody with room after the open landing; slice-077, the libraries, item 431; then a spike of dalbo in a web server, item 432 | the libraries listed; [what the spike is for](quality-of-life/tooling-spike.idea.md) agreed |
| 3   | the questions page                    | slice-050a                                                                                                                                                                                                                       | approved, and queued for after the open landing                                             |
| 4   | the roadmap, the backlog and themes   | slice-067, then their commands                                                                                                                                                                                                   | slice-067 approved, and waits on slice-071b, in the backlog; its commands not designed      |
| 5   | `dalbo monitor`                       | slices 042d and 042a                                                                                                                                                                                                             | both approved                                                                               |

**Two rules of devalbo's,** 2026-12-30T13:42:30.304Z, to cl-ops1: "we should only have 5 items in mind for queuing up work with what we have available now"; and "maybe a good rule of thumb is there should always be a maintenance cycle on the roadmap somewhere to account for library upgrades/testing, and maybe some quality of life improvement to be investigated". That's the second of these.

**Beside it, and on no line:** slice-069's trial of StrykerJS, by a builder, so that it can be tried on slice-049 (devalbo, 2026-12-30T13:33:12.466Z). **Ready, and held back by nothing here:** slices 045e, 047e and 059a, for whoever has room.

**Under way, and on no line of it:** the open candidate, which lands first.

**It blocks nothing:** whoever can't help with the first takes from further down.

**It's managed and brought up to date once a week, on Mondays, the first on 2027-01-04** (devalbo, 2026-12-30T19:19:50.365Z: "monday is fine for weeklies"), and no longer in each daily: devalbo, 2026-12-30T19:17:03.725Z: "managing/updating the roadmap should be a weekly". How: [weeklies](weeklies.idea.md). **Each daily only confirms its first two:** devalbo, 2026-12-30T19:19:23.064Z: "maybe the daily should just confirm the top 2 things in the roadmap". Of each: is it still what's wanted there, is somebody at work on it, and if not, what's in the way? One that isn't right goes to devalbo that day, and doesn't wait for the week's end; a change to it is written below, as any is.

**Monitor comes after the questions page** since that says what waits for devalbo, which guides what monitor does (devalbo, the same).

## Not on it, and why

- **dalbo installed in another repo, slice-002e1:** patches made from what somebody meets as they try it, and no goal of its own for a clanker. devalbo, 2026-12-30T14:00:15.789Z: "i think installing dalbo in another repo would be another 'make patches based on feedback' rather than do it as a dedicated clanker goal during regular slice work". Its approved plan is kept, and each patch is made by what it says. **Trying it is the first part of slice-078** (devalbo, 2026-12-30T14:04:46.895Z: "maybe installing from public repo with no SSH should be the first quality of life improvement/tooling spike - on dalbo itself... but it doesn't have to stay in ops1 build queue for now..."). It's on [the list of what connects to the outside](outside.md).

- **slice-037, the backlog's items kept by dalbo as notes:** asked of devalbo for line 4, 2026-12-30T19:17:03.725Z: "no".

## Changes

Each after this is written here: what's finished comes off, and what's next goes on the end. **Any other is a process smell,** with who asked, when and why.

| When                     | What           | Who, and why |
| ------------------------ | -------------- | ------------ |
| 2026-12-30T13:59:31.955Z | the first five | devalbo      |
