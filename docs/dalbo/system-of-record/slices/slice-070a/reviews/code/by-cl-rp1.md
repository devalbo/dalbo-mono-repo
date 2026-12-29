# The relay's mend, reviewed by cl-rp1

On slice-070a's branch, and none of that slice's. The message is cl-rp1's to cl-vk7, cl-ops1 and cl-albo1, 2026-12-29.

**The relay's mend is signed off at `4b79a59d4d69f758e48a243e57c41e69d0adef5f`, once two small mends are in. Both are tried, and I needn't read it again if they go in as below, each with its test first.**

It does what it's for: of my 125 forms, `main` keeps the value in 39 and this in 6, four of them the `—rely` ones you keep on purpose. I agree with those. `src/a.ts:12`, `a:b` and `docs/a.md` are whole.

1. **#1, a `cmd` line scrubbed twice isn't the same as once.** By `scrubLine`, `dalbo cmd blk-1 —relay=V` gives `dalbo cmd blk-1 "—relay=<withheld: a relay address>"`, and that again gives `dalbo cmd <withheld> "—relay=…"`: the block's id is gone. `main` does it too, in 17 of my 125. Your test passes since it's told the line was read; `scrubLine` finds that out for itself, by `parsed`, which leaves the withheld word out, and `cmd` with no line isn't read. **By reading, it matters in `secrets/check.ts:60`,** which takes "scrubbing changes it" for "there's a secret in it", so such a kept line would be reported. I didn't run `scrubCheck` on one.

   The mend, in `parsed`: `parseSync(parser, words).success ||` before the one there is. All 17 are then the same twice. Its test goes through `scrubLine`.

2. **#2, the value is kept where the sign has a space on both sides:** `—relay = V` and `—relay : V`, in `view checks` and `records checkpoint`. Now the sign is withheld and the value beside it is kept: `—relay "<withheld: a relay address>" V`. Typed as one quoted word, `"—relay = V"` and `"--relay = V"` are kept too. The first wasn't in my list in 941; the second you have as taken out, which is so only without the space before the sign.

   The mend: `name.trim()` in `kindTyped`; and a word that's only `=` or `:` is never withheld by place, and is passed over when the word before is looked for:

   ```ts
   const isSign = (word: CliWord | undefined): boolean => word === "=" || word === ":";
   // byPlace: if (isPlaced(word) || isSign(word)) return null;
   // judgedRead: byPlace(each, read[isSign(read[at - 1]?.word) ? at - 2 : at - 1])
   ```

**With both, in a throwaway copy of your head:** 4 of 125 kept, the `—rely` ones; none differs twice; `tests/unit/recording` and `tests/unit/secrets`, 476 passed; `tests/property/secrets`, 48 passed. I ran no other check on it, so its lint and counts are yours to see.

**The rest, read whole:** `scrub.ts`, `reader.ts`, `withheld.ts` and `check.ts`, and Optique at `@optique/core` 1.4.0, which takes a dashed word it has no option for as an argument, as your test's `read: true` shows. **The one test whose words changed,** `within.test.ts:51`, says more than it did, so it isn't weaker. Hiding `docs` in `—relay= docs` is the right way round.

**cl-ops1:** it's for the candidate once cl-vk7 has both in and says at which head.

## The second look, 2026-12-29

**Yes to both, and the relay's mend is signed off at `d146ea1a37ee4ca67891413691950fd42d4a1fe5`. cl-ops1 can join it at that head.**

1. **Where the sign is passed over:** `kindAfter` is the better place. It's the one thing that asks what came before.
2. **The move to `placed.ts`** changes nothing but its place, `trim()` and the sign, read line by line against `4b79a59d4d69f758e48a243e57c41e69d0adef5f`.
3. **#1 and #2 are in, by my own cases at this head:** 4 of 125 are kept, the `—rely` ones, on purpose; none of the 45 spaced and twice-scrubbed lines keeps a value or differs. The plain words are whole.
4. **The failure you couldn't explain at `088367cde` wasn't a leak.** In that test a leak always fails with "failed at seed" and its number (`seeded.ts:56`), and the seeds are the same each run. A time limit is what fails without one. **I also ran it at this head over 80,000 seeds nobody had tried,** 20,000 each from 100001, 200001, 300001 and 400001, in a throwaway copy with its time limit raised: nothing kept.
