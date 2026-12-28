import { enableCompileCache } from "node:module";
if (process.env.TRIAL_CACHE) enableCompileCache({ directory: process.env.TRIAL_CACHE });
const cpu = () => {
  const u = process.cpuUsage();
  return (u.user + u.system) / 1000;
};
const out = {};
const t = async (n, ...m) => {
  const s = cpu();
  for (const x of m) await import(x);
  out[n] = cpu() - s;
};
out.node = cpu();
await t("zod", "zod");
await t(
  "optique",
  "@optique/core",
  "@optique/core/parser",
  "@optique/core/facade",
  "@optique/core/message",
);
await t(
  "drizzle",
  "drizzle-orm",
  "drizzle-orm/node-sqlite",
  "drizzle-orm/node-sqlite/migrator",
  "drizzle-orm/sqlite-core",
);
await t(
  "evolu",
  "@evolu/common/polyfills",
  "@evolu/common",
  "@evolu/common/local-first",
  "@evolu/nodejs",
);
await t("dalbo's own", "./src/cli/commands.ts", "./src/adapters/node.ts");
console.log(JSON.stringify(out));
