/** From bfg-mono-repo's tooling/scripts/tests/lint/plugins/sitePathsPlugin.test.ts at 7ce6e0de0. */
import { type Allowed, named, problemWith, type Refused } from "#tests/helpers/problemWith.ts";
import { describe, expect, it } from "vitest";
import { noRootPath } from "#src/plugins/sitePathsPlugin.ts";

/**
 * The "site-paths" lint rule (src/plugins/sitePathsPlugin.ts; roadmap slice-263a), through oxlint's
 * own `RuleTester`: a root path written where a site writes a URL refused; one built by the site's
 * accessors, a relative one, a protocol-relative one and a whole one taken. Each case is a Vitest
 * test.
 */

const PAGE = "/repo/sites/example/src/room/Page.tsx";

const ALLOWED: readonly Allowed[] = [
  {
    name: "a link built by the site's accessors",
    code: 'export const a = <a href={sitePath("/coin-race/")}>Coin race</a>;',
    filename: PAGE,
  },
  {
    name: "a relative link, a protocol-relative one and a whole one",
    code: 'export const a = [<a href="rules/" />, <img src="//cdn.example/x.png" />, <a href="https://example.org/" />];',
    filename: PAGE,
  },
  {
    name: "a fetch and a URL under the site's base",
    code: `export const x = [fetch(sitePath(\`/\${INDEX}\`)), new URL(sitePath("/"), origin)];`,
    filename: PAGE,
  },
  {
    name: "a root path where no URL is written: a key, a label, a schema's message",
    code: 'export const x = { key: "/rooms", label: "/ is home" };',
    filename: PAGE,
  },
  {
    name: "an assignment to something else: a field, a destructuring",
    code: 'page.title = "/coin-race/";\n({ path } = { path: "/" });',
    filename: PAGE,
  },
  {
    name: "a deeper member, a computed one: room.location.label, location[key]",
    code: 'room.location.label = "/coin-race/";\nlocation[key] = "/";',
    filename: PAGE,
  },
  {
    name: "a method named as a navigation's on something else: a string's replace, a room's open",
    code: 'export const x = [path.replace("/", "-"), rooms.get(id).open("/x"), (() => "/")()];',
    filename: PAGE,
  },
  {
    name: "a navigation under the site's base",
    code: 'history.pushState(null, "", sitePath("/rooms/"));\nlocation.assign(sitePath("/"));',
    filename: PAGE,
  },
  {
    name: "a template opening on an expression",
    code: `export const x = fetch(\`\${origin}/served-games.json\`);`,
    filename: PAGE,
  },
  {
    name: "another attribute, another function's call, and another class made",
    code: 'export const a = [<div title="/coin-race/" />, render("/coin-race/"), new Set(["/"])];',
    filename: PAGE,
  },
];

const REFUSED: readonly Refused[] = [
  {
    name: "a link's root path",
    code: 'export const a = <a href="/coin-race/">Coin race</a>;',
    filename: PAGE,
    errors: [{ message: /through its accessors/u }],
  },
  {
    name: "a link's root path in braces, and an image's",
    code: `export const a = [<a href={"/"} />, <img src={\`/icons/\${name}.png\`} />];`,
    filename: PAGE,
    errors: [{ message: /through its accessors/u }, { message: /through its accessors/u }],
  },
  {
    name: "a fetch of a root path",
    code: `export const x = fetch(\`/\${INDEX}\`);`,
    filename: PAGE,
    errors: [{ message: /through its accessors/u }],
  },
  {
    name: "a URL made from a root path",
    code: 'export const x = new URL("/served-games.json", location.href);',
    filename: PAGE,
    errors: [{ message: /through its accessors/u }],
  },
  {
    name: "a navigation by call: assign, replace, open, pushState and replaceState",
    code: [
      'location.assign("/x");',
      'location.replace("/x");',
      'window.open("/x");',
      'open("/x");',
      'history.pushState(null, "", "/x");',
      'window.history.replaceState(null, "", "/x");',
    ].join("\n"),
    filename: PAGE,
    errors: Array.from({ length: 6 }, () => ({ message: /through its accessors/u })),
  },
  {
    name: "an element's href, and document's location",
    code: 'anchor.href = "/x";\ndocument.location = "/";',
    filename: PAGE,
    errors: [{ message: /through its accessors/u }, { message: /through its accessors/u }],
  },
  {
    name: "a root path given to location, to its href, and to its href by name",
    code: 'location.href = "/rooms/";\nwindow.location = "/";\nlocation["href"] = "/";',
    filename: PAGE,
    errors: [
      { message: /through its accessors/u },
      { message: /through its accessors/u },
      { message: /through its accessors/u },
    ],
  },
];

describe("no-root-path", () => {
  it.each(named(ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(noRootPath, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(noRootPath, each);

    // Assert
    expect(problem).toBeNull();
  });
});
