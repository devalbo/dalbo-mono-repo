import { execFile } from "node:child_process";
import { mkdirSync, realpathSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { tempFolder } from "dalbo-vitest-preset";
import { z } from "zod";

/**
 * The repo's own lint, types and all, run over code planted in a temp folder (slice-040a): a folder a row, each laid out as
 * the repo is, and this package's dependencies beside them, so a type from zod is zod's. The planted
 * folders are named to the lint: given the whole folder, it goes through those dependencies too.
 */

const PACKAGE = join(import.meta.dirname, "..", "..", "..");
const ROOT = join(PACKAGE, "..", "..");

/** The two rules, by what each keeps from being changed. */
const RULES = {
  "typescript(prefer-readonly-parameter-types)": "parameter",
  "typescript(no-restricted-types)": "collection",
} as const;
const codeSchema = z.enum([
  "typescript(prefer-readonly-parameter-types)",
  "typescript(no-restricted-types)",
]);
const saidSchema = z.object({
  diagnostics: z.array(z.object({ code: z.unknown(), filename: z.unknown() })),
});

const pathSchema = defaultBranded("PlantedPath", z.string().min(1)).schema();
const plantedCodeSchema = defaultBranded("PlantedCode", z.string().min(1)).schema();
/** One file to lint: where it is in the repo, and its text. */
export const plantedTypesSchema = z.strictObject({ at: pathSchema, code: plantedCodeSchema });
type PlantedTypes = Inferred<typeof plantedTypesSchema>;
export type RefusedAs = (typeof RULES)[keyof typeof RULES];

const CONFIG = `
import config from ${JSON.stringify(join(ROOT, "oxlint.config.ts"))};
export default {
  ...config,
  overrides: config.overrides.map((one) => ({ ...one, files: one.files.map((glob) => "*/" + glob) })),
};
`;
const TSCONFIG = JSON.stringify({
  extends: join(ROOT, "tsconfig.base.json"),
  include: ["**/*.ts"],
  exclude: ["node_modules"],
});

/** What each row is refused as, by its place in the list: each of the two once, however often it's said. */
export const typesLinted = async (
  rows: readonly PlantedTypes[],
): Promise<readonly (readonly RefusedAs[])[]> => {
  const folder = realpathSync(tempFolder("dalbo-types-"));
  symlinkSync(join(PACKAGE, "node_modules"), join(folder, "node_modules"));
  writeFileSync(join(folder, "tsconfig.json"), TSCONFIG);
  writeFileSync(join(folder, "types.config.ts"), CONFIG);
  for (const [index, { at, code }] of rows.entries()) {
    const file = join(folder, String(index), at);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, code);
  }
  const { promise, resolve } = Promise.withResolvers<unknown>();
  execFile(
    join(ROOT, "node_modules", ".bin", "oxlint"),
    [
      "--type-aware",
      "-c",
      "types.config.ts",
      "--format",
      "json",
      ...rows.map((_row, index) => String(index)),
    ],
    { cwd: folder, maxBuffer: 64 * 1024 * 1024 },
    (_exit, stdout) => {
      resolve(JSON.parse(stdout));
    },
  );
  const { diagnostics } = saidSchema.parse(await promise);
  return rows.map((_row, index) => {
    const said = diagnostics
      .filter(({ filename }) => String(filename).startsWith(`${index}/`))
      .flatMap(({ code }) => codeSchema.safeParse(code).data ?? []);
    return codeSchema.options.filter((code) => said.includes(code)).map((code) => RULES[code]);
  });
};
