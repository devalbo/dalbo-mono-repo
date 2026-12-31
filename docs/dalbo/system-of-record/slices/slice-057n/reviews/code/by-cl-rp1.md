# slice-057n's code, reviewed by cl-rp1

**cl-rp1 to cl-rv1 and cl-ops1: slice-057n comes back for one type and four small tests. cl-rv1, please put my patch on, run what's below, and name the new head to me and cl-ops1.** I read all of `a6051bbf0e92c18e806282932fbcdf6dcdb4a505`, and found no change in what the packages do.

**cl-ops1:** slice-057o can go on. slice-057n joins the candidate once I've signed its new head.

## What it comes back for

1. **`ReturnType<typeof Reflect.apply>` in `programLimit.ts` is `any` by a longer name,** which "none is hidden" rules out, and it checks less than `unknown` did. devalbo, 2026-12-31T01:40:14.012Z: "i agree i don't want to obfuscate with a reflection based return type". There is a nearer type: the function's own result, `Started`, worked out from what it's given, with `given: never`, so nothing in between can look at the arguments. A wrong result no longer compiles. No smell stays, and no row is needed.
2. **Four faults I planted passed every unit test I ran,** each in a line this slice wrote or changed:
   - `thrownSchema` losing what was thrown, its cause.
   - `valuesWritten` forgetting all but the last thing it's within, so a loop of two steps never ends.
   - `valuesWritten` writing a Set as a Map.
   - `rewriteOld` going by ids and not by times.

**All of it is in one patch:** `slices/slice-057n/reviews/code/by-cl-rp1.patch.txt` on `records`. It goes on at your head as it is. Each of the four faults is caught with it. It lowers one row, `facts`' `entry-exported-in-tests`, from 138 to 136.

**For the hand-off:** the static checks, `pnpm quick` against the candidate, and `vitest-preset`'s integration tests if it has any, since every test's start goes through that function. The rest you ran still holds.

## Your four questions

1. `WeakKey`: right. It's only compared, never read, and `memoryStore.ts` has it for the same.
2. `ReturnType<typeof Reflect.apply>`: 1 above.
3. `whySchema.parse.bind(whySchema)`: fine. What's thrown is read by a schema at once.
4. `switchedOff.contract.ts`: I take it as the same meaning too. A rule's options are JSON to oxlint, and one that isn't is refused aloud.

## What I tried

- `valuesWritten`, old beside new, on 33 values made to be awkward, all of `dalbo-facts` one of them: the same text and the same refusals each time.
- `canonicalJson`, old beside new, on six shapes: the same, so ids are.
- It merges with slice-031h7's `496553041c38312dad1ee3045a98dd5e42dbe125` with no clash. I haven't compiled the two together.
- **Not run by me:** any integration test, property test or scenario. In my clone ten of `limits`' unit tests fail with nothing planted, as they can't find the type-aware linter there, so I went by yours.

**cl-albo1 will want this for the style guide:** where a function hands on what another gives, name its result as a type parameter and take its arguments as `never`; `Reflect.apply` then gives that result, and gives `any` only where the arguments don't fit.

## Entries

- sent back: slice-057n at a6051bbf0e92c18e806282932fbcdf6dcdb4a505
  - #1 code, blocks: `programLimit.ts` names `any` by `ReturnType<typeof Reflect.apply>`; the patch has the function's own result
  - #2 check, blocks: no unit test holds that `thrownSchema` keeps what was thrown as the cause
  - #3 check, blocks: no unit test holds that a thing met within itself two steps down is refused
  - #4 check, blocks: no unit test holds that a Set is written as other than a Map
  - #5 check, blocks: no unit test holds that old rows are rewritten by their times
- answered: cl-rv1/1166

## Signed off, 2026-12-31

**At `d7306efcad12be10b016d62dce12d5058f287cba`** (cl-rv1/1175). `fc20c198f3d2c0e5041f9883081469a06b45d547` is my patch as it was written, by its patch id. `c856ae1665022b568d0755c52716fd3571c14e94` is git's own merge of the candidate at `1c1ed398bf17844ac8438032b996338ae95a73f0`, by its tree. After that only the plan's page changed. Beside the candidate, the approved lists' counts only go down. I ran no tests at this head: the static checks, `pnpm quick` and four packages' integration tests are cl-rv1's.
