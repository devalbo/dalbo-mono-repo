/**
 * slice-036: the JSON store's lists timed, ten runs each of `slices` and `poll --self --check`, one dalbo then the other.
 * On a scratch store alone, a copy of the logs, never the shared one:
 *
 *   node time-lists.mjs <the checkout before> <the checkout after> <the scratch store folder>
 */
import { spawnSync } from "node:child_process";
const [, , before, after, dir] = process.argv;
const env = {
  ...process.env,
  TEST_DALBO_STORE_DIR: dir,
  DALBO_TIMINGS: "1",
  DALBO_AUTHOR: "cl-vk7",
  DALBO_CLANKER: "cl-vk7",
};
const median = (a) => a.toSorted((x, y) => x - y)[Math.floor(a.length / 2)];
for (const args of [["slices"], ["poll", "--self", "--check"]]) {
  const got = { before: { lists: [], whole: [] }, after: { lists: [], whole: [] } };
  let same = true;
  for (let n = 0; n < 10; n += 1) {
    const out = {};
    for (const [name, at] of [
      ["before", before],
      ["after", after],
    ]) {
      const run = spawnSync("node", [`${at}/packages/dalbo/bin/dalbo.ts`, ...args], {
        env,
        encoding: "utf8",
        cwd: `${at}/packages/dalbo`,
        maxBuffer: 1e9,
      });
      if (run.status !== 0) {
        console.log(name, run.status, run.stdout.slice(0, 300), run.stderr.slice(0, 600));
        process.exit(1);
      }
      const lines = run.stderr.split("\n").filter((l) => /jsonl-fs list/.test(l));
      got[name].lists.push(lines.reduce((sum, l) => sum + Number(l.trim().split(/\s+/).at(-1)), 0));
      got[name].whole.push(Number(/in ms, ([\d.]+) in all/.exec(run.stderr)?.[1]));
      got[name].kinds = lines.length;
      out[name] = run.stdout;
    }
    same &&= out.before === out.after;
  }
  for (const name of ["before", "after"])
    console.log(
      args.join(" "),
      name,
      "kinds",
      got[name].kinds,
      "lists median",
      median(got[name].lists).toFixed(1),
      "range",
      Math.min(...got[name].lists).toFixed(0),
      Math.max(...got[name].lists).toFixed(0),
      "whole",
      median(got[name].whole).toFixed(0),
    );
  console.log(
    "  after is",
    (median(got.after.lists) / median(got.before.lists)).toFixed(2),
    "of before; the same words:",
    same,
  );
}
