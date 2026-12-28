// `pnpm dalbo:dev` (slice-045d, Design 10): the source of the folder it's typed in, on a store of its own, made the first time. It never reaches the shared one.
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { filePathSchema, JSONL_FS, STORE_FILES } from "dalbo-facts";
import { DEV_STORE } from "#src/workspace/shipped/builtHere.contract.ts";
import { devEnv, devLine } from "#src/workspace/shipped/devStore.ts";

const ROOT = resolve(import.meta.dirname, "..", "..", "..");
const STORE = filePathSchema.parse(join(ROOT, DEV_STORE));
const DALBO = join(import.meta.dirname, "dalbo.ts");
const env = devEnv(process.env, STORE);
process.stderr.write(`${devLine(STORE)}\n`);

/** Set up once its config is written, which `init` does last: one that stopped halfway is made again. */
const setUp =
  existsSync(STORE) &&
  readdirSync(STORE).some((repo) => existsSync(join(STORE, repo, STORE_FILES.config)));
if (!setUp) {
  const init = ["init", "--store", JSONL_FS, "--root", join(STORE, "json"), "--author", "dev"];
  const made = spawnSync(process.execPath, [DALBO, ...init], { encoding: "utf8", env });
  if (made.status !== 0) {
    process.stderr.write(`${made.stdout}${made.stderr}`);
    process.exit(made.status ?? 1);
  }
}
const ran = spawnSync(process.execPath, [DALBO, ...process.argv.slice(2)], {
  env,
  stdio: "inherit",
});
process.exitCode = ran.status ?? 1;
