import { spawnSync, spawn } from "node:child_process";
import {
  mkdirSync,
  rmSync,
  readdirSync,
  statSync,
  writeFileSync,
  truncateSync,
  chmodSync,
  readFileSync,
} from "node:fs";
import { join } from "node:path";
const D = process.argv[2];
const env = (x) => ({ ...process.env, NODE_COMPILE_CACHE: "", ...x });
const min = (a) => Math.min(...a).toFixed(0);
const cpuOf = (file, e) => {
  const r = spawnSync("/usr/bin/time", ["-p", "node", file, "help"], {
    env: env(e),
    encoding: "utf8",
  });
  const g = (k) => Number(new RegExp(`${k} +([\\d.]+)`).exec(r.stderr)[1]) * 1000;
  return { r, cpu: g("user") + g("sys"), real: g("real") };
};
const C = join(D, "cache");
rmSync(C, { recursive: true, force: true });
for (const [n, e] of [
  ["no cache", {}],
  ["cache", { TRIAL_CACHE: join(D, "pc") }],
]) {
  const all = Array.from({ length: 8 }, () =>
    JSON.parse(spawnSync("node", ["parts.trial.mjs"], { env: env(e), encoding: "utf8" }).stdout),
  ).slice(1);
  console.log(
    "CPU ms by part,",
    n,
    Object.keys(all[0])
      .map((k) => `${k} ${min(all.map((a) => a[k]))}`)
      .join(", "),
  );
}
const files = () =>
  readdirSync(C, { recursive: true })
    .map((f) => join(C, f))
    .filter((f) => statSync(f).isFile());
const size = () =>
  `${files().length} files, ${(files().reduce((s, f) => s + statSync(f).size, 0) / 1e6).toFixed(1)} MB`;
const now = Array.from({ length: 8 }, () => cpuOf("bin/dalbo.ts", {}));
const first = cpuOf("bin/trial.ts", { TRIAL_CACHE: C });
const made = size();
const hit = Array.from({ length: 8 }, () => cpuOf("bin/trial.ts", { TRIAL_CACHE: C }));
console.log(
  "help, least CPU / real ms: now",
  min(now.map((x) => x.cpu)),
  min(now.map((x) => x.real)),
  "| first with cache",
  first.cpu,
  "| after",
  min(hit.map((x) => x.cpu)),
  min(hit.map((x) => x.real)),
  "|",
  made,
);
const want = now[0].r.stdout;
const say = (n, x) =>
  console.log(n, "exit", x.r.status, "same output", x.r.stdout === want, "cpu", x.cpu);
for (const [i, f] of files().entries())
  if (i % 3 === 0) truncateSync(f, 40);
  else if (i % 3 === 1) {
    const b = readFileSync(f);
    b.fill(7, b.length >> 1);
    writeFileSync(f, b);
  }
say("two thirds of the files damaged:", cpuOf("bin/trial.ts", { TRIAL_CACHE: C }));
say("again:", cpuOf("bin/trial.ts", { TRIAL_CACHE: C }));
const ro = join(D, "ro");
mkdirSync(ro, { recursive: true });
chmodSync(ro, 0o500);
const x = cpuOf("bin/trial.ts", { TRIAL_CACHE: ro, TRIAL_SAY: "1" });
say("folder not writable:", x);
console.log(x.r.stderr.split("\n")[0]);
chmodSync(ro, 0o700);
rmSync(C, { recursive: true, force: true });
const kids = await Promise.all(
  Array.from(
    { length: 12 },
    () =>
      new Promise((ok) => {
        let o = "";
        const k = spawn("node", ["bin/trial.ts", "help"], { env: env({ TRIAL_CACHE: C }) });
        k.stdout.on("data", (d) => (o += d));
        k.on("close", (c) => ok(c === 0 && o === want));
      }),
  ),
);
console.log("12 at once from empty: right", kids.filter(Boolean).length, "|", size());
say("after them:", cpuOf("bin/trial.ts", { TRIAL_CACHE: C }));
const src = "src/cli/words.ts";
const was = readFileSync(src, "utf8");
try {
  for (let i = 0; i < 3; i++) {
    writeFileSync(src, `${was}\nexport const planted${i} = ${i};\n`);
    cpuOf("bin/trial.ts", { TRIAL_CACHE: C });
  }
  console.log("one source file edited three times:", size());
} finally {
  writeFileSync(src, was);
}
