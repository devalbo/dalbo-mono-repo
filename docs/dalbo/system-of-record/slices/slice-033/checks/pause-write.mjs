// node --import: held between a secret's file being made and its words written, till told (cl-rv1, 2026-12-22); used by secret-half-made.mjs
import fsp from "node:fs/promises";
import { existsSync, writeFileSync } from "node:fs";
import { syncBuiltinESMExports } from "node:module";
const real = fsp.writeFile,
  [at, go] = [process.env.PAUSED_AT, process.env.PAUSED_GO];
fsp.writeFile = async (path, data, opts) => {
  if (!String(path).includes(process.env.PAUSED_ON) || existsSync(at))
    return real(path, data, opts);
  const h = await fsp.open(path, opts?.flag ?? "w", opts?.mode);
  writeFileSync(at, String(path));
  while (!existsSync(go)) await new Promise((r) => setTimeout(r, 10));
  await h.writeFile(data);
  await h.close();
};
syncBuiltinESMExports();
