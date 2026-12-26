import { readFileSync } from "node:fs";
import { CHECK_LIST } from "./checkList.contract.ts";
/** slice-047a's trial, by cl-albo1, 2026-12-26: the list's names for each command, beside a checkout's as they are. */
const root = process.argv[2]!;
const scripts = JSON.parse(readFileSync(`${root}/package.json`, "utf8")).scripts;
const named = (s: string) =>
  s
    .split(/\s+/)
    .filter((w) => w.startsWith(":"))
    .map((w) => w.slice(1));
const { QUICK_TASKS } = await import(`${root}/packages/vitest-preset/src/quick/tasks.ts`);
const { DAILY_TASKS } = await import(`${root}/packages/vitest-preset/src/daily/kinds.ts`);
const check = named(scripts.check);
const tests = new Set<string>([...(Object.values(DAILY_TASKS) as string[]), "scenarios"]);
const now: Record<string, string[]> = {
  check,
  "check:all": named(scripts["check:all"]),
  quick: [...check.filter((n) => !tests.has(n)), ...QUICK_TASKS],
  daily: Object.values(DAILY_TASKS) as string[],
  stress: ["stress"],
};
for (const [command, names] of Object.entries(now)) {
  const list: string[] = CHECK_LIST.filter((r) =>
    (r.runs as readonly unknown[]).some(
      (run) => run === command || (command === "daily" && typeof run === "object"),
    ),
  ).map((r) => r.name);
  console.log(
    command,
    "now",
    names.length,
    "list",
    list.length,
    "| only now:",
    names.filter((n) => !list.includes(n)).join(" ") || "-",
    "| only list:",
    list.filter((n) => !names.includes(n)).join(" ") || "-",
  );
}
