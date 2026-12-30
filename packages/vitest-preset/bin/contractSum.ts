import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { freeText, shownWords } from "dalbo-brands";
import { z } from "zod";
import {
  contractTold,
  type EntryLoaded,
  hashedOf,
  type TypesWritten,
  type UsedSum,
  whyOf,
} from "#src/quick/contract/contractTold.ts";
import { valuesWritten } from "#src/quick/contract/valuesWritten.ts";
import { exportPathSchema } from "#src/quick/quick.contract.ts";

/**
 * `contract` for the package in the working folder: moon runs it in each (slice-031g). Writes `.check/contract.sum`, one
 * hash of what the package promises: its types, as TypeScript writes them out, and what its entry exports by value. Where that can't be
 * told it doesn't fail (slice-047g): it hashes the source and what's used, and says why in `.check/contract.why`, empty otherwise.
 */

/** What can't be written, and is known: drizzle's tables, which the migrations stand for, and a registry of brands. */
const LEFT = new Set(
  ["DALBO_SQLITE.tables", "defaultBrandRegistry"].map((path) => exportPathSchema.parse(path)),
);

const here = process.cwd();
const out = join(here, ".check", "contract");
/** Every file that matches, by its path and its text, in order. */
const textsIn = (folder: typeof here, glob: "**/*.d.ts" | "**/*") =>
  shownWords(
    globSync(glob, { cwd: folder, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => join(entry.parentPath, entry.name))
      .toSorted()
      .map((file) => `\n${file.slice(folder.length + 1)}\n${readFileSync(file, "utf8")}`)
      .join(""),
  );

const typesWritten = (): TypesWritten => {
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
  const { status, stdout, stderr, error } = spawnSync("tsc", ["-p", config], { encoding: "utf8" });
  // tsc that didn't run is this step's own fault, and not the package's.
  if (error !== undefined) throw error;
  return status === 0
    ? { is: "written", text: textsIn(out, "**/*.d.ts") }
    : { is: "refused", said: shownWords(`${stdout}${stderr}`) };
};

/** An entry exports values of any kind. */
const exportsSchema = z.looseObject({});
const entryLoaded = async (): Promise<EntryLoaded> => {
  const entry = join(here, "src", "index.ts");
  if (!existsSync(entry)) return { is: "loaded", values: valuesWritten({}, LEFT) };
  try {
    const exported = await import(pathToFileURL(entry).href).then(
      (loaded: z.input<typeof exportsSchema>) => exportsSchema.parse({ ...loaded }),
    );
    return { is: "loaded", values: valuesWritten(exported, LEFT) };
  } catch (error) {
    return { is: "threw", said: shownWords(String(error)) };
  }
};

const usesSchema = z
  .record(freeText("a package's name, ours or anyone's"), freeText("the version it asks for"))
  .default({});
const manifestSchema = z.object({ dependencies: usesSchema, devDependencies: usesSchema });
/** The sums of the packages of ours this one uses, there already, since moon runs theirs first. */
const usedSums = (): readonly UsedSum[] => {
  const manifest = readFileSync(join(here, "package.json"), "utf8");
  const { dependencies, devDependencies } = manifestSchema.parse(JSON.parse(manifest));
  return Object.entries({ ...dependencies, ...devDependencies })
    .filter(([, version]) => version.startsWith("workspace:"))
    .map(([name]) => name)
    .toSorted()
    .map((name) => {
      const sum = join(here, "node_modules", name, ".check", "contract.sum");
      return {
        name: shownWords(name),
        sum: existsSync(sum) ? shownWords(readFileSync(sum, "utf8").trim()) : null,
      };
    });
};

const types = typesWritten();
const loadedEntry = await entryLoaded();
const told = contractTold({
  types,
  entry: loadedEntry,
  source: textsIn(join(here, "src"), "**/*"),
  used: usedSums(),
});
const sum = createHash("sha256").update(hashedOf(told)).digest("hex");
writeFileSync(join(here, ".check", "contract.sum"), `${sum}\n`);
writeFileSync(join(here, ".check", "contract.why"), whyOf(told));
