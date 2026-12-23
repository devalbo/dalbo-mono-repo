/**
 * What a package's entry exports by value, written out in order (slice-031g; cl-rp1/311#1 and 315#1): a schema wherever
 * it's met, in a table too, by zod's own JSON Schema. Tried by cl-albo1, 2026-12-23. `node contract-values.mts <package>`.
 */
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const folder = process.argv[2] ?? ".";
const at = (path: string) => import(pathToFileURL(path).href);
const entry: Record<string, unknown> = await at(join(folder, "src/index.ts"));
const zod = await at(createRequire(join(folder, "package.json")).resolve("zod")).catch(() => null);
const z = zod?.z ?? zod;
const counts = { schemas: 0, functions: 0 };
const refused: string[] = [];
const written = (value: any, path: string, above: readonly unknown[]): unknown => {
  if (typeof value === "function") {
    counts.functions += 1;
    return `function ${path}`;
  }
  if (typeof value === "bigint" || typeof value === "symbol" || value === undefined)
    return String(value);
  if (value === null || typeof value !== "object") return value;
  if (above.includes(value)) {
    refused.push(`${path}: goes round in a circle`);
    return "circle";
  }
  if ("_zod" in value) {
    counts.schemas += 1;
    return ["input", "output"].map((io) => z.toJSONSchema(value, { unrepresentable: "any", io }));
  }
  const down = [...above, value];
  if (value instanceof RegExp || value instanceof Date || value instanceof URL)
    return String(value);
  if (value instanceof Map) return [...value].map((pair, n) => written(pair, `${path}.${n}`, down));
  if (value instanceof Set) return [...value].map((one, n) => written(one, `${path}.${n}`, down));
  if (Array.isArray(value)) return value.map((one, n) => written(one, `${path}.${n}`, down));
  const kind = Object.getPrototypeOf(value);
  if (kind !== Object.prototype && kind !== null) {
    refused.push(`${path}: a ${value.constructor?.name ?? "thing"} it can't write`);
    return "refused";
  }
  return Object.fromEntries(
    Object.keys(value).map((key) => [key, written(value[key], `${path}.${key}`, down)]),
  );
};
const all = Object.keys(entry)
  .toSorted()
  .map((name) => [name, written(entry[name], name, [])]);
const text = JSON.stringify(all);
console.log(
  createHash("sha256").update(text).digest("hex").slice(0, 12),
  JSON.stringify(counts),
  `${text.length} letters`,
  refused.length === 0 ? "" : `refused ${refused.length}: ${refused.slice(0, 3).join("; ")}`,
);
