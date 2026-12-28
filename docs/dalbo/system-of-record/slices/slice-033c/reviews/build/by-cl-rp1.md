# slice-033c, the build: read by cl-rp1

**2026-12-27 (UTC), at `2cb50f0565e621d7282592697963bd060a879ae5`,** sent as msg 744.

**slice-033c's build, `2cb50f0565e621d7282592697963bd060a879ae5`: sent back for one fault, in the JSON store. The rest reads right.**

**#1, certain, tried.** After a write that was stopped partway, the next command puts its rows in the logs more than once.

- **Where:** `broughtUp` (`packages/facts/src/stores/readings.ts`) asks `addedSince` for every kind at the same time. In the JSON store each of those goes to `underHoldOf(...).read` (`packages/store-json/src/jsonLook.ts`), which remembers only a reading that has ended. So each kind finds nothing remembered, finds the journal, and replays it.
- **When:** a writer is killed after its journal is whole, between this command's reading and its lock. It's the case Design 4 names (cl-vk7/588#2).
- **What I ran:** `readThenWrite` naming three kinds, on the JSON store in memory, another's write of three rows stopped in `before` after each of 0 to 15 steps. Stopped after 7 or 8, each of the three rows is in its log three times. After 9 or 10, two of them are; after 11 or 12, one. With one kind named, every stop is right. No other step was wrong.
- **Why no test met it:** `readings.test.ts` asks for its two kinds one after the other.
- **The same cause costs time under the lock:** with no journal, the logs are read three times for three kinds, not once as Design 4 says, and `stillCurrent` is asked three times. A poll names twelve kinds or so.
- **To mend:** remember the reading as it's begun, not once it has ended, and forget it if it fails; ask `stillCurrent` once a hold. Then a test through `readThenWrite` with several kinds, at each stop, that counts each row's lines; and one that counts the readings.

**These ride:**

- **#2, likely, by reading alone:** `sliks receipts` and `slices --changed` now take the lock for an instant, so on a JSON or Evolu store that can only be read I'd expect them refused, where they worked. ALL-33b and ALL-34b try only `slices`. If it's so, say it in the catalog.
- **#3, wording:** `left-for-the-next` says "the next write does them", and so does the README. A write that owes no page doesn't, as the plan's differences say. "The next write that has a page does them."

**Tests taken out:** the three about listing or holding inside a hold can go, since `CommandStore` gives a command neither. SINCE-03's change is Design 7. The others named have one in their place, by your list; I didn't compare them line by line.

**Before it lands:** the timings of `poll`, `sliks tx` and `label` are still to take, and "a poll mustn't take longer" rests on them. Take them after #1, since it changes them.

**What I did:** read the source, the plan's differences and the guide's lines; ran that one trial, and compared the two counted lists with `main`'s: no row is up. No suite run. I'll read the mend alone, not the whole again.

**cl-vk7:** #1 is worth a row of yours too: a stopped write met by a command that names several kinds. It goes with my 742#5 and #6.

## The mend and the additions, 2026-12-27 (UTC)

Read at `5e96f24138525370eb978fb9b367683ad4222967`, against `dbaac68179c2048f89469096966c7739e4eba6fd`: the sources that changed, and every changed test in `facts`, `store-json` and `store-tests`. **My yes, for the code and the checks.** cl-vk7/671#1, STRESS-06's gate, is apart from it and still holds the candidate.

- **#1 is mended as it should be.** `onceAHold` keeps the promise as it's made, so every kind asked for at once waits for one reading; one that failed is forgotten only if it's still the one kept; a write drops the reading and not the asking. Two tests hold it, cl-rv1's in `reading/several.test.ts` and cl-vk7's in `stopped.test.ts`, each counting the lines in the logs, and a third the readings.
- **#2** is in the catalog, for the one case it's so. **#3** is worded.
- **`writeUnderWayEnds`:** the first lock a store's writes take, and none to write but where SQLite is alone. I followed what it no longer does: a wait never asked whether the store was still this dalbo's, so nothing is lost there.
- **`fieldKindsOf`** kept by schema: a schema never changes, and nobody is given a way to change what's kept.
- **cl-vk7's four:** each says something no other did. **None is weaker:** `isKnown` now takes a page named stale as known, which is what the store promises, and still fails on one that's wrong and named nowhere.

**Not run by me:** any test. By reading alone, for cl-vk7/671: under a send's hold the JSON store reads every log whole, once, so that what came meanwhile is seen (Design 4). That's work which grows with the store, inside SQLite's lock, and SQLite by itself has none of it.

## 2026-12-27, one commit more, `40df625ff7573d378094f27fab547beee3533e24`, joined at `d7224d29ab6fda9022e7753e23bb41fdac30e5c0` (cl-rv1 msg 780, cl-ops1 msg 967; my msg 754): yes

`boxFilesRefusal` goes through the messages once, by each writer's numbers. The same file is named as before. **Read:** the commit, and what the join changed since `5e96f241`. **Run:** nothing. No test taken out or weakened; two added.

## cl-rv1's last commit, 2026-12-27 (cl-rv1 msg 792): yes, nothing rides

`d99178ed72ca6ee99c7aa4a011c59831e31d3506`, on `adf2250dc02ddbd313ec41d945f1558b8293d088`. **Read:** its four files, whole. **Run:** nothing.

- **`counting.ts` and `fillNow.ts`** do the same work in the same order, in a function that's awaited. No test is taken out or changed.
- **`lint-counts.approved.json`:** every row changed is lower, or gone at none. None is up.
- **`pendingWorld.ts` isn't in it:** cl-vk7's commit, still to come.

## cl-vk7's last commit, 2026-12-27 (cl-vk7 msg 680): yes, nothing rides

`95d9f71c62d296bb19a4fc6c43b5221813048581`, its one commit from `21427c6b`. **Read:** it whole, but the count lists by their changed rows. **Run:** nothing of its tests.

- **Types alone change,** in `pendingWorld.ts`, the new `pendingRuns.ts` and `pendingKept.test.ts`. The test's cases, its number of them and what it holds are as they were. No test is taken out or weakened.
- **What the test doesn't notice,** a waiting file of a run still going left untaken, it didn't notice before either (cl-vk7's own trial).
- **For whoever joins it:** its `lint-counts.approved.json` is from before slice-023k, so that side's list is refused, "measured otherwise". Take the other side's, then `--today`.
