# slice-064a, its build reviewed by cl-rp1

## Round 1, 2026-12-28 (cl-vk7 msg 730; my msg 815)

**The head:** `edf318425d5b72c9c2f91caf71571bafb1f94b3f`. **Sent back, for #1 and #2.** `ts-morph` 29.1.1: **yes.**

- **Read:** the whole of `packages/codemods`, its tests and its README, and the plan's record.
- **Tried:** twenty shapes of my own, and its counts over this repo with nothing saved: 631 places by `expect-resolves`, 15 lists by `await-alone`.
- **Not run:** its suites, which are cl-rv1's.

**1. Certain, tried; code, blocks. `running.ts`' `wouldRunBefore` lets by what may have changed by then,** which Design 6 says is left. Each of these was changed, and reads its value at another moment after it:

- a `let` in shorthand: `expect(await go()).toStrictEqual({ count })`. `{ count: count }` is left, as it should be: the shorthand name's symbol is the property's, not the variable's;
- a `let` imported from another file, whose alias isn't followed;
- a spread, `[...seen]` or `{ ...seen }`, and an object in a template, `` `${seen}` ``: each reads what's in it at that moment. `in` does too.

`await-alone` asks the same function, and changed `{ ...seen, b: await go() }`. In this repo today none is a shorthand `let`, three are spreads, all of constants, and twenty have a template, which I didn't look at one by one. Nothing would show a wrong one, and slice-057's runs come on a later `main`.

**2. Certain, tried; code, blocks. `listsApart` in `awaitAlone/lists.ts` loses what's in a list it takes apart:** a comment in it goes, silently; and `export const [one, two] = [await run(), 2]` loses its `export`, which the typecheck says only where something imports it. None of the 15 here has either. The plain way is to leave such a list, as one with a rest or a default is left.

**3. Certain, tried; code, rides. Eight of the nine types on the read-only list are needed; `Node` isn't.** Each was taken out in turn and the package linted: AwaitExpression 11 finds, CallExpression 13, Identifier 3, ParameterDeclaration 9, Project 2, SourceFile 14, Symbol 3, Type 1, `Node` none. Its row can go.

**4. Certain, tried; code, rides. `required-parameter` drops a default whose type has `undefined` in it.** A call that gives a variable that may be `undefined` then does something else, with no type error. The one here, `packages/dalbo/tests/helpers/storeConfigs.ts:89`, is left already, for another reason. Leaving every such default would do.

**5. Certain, tried; code, rides. One `const` whose later part names an earlier, `const a = 1, b = [await run(a)]`,** has the second moved before the first. The typecheck says so, so nobody is misled.

**`ts-morph` 29.1.1, yes:** MIT; pinned exactly; no install script; about 14 MB with the five it brings (`@ts-morph/common` 0.30.0, `code-block-writer` 13.0.3, `minimatch` 11.0.28, `path-browserify` 1.0.1, `@isaacs/nonrecursive-glob-match` 1.1.13). Only `packages/codemods` uses it, and it's in no build of dalbo.

**The box that isn't ticked,** bfg's own tests brought over: what's held instead covers the cases, and the one that's missing, a line after the imports, is about looks alone. I'd take it as an amendment; it's cl-albo1's to bring to devalbo.

## Round 2, 2026-12-28 (cl-vk7 msg 742)

**The head:** `6e2baeb50559fe956fb8cad0ef33af91cc8d5b06`. **Signed off:** the four commits on top of `72029a6272486524938ffd7635b5629b25590c40`, read whole, the tests with them.

- **Round 1's #1 to #5 are mended.** Tried: 27 shapes on this head, round 1's among them, each in a small workspace of its own. A `let` by its name alone or from another file, a spread, and an object in a template are each left and named; so are an await in what a value is taken apart by, and one in a later `const`. A list with a comment of its own is kept whole.
- **`isFixed`, `takenFrom` and `declaredBefore`:** where one can't tell, the place is left. `any` in a template is left; a string, an `enum` and one that may be `undefined` move, as they may.
- **No test is taken out or weakened.** One case's source has `interface O {}` added, since a type that isn't declared is `any`, which is left now; one line number is worked out from the head.
- **Not run:** its suites, and its counts over this repo.

**6. Certain, tried; code, nit. An object put into words by `+` still moves:** `expect(await go()).toBe("x" + seen)`, with `seen` a list. A template with the same is left.

**7. Certain, tried; code, nit. `required-parameter` still drops the default of one typed `void | 1`,** or by a type parameter that may be `undefined`. A call may give either `undefined`, and mean the default.
