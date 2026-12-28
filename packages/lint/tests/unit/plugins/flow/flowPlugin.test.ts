/** From bfg-mono-repo's tooling/scripts/tests/lint/plugins/flowPlugin.test.ts at 7ce6e0de0. */
import type { SourceText } from "#src/plugins/syntax.ts";
import { type Allowed, named, problemWith, type Refused } from "#tests/helpers/problemWith.ts";
import { describe, expect, it } from "vitest";
import {
  awaitStandsAlone,
  callsNestThreeDeep,
  noAwaitInCondition,
} from "#src/plugins/flowPlugin.ts";

/**
 * no-await-in-condition (src/plugins/flowPlugin.ts): an `await` anywhere in a `?:`, either side of
 * `&&`, `||` or `??`, or an `if`, `while`, `do`, `for` or `switch` condition is refused, up to its
 * function; awaited first and then branched on, it passes.
 */

const HEAD = "declare const check: () => Promise<boolean>;\ndeclare const ready: boolean;\n";

const refused = (name: SourceText, body: SourceText) => ({
  name,
  code: `${HEAD}export const f = async (): Promise<unknown> => {\n${body}\n};`,
  errors: [{ message: /await first/u }],
});

const NO_AWAIT_IN_CONDITION_ALLOWED: readonly Allowed[] = [
  {
    name: "awaited first, then branched on",
    code: `${HEAD}export const f = async (): Promise<number> => {\n  const ok = await check();\n  if (ok) { return 1; }\n  return ok ? 2 : 3;\n};`,
  },
  {
    name: "an await in an if's body, not its condition",
    code: `${HEAD}export const f = async (): Promise<void> => {\n  if (ready) { await check(); }\n  while (ready) { await check(); }\n};`,
  },
  {
    name: "for await, and an await in a for's body",
    code: `${HEAD}declare const xs: AsyncIterable<number>;\nexport const f = async (): Promise<void> => {\n  for await (const x of xs) { await check(); }\n  for (let i = 0; i < 1; i += 1) { await check(); }\n};`,
  },
  {
    name: "a choice holding a function whose own body awaits",
    code: `${HEAD}export const f = (): unknown => (ready ? async () => await check() : null);`,
  },
  {
    name: "a switch on an awaited value held first",
    code: `${HEAD}export const f = async (): Promise<number> => {\n  const ok = await check();\n  switch (ok) { case true: return 1; default: return 0; }\n};`,
  },
  {
    name: "a choice between work made in a small function, its promise awaited once",
    code: `${HEAD}const work = (): Promise<boolean> | boolean => (ready ? check() : false);\nexport const f = async (): Promise<boolean> => {\n  const ok = await work();\n  return ok;\n};`,
  },
  {
    name: "a top-level await outside any choice",
    code: `${HEAD}export const ok = await check();`,
  },
];

const NO_AWAIT_IN_CONDITION_REFUSED: readonly Refused[] = [
  refused("an await in an if's condition", "  if (await check()) { return 1; }\n  return 0;"),
  refused(
    "an await nested in a call in an if's condition",
    "  if (Boolean(await check())) { return 1; }\n  return 0;",
  ),
  refused("an await in a while's condition", "  while (await check()) { break; }\n  return 0;"),
  refused("an await in a do's condition", "  do { break; } while (await check());\n  return 0;"),
  refused("an await in a for's condition", "  for (; await check(); ) { break; }\n  return 0;"),
  refused("an await in a switch's value", "  switch (await check()) { default: return 0; }"),
  refused("an await in a ?:'s branch", "  return ready ? await check() : false;"),
  refused("an await in a ?:'s condition", "  return (await check()) ? 1 : 2;"),
  refused("an await on the right of &&", "  return ready && (await check());"),
  refused("an await on the left of ||", "  return (await check()) || ready;"),
  refused("an await on the right of ??", "  return undefined ?? (await check());"),
  refused("a ?: inside an await", "  return await (ready ? check() : false);"),
  refused("a && inside an await", "  return await (ready && check());"),
  refused("a || inside an await", "  return await (ready || check());"),
  refused("a ?? inside an await", "  return await (undefined ?? check());"),
];

describe("no-await-in-condition", () => {
  it.each(named(NO_AWAIT_IN_CONDITION_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(noAwaitInCondition, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(NO_AWAIT_IN_CONDITION_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(noAwaitInCondition, each);

    // Assert
    expect(problem).toBeNull();
  });
});

/**
 * calls-nest-three-deep (src/plugins/flowPlugin.ts; code-style-rule-55): a call four deep in calls'
 * arguments is refused where it starts, once; three deep passes; a callback's body starts again;
 * Zod's builder, `expect`, a call of literals alone and a conversion add no level.
 */

const CALLS = "declare const f: (...xs: readonly unknown[]) => number;\ndeclare const x: number;\n";

/** `code` refused once, as four deep, at the call its fourth level starts. */
const tooDeep = (name: SourceText, body: SourceText) => ({
  name,
  code: `${CALLS}${body}`,
  errors: [{ message: /four deep/u }],
});

const CALLS_NEST_THREE_DEEP_ALLOWED: readonly Allowed[] = [
  { name: "three deep", code: `${CALLS}export const y = f(f(f(x)));` },
  {
    name: "three deep twice side by side",
    code: `${CALLS}export const y = f(f(f(x)), f(f(x)));`,
  },
  {
    name: "a call's callee chain, not its arguments",
    code: `${CALLS}declare const o: { g: (n: number) => { h: (n: number) => number } };\nexport const y = f(f(o.g(x).h(x)));`,
  },
  {
    name: "a callback's body, starting again",
    code: `${CALLS}export const y = f(f(f(() => f(f(f(x))))));`,
  },
  {
    name: "a JSX element's attribute, starting again",
    code: `${CALLS}declare const X: (props: { readonly a: number }) => null;\nexport const y = f(f(f(<X a={f(f(f(x)))} />)));`,
    jsx: true,
  },
  {
    name: "Zod's builder reached through an optional chain",
    code: `${CALLS}declare const z: { readonly string?: () => number } | undefined;\nexport const y = f(f(f((z?.string)?.())));`,
  },
  {
    name: "a call of literals alone at the fourth level",
    code: `${CALLS}export const y = f(f(f(f(1, "a", -2))));`,
  },
  {
    name: "a conversion at the fourth level",
    code: `${CALLS}export const y = f(f(f(String(x))));`,
  },
  {
    name: "Zod's builder, nested by design",
    code: `import { z } from "zod";\nexport const s = z.array(z.object({ a: z.array(z.string().min(1)) }));`,
  },
  {
    name: "a test's expect and its matcher",
    code: `${CALLS}declare const expect: (v: unknown) => { toBe: (v: unknown) => void };\nexpect(f(f(f(x)))).toBe(f(f(f(x))));`,
  },
  {
    name: "the fourth level allowed where deepest is five",
    code: `${CALLS}export const y = f(f(f(f(x))));`,
    options: [{ deepest: 5 }],
  },
];

const CALLS_NEST_THREE_DEEP_REFUSED: readonly Refused[] = [
  tooDeep("four deep", "export const y = f(f(f(f(x))));"),
  tooDeep("five deep, refused once, where the fourth starts", "export const y = f(f(f(f(f(x)))));"),
  tooDeep(
    "four deep through an object, a list and an operator",
    "export const y = f({ a: [f(1 + f(f(x)))] });",
  ),
  tooDeep("four deep with a new", "export const y = f(f(new Date(f(x))));"),
  tooDeep(
    "four deep, its fourth a template with a value in it",
    `export const y = f(f(f(f(\`\${String(x)}\`))));`,
  ),
  tooDeep("four deep, its fourth a negated flag", "export const y = f(f(f(f(!x))));"),
  tooDeep("four deep, its fourth a positive number", "export const y = f(f(f(f(+1))));"),
  tooDeep(
    "four deep, its fourth called on a value with no name",
    "export const y = f(f(f([x].map((n) => n).at(0))));",
  ),
  tooDeep(
    "four deep through an optional call",
    "declare const g: ((n: number) => number) | undefined;\nexport const y = f(f(g?.(f(x))));",
  ),
  {
    name: "three deep, where deepest is three, as the smell's count finds it",
    code: `${CALLS}export const y = f(f(f(x)));`,
    options: [{ deepest: 3 }],
    errors: [{ message: /four deep/u }],
  },
];

describe("calls-nest-three-deep", () => {
  it.each(named(CALLS_NEST_THREE_DEEP_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(callsNestThreeDeep, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(CALLS_NEST_THREE_DEEP_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(callsNestThreeDeep, each);

    // Assert
    expect(problem).toBeNull();
  });
});

/**
 * await-stands-alone (src/plugins/flowPlugin.ts; code-style-rule-50): an `await` is a `const`'s whole
 * value, a statement of its own, or what a function returns, parentheses and `as` looked through;
 * anywhere else it's refused.
 */

const ALONE_HEAD =
  "declare const load: () => Promise<number>;\ndeclare const use: (...values: readonly unknown[]) => number;\n";

const mixed = (name: SourceText, body: SourceText) => ({
  name,
  code: `${ALONE_HEAD}export const f = async (): Promise<unknown> => {\n${body}\n};`,
  errors: [{ message: /An await inside an expression/u }],
});

const alone = (name: SourceText, body: SourceText) => ({
  name,
  code: `${ALONE_HEAD}export const f = async (): Promise<unknown> => {\n${body}\n};`,
});

const AWAIT_STANDS_ALONE_ALLOWED: readonly Allowed[] = [
  {
    name: "a using's whole value, and an await using's",
    code: "declare const open: () => Promise<AsyncDisposable & Disposable>;\nexport const f = async (): Promise<void> => {\n  using one = await open();\n  await using two = await open();\n};",
  },
  alone("a const's whole value", "  const value = await load();\n  return use(value);"),
  alone("a statement of its own", "  await load();\n  return 0;"),
  alone("a return", "  return await load();"),
  alone(
    "a const's whole value, as a type",
    "  const value = (await load()) as unknown;\n  return value;",
  ),
  alone("a return, as a type", "  return (await load()) as unknown;"),
  {
    name: "an arrow's body, what it returns",
    code: `${ALONE_HEAD}export const f = async (): Promise<number> => await load();`,
  },
  {
    name: "a top-level const's whole value",
    code: `${ALONE_HEAD}export const value = await load();`,
  },
];

const AWAIT_STANDS_ALONE_REFUSED: readonly Refused[] = [
  mixed("in an object", "  return { value: await load() };"),
  mixed("in a list", "  return [await load(), 1];"),
  mixed("in a call's arguments", "  return use(await load());"),
  mixed("on an operator's side", "  return (await load()) + 1;"),
  mixed("in a template", `  return \`\${String(await load())}\`;`),
  mixed(
    "a let's value, which isn't a const",
    "  let value = await load();\n  value += 1;\n  return value;",
  ),
  mixed(
    "assigned to a name already there",
    "  let value = 0;\n  value = await load();\n  return value;",
  ),
  mixed("a member of what it awaits", "  return (await load()).toFixed();"),
  mixed("in a call's arguments, as a type", "  return use((await load()) as number);"),
  {
    name: "a const destructuring an awaited value's part",
    code: `${ALONE_HEAD}export const f = async (): Promise<number> => {\n  const { a } = { a: await load() };\n  return a;\n};`,
    errors: [{ message: /An await inside an expression/u }],
  },
];

describe("await-stands-alone", () => {
  it.each(named(AWAIT_STANDS_ALONE_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(awaitStandsAlone, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(AWAIT_STANDS_ALONE_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(awaitStandsAlone, each);

    // Assert
    expect(problem).toBeNull();
  });
});
