/** From bfg-mono-repo's tooling/scripts/src/lint/sitePathsPlugin.ts at 7ce6e0de0. */
import { definePlugin, defineRule } from "@oxlint/plugins";
import type { ESTree } from "@oxlint/plugins";

/**
 * A site's URLs built through its address (roadmap slice-263a; the user, 2026-12-07: "Both", a lint
 * rule beside a subpath build's scan): a site served under a base, as GitHub Pages serves the
 * example under `/bfg-mono-repo/`, has nothing at the root, so a root path written by hand, `/` and
 * a path, leads nowhere there. Where a page writes a URL (a link's `href` or `src`, `fetch`, `new
 * URL`, an assignment to `location` or to any `href`, a navigating call: `location.assign` and
 * `replace`, `open`, `history.pushState` and `replaceState`), it writes it through the site's
 * accessor (`sitePath`, from site-setup's `sitePathUnder`), never as a root path. It's on for
 * sites' own code, by their lint; the build's scan catches what a rule can't see, a URL made at
 * runtime or in a package.
 */

const MESSAGE =
  "A site's URL is built through its accessors (the site's sitePath, from site-setup's sitePathUnder), never written as a root path: a build served under a base, as GitHub Pages serves the site, has nothing at the root (roadmap slice-263a).";

/** A URL as the source writes it, from a string or a template's first part. */
type UrlText = string;

/** A global's name, or a member's: `fetch`, `URL`, `href`. */
type GlobalName = string;

/** Where in a call's arguments its URL is. */
type ArgumentPlace = number;

/** The globals a page's own globals are reached through: `window.location`, `document.location`. */
const WINDOWS = new Set<GlobalName>(["window", "document", "globalThis", "self"]);

/** A call that navigates: the global it's made on, its method, and where its URL is. */
interface NavigatingCall {
  readonly on: GlobalName;
  readonly method: GlobalName;
  readonly at: ArgumentPlace;
}

/** The calls that navigate by a global's method. */
const NAVIGATING_CALLS: readonly NavigatingCall[] = [
  { on: "location", method: "assign", at: 0 },
  { on: "location", method: "replace", at: 0 },
  { on: "history", method: "pushState", at: 2 },
  { on: "history", method: "replaceState", at: 2 },
];

/** The globals called with a URL first: `fetch`, `open`. */
const URL_FIRST = new Set<GlobalName>(["fetch", "open"]);

/** The attributes a link or a resource is named by. */
const URL_ATTRIBUTES = new Set<string>(["href", "src", "action"]);

/** Whether `text` is a root path: `/`, then anything but a second `/` (a protocol-relative URL). */
const isRootPath = (text: UrlText): boolean => text.startsWith("/") && !text.startsWith("//");

/** Whether `node` is a string or a template that starts with a root path. */
const startsAtRoot = (node: ESTree.Node | null | undefined): boolean => {
  if (node?.type === "Literal") {
    return typeof node.value === "string" && isRootPath(node.value);
  }
  if (node?.type === "TemplateLiteral") {
    // Its first part, as written: a template always has one, empty where it opens on `${`.
    return node.quasis.slice(0, 1).some((first) => isRootPath(first.value.raw));
  }
  return false;
};

/** The value a JSX attribute gives: its string, or the expression in its braces. */
const attributeValue = (value: ESTree.JSXAttribute["value"]): ESTree.Node | null =>
  value?.type === "JSXExpressionContainer" ? value.expression : value;

/** The name `member` reads: `a.name`'s or `a["name"]`'s; none where it's computed otherwise. */
const memberName = (member: ESTree.MemberExpression): GlobalName | null => {
  const { computed, property } = member;
  if (!computed && property.type === "Identifier") {
    return property.name;
  }
  return property.type === "Literal" && typeof property.value === "string" ? property.value : null;
};

/** The global `node` names, if it names one: `location`, or `window.location` and the like. */
const globalNamed = (node: ESTree.Node): GlobalName | null => {
  if (node.type === "Identifier") {
    return node.name;
  }
  return node.type === "MemberExpression" &&
    node.object.type === "Identifier" &&
    WINDOWS.has(node.object.name)
    ? memberName(node)
    : null;
};

/**
 * Whether assigning to `target` navigates, or names a link: `location` (or `window.location`,
 * `document.location`), or any `href`, a location's or an element's.
 */
const isNavigated = (target: ESTree.Node): boolean =>
  globalNamed(target) === "location" ||
  (target.type === "MemberExpression" && memberName(target) === "href");

/** The URL `call` is given, if it's one that takes one: `fetch`'s, `open`'s, a navigation's. */
const urlGiven = (call: ESTree.CallExpression): ESTree.Node | undefined => {
  const { callee } = call;
  if (URL_FIRST.has(globalNamed(callee) ?? "")) {
    return call.arguments[0];
  }
  if (callee.type !== "MemberExpression") {
    return undefined;
  }
  const on = globalNamed(callee.object);
  const method = memberName(callee);
  const navigating = NAVIGATING_CALLS.find((each) => each.on === on && each.method === method);
  return navigating === undefined ? undefined : call.arguments[navigating.at];
};

/** A root path written where a site writes a URL: a link's, a fetch's, a URL's, a navigation's. */
const noRootPath = defineRule({
  create: (context) => {
    const check = (node: ESTree.Node | null | undefined): void => {
      if (node !== null && node !== undefined && startsAtRoot(node)) {
        context.report({ node, message: MESSAGE });
      }
    };
    return {
      JSXAttribute: (node) => {
        if (node.name.type === "JSXIdentifier" && URL_ATTRIBUTES.has(node.name.name)) {
          check(attributeValue(node.value));
        }
      },
      CallExpression: (node) => {
        check(urlGiven(node));
      },
      NewExpression: (node) => {
        if (globalNamed(node.callee) === "URL") {
          check(node.arguments[0]);
        }
      },
      AssignmentExpression: (node) => {
        if (isNavigated(node.left)) {
          check(node.right);
        }
      },
    };
  },
});

export { noRootPath };
export default definePlugin({
  meta: { name: "site-paths" },
  rules: { "no-root-path": noRootPath },
});
