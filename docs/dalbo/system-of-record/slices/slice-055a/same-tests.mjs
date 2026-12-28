// slice-055a: shows that laying tests out in their three parts changed no test. By cl-rp1, 2026-12-27.
// Run at the top of the slice's folder: `node <this file> <commit it was before> [<folder of tests>]`. By oxc-parser, never by pattern.
// Held the same: each test, in order, by what it's parsed to; all else in the file, its `describe`s opened out; and each comment that isn't
// an Arrange, Act or Assert, with each of those that was there before. Named: each heading that's new or gone, and the tests under a new one.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const [before, folder = "packages/limits/tests"] = process.argv.slice(2);
const { parseSync } = await import(
  createRequire(`${process.cwd()}/packages/lint/package.json`).resolve("oxc-parser")
);
const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 1e8 });
const SECTION = /^\s*(?:Arrange|Act|Assert)(?:, (?:Act|Assert))*\s*$/u;

/** What a node is, wherever it's written. */
const shape = (node) =>
  JSON.stringify(node, (key, value) =>
    ["start", "end", "range", "loc"].includes(key)
      ? undefined
      : typeof value === "bigint"
        ? String(value)
        : value,
  );
const rootOf = (node) =>
  node?.name ??
  (node?.object || node?.callee || node?.tag ? rootOf(node.object ?? node.callee ?? node.tag) : "");
const bodyOf = (statement, name) => {
  const call = statement.type === "ExpressionStatement" ? statement.expression : undefined;
  return call?.type === "CallExpression" && rootOf(call.callee) === name ? call : undefined;
};
const read = (file, text) => {
  const { program, comments, errors } = parseSync(file, text);
  if (errors.length > 0) throw new Error(`${file} doesn't parse`);
  const tests = [],
    rest = [],
    headings = [];
  const open = (statements, heading) => {
    for (const statement of statements) {
      const describe = bodyOf(statement, "describe"),
        test = bodyOf(statement, "it");
      if (describe) {
        // The heading is named; what else a `describe` is given, its options, is held.
        headings.push(shape(describe.arguments[0]));
        rest.push(shape({ callee: describe.callee, options: describe.arguments.slice(1, -1) }));
        open(describe.arguments.at(-1).body.body, JSON.parse(shape(describe.arguments[0])).value);
      } else if (test)
        tests.push({
          title: text.slice(test.arguments[0].start, test.arguments[0].end),
          heading,
          is: shape(statement),
        });
      else rest.push(shape(statement));
    }
  };
  open(program.body, "none");
  const said = comments.map(({ type, value }) => `${type} ${value}`);
  return {
    tests,
    rest: rest.filter((one, at) => !(one.includes('"callee"') && one === rest[at - 1])),
    headings,
    other: said.filter((one) => !SECTION.test(one.replace(/^\w+ /u, ""))),
    sections: said.length,
  };
};

const files = git("diff", "--name-only", before, "--", folder)
  .trim()
  .split("\n")
  .filter((file) => file.endsWith(".ts"));
let wrong = 0,
  many = 0;
const no = (file, what) => {
  wrong += 1;
  console.log(`✗ ${file}: ${what}`);
};
for (const file of files) {
  const was = read(file, git("show", `${before}:${file}`)),
    is = read(file, readFileSync(file, "utf8"));
  many += is.tests.length;
  if (was.tests.length !== is.tests.length)
    no(file, `${was.tests.length} tests before, ${is.tests.length} now`);
  for (const [at, test] of was.tests.entries())
    if (is.tests[at]?.is !== test.is) no(file, `not the same: ${test.title}`);
  // A split `describe` adds one with the same options, so those are compared as a set.
  const [wasRest, isRest] = [was, is].map(({ rest }) => [...new Set(rest)]);
  if (shape(wasRest.toSorted()) !== shape(isRest.toSorted()))
    no(file, "something outside its tests isn't the same");
  else if (shape(wasRest) !== shape(isRest))
    console.log(
      `  ${file}: the same outside its tests, but moved in the file or out of a describe`,
    );
  if (shape(was.other) !== shape(is.other))
    no(file, "a comment that isn't a section's isn't the same");
  if (is.sections < was.sections) no(file, "a section's comment is gone");
  const moved = is.tests.filter((test, at) => was.tests[at]?.heading !== test.heading);
  if (moved.length > 0)
    console.log(
      `  ${file}: under another heading:\n${moved.map(({ title, heading }) => `    ${heading}: ${title}`).join("\n")}`,
    );
}
console.log(
  `${wrong === 0 ? "✓" : "✗"} ${files.length} files, ${many} tests, ${wrong} not the same`,
);
process.exitCode = wrong === 0 ? 0 : 1;
