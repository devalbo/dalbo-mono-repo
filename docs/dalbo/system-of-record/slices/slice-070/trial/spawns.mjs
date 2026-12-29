import cp from "node:child_process";
import { syncBuiltinESMExports } from "node:module";
import { writeFileSync } from "node:fs";
import { performance } from "node:perf_hooks";
const real = cp.spawn, seen = [];
cp.spawn = (tool, args, o) => {
  const row = { args: args.join(" ").slice(0, 110), from: performance.now(), to: null };
  seen.push(row);
  const child = real(tool, args, o);
  row.spawned = performance.now();
  child.on("close", () => { row.to = performance.now(); });
  return child;
};
syncBuiltinESMExports();
process.on("exit", () => writeFileSync(process.env.SPAWNS_OUT, JSON.stringify({ end: performance.now(), seen })));
