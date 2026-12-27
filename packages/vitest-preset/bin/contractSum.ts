import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { z } from "zod";
import { exportPathSchema } from "../src/quick/quick.contract.ts";
import { valuesWritten } from "../src/quick/valuesWritten.ts";

/**
 * `contract` for the package in the working folder: moon runs it in each (slice-031g). Writes `.check/contract.sum`, one
 * hash of what the package promises: its types, as TypeScript writes them out, and what its entry exports by value.
 */

/** What can't be written, and is known: drizzle's tables, which the migrations stand for, and a registry of brands. */
const LEFT = new Set(
  ["DALBO_SQLITE.tables", "defaultBrandRegistry"].map((path) => exportPathSchema.parse(path)),
);

const here = process.cwd();
const out = join(here, ".check", "contract");
// Emptied first, or a file since deleted would still count.
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const config = join(here, ".check", "contract.tsconfig.json");
writeFileSync(
  config,
  JSON.stringify({
    extends: "../tsconfig.json",
    compilerOptions: {
      noEmit: false,
      declaration: true,
      emitDeclarationOnly: true,
      removeComments: true,
      rootDir: "..",
      outDir: "contract",
    },
    include: ["../src"],
  }),
);
const types = spawnSync("tsc", ["-p", config], { encoding: "utf8" });
if (types.status !== 0) throw new Error(`tsc: ${types.stdout}${types.stderr}`);

const entry = join(here, "src", "index.ts");
const exported = existsSync(entry)
  ? z.record(z.string(), z.unknown()).parse({ ...(await import(pathToFileURL(entry).href)) })
  : {};
const values = valuesWritten(exported, LEFT);
if (values.refused.length > 0) {
  process.stdout.write(
    `contract: can't write ${values.refused.join(", ")}: name it in contractSum.ts, or export it otherwise\n`,
  );
  process.exitCode = 1;
}
const sum = createHash("sha256").update(values.text);
for (const file of globSync("**/*.d.ts", { cwd: out }).toSorted())
  sum.update(`\n${file}\n`).update(readFileSync(join(out, file)));
writeFileSync(join(here, ".check", "contract.sum"), `${sum.digest("hex")}\n`);
