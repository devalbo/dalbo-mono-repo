import { describe, expect, it } from "vitest";
import { FILE, swept, sweptIn } from "./swept.ts";

/**
 * Where await-alone moves an `await` (src/codemods/sweeps/awaitAlone/placing.ts), and where it
 * won't: each one left said, a line each, so what runs keeps running in its order.
 */

/** Each await left, after what, and why it's said to be. */
const LEFT = [
  {
    what: "a ??= that runs its right only when nothing's there",
    body: "  running ??= await start();",
    why: "in a part that runs only sometimes",
  },
  { what: "an ||=", body: "  done ||= await check();", why: "in a part that runs only sometimes" },
  {
    what: "an && it decides",
    body: "  f(ok && (await load()));",
    why: "in a part that runs only sometimes",
  },
  {
    what: "a ?:'s branch",
    body: "  f(ok ? await load() : 0);",
    why: "in a part that runs only sometimes",
  },
  {
    what: "an optional call's argument",
    body: "  page?.show(await load());",
    why: "in a part that runs only sometimes",
  },
  { what: "a call", body: "  f(g(), await load());", why: "g(…) runs before it" },
  { what: "a method's call", body: "  f(x.g(), await load());", why: "g(…) runs before it" },
  { what: "a call inside a list", body: "  f([g()], await load());", why: "g(…) runs before it" },
  { what: "a step after", body: "  f(i++, await load());", why: "i++ runs before it" },
  { what: "a step before", body: "  f(++i, await load());", why: "++i runs before it" },
  { what: "an assignment", body: "  f((i = 2), await load());", why: "i = 2 runs before it" },
  {
    what: "a new over lines, said by its first",
    body: "  f(new Map([\n    [1, 2],\n  ]), await load());",
    why: "new Map([ runs before it",
  },
  {
    what: "a branch's body without braces",
    body: "  if (ok) f(await load());",
    why: "a statement that's a branch's or a loop's body without braces",
  },
  {
    what: "a loop's body without braces",
    body: "  while (ok) f(await load());",
    why: "a statement that's a branch's or a loop's body without braces",
  },
  {
    what: "a loop's step",
    body: "  for (let i = 0; i < 2; i += await step()) {\n    use(i);\n  }",
    why: "in a ForStatement's part that runs more than once",
  },
  {
    what: "a branch's condition",
    body: "  if (g(await load())) {\n    use();\n  }",
    why: "in a IfStatement's part that runs more than once",
  },
  {
    what: "a field's value",
    body: "  class C {\n    field = [await load()];\n  }\n  return C;",
    why: "outside any statement",
  },
  {
    what: "a parameter's value",
    body: "  const g = (a = [await load()]) => a;\n  return g;",
    why: "outside any statement",
  },
];

/** What an await is moved after, since it only works a value out or runs nothing. */
const MOVED_AFTER = [
  { what: "an operator's left side", body: "  f((await load()) ?? 1);" },
  { what: "an operator that always runs its right", body: "  f(1 + (await load()));" },
  { what: "a ?:'s condition", body: "  f((await load()) ? 1 : 2);" },
  { what: "an optional read before it, in a call that isn't", body: "  f(c?.d, await load());" },
  { what: "a test's expect", body: "  expect(x).toBe(await load());" },
  { what: "a sign", body: "  f(-i, await load());" },
  { what: "an operator that only works a value out", body: "  f(i + 1, await load());" },
  { what: "a function written there, which runs nothing", body: "  f(() => g(), await load());" },
];

describe("await-alone, an await left where moving it would change what runs", () => {
  it.each(LEFT)("leaves one after $what, and says why", ({ body, why }) => {
    // Act
    const { notes } = sweptIn(body);

    // Assert
    expect(notes).toStrictEqual([
      expect.stringMatching(new RegExp(`^${FILE}:\\d+: left, ${RegExp.escape(why)}: await `, "u")),
    ]);
  });

  it.each(MOVED_AFTER)("moves one after $what", ({ body }) => {
    // Act
    const { flat, notes } = sweptIn(body);

    // Assert
    expect({ moved: flat.includes("const loaded = await load();"), notes }).toStrictEqual({
      moved: true,
      notes: [],
    });
  });
});

describe("await-alone, what it leaves and what it's told", () => {
  it("says one left once, though a move after it wrote its statement again", () => {
    // Act
    const { flat, notes } = sweptIn(
      "  const x = g(async () => [h(), await a()], await load());\n  return x;",
    );

    // Assert
    expect({ moved: flat.includes("const loaded = await load();"), notes }).toStrictEqual({
      moved: true,
      notes: [expect.stringContaining("left, h(…) runs before it: await a()")],
    });
  });

  it("moves one after a call it's told is pure, and only that one", () => {
    // Act
    const { flat, notes } = swept(
      "export const f = async () => {\n  f(g(), await load());\n  f(h(), await load());\n};\n",
      "g,",
    );

    // Assert
    expect({
      moved: flat.includes("const loaded = await load(); f(g(), loaded);"),
      notes,
    }).toStrictEqual({
      moved: true,
      notes: [expect.stringContaining("left, h(…) runs before it")],
    });
  });
});
