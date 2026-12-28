/**
 * Loaded before dalbo by `NODE_OPTIONS` (makingSteps.ts): `writeFile`, which makes a file and then writes it, is held
 * between the two for the first file whose path has `TEST_PAUSED_ON`, till `TEST_PAUSED_GO` is there. `TEST_PAUSED_AT`
 * says it's held. With `TEST_PAUSED_WHEN` as `written` it's held once it's written whole (namedSteps.ts): a command that has a
 * lock, and has left its note of it (slice-033d1). As `never` it waits there for what never comes, so Node ends it (slice-033d).
 * As `looked` nothing is held: `TEST_PAUSED_AT` is there once such a file is first read, as a command that waits for a lock looks at who has it.
 * As `opened`, the same once such a file is asked whether it can be written, right before SQLite opens it: a read's wait is SQLite's own, and it looks at who has the lock only once refused.
 */
import fs, { existsSync, writeFileSync } from "node:fs";
import fsp from "node:fs/promises";
import { syncBuiltinESMExports } from "node:module";
import { setTimeout as sleep } from "node:timers/promises";

const [on, at, go] = ["ON", "AT", "GO"].map((name) => process.env[`TEST_PAUSED_${name}`] ?? "");
const { TEST_PAUSED_WHEN: when } = process.env;
const written = fsp.writeFile;
const pausing: typeof fsp.writeFile = async (path, data, options) => {
  const named = typeof path === "string" && path.includes(on ?? "");
  if (
    !named ||
    at === undefined ||
    go === undefined ||
    when === "looked" ||
    when === "opened" ||
    existsSync(at)
  ) {
    await written(path, data, options);
    return;
  }
  if (when === "never") {
    writeFileSync(at, path);
    await new Promise(() => {
      // what it waits for never comes, and keeps nothing alive
    });
  }
  if (when === "written") {
    await written(path, data, options);
    writeFileSync(at, path);
    while (!existsSync(go)) await sleep(10);
    return;
  }
  const how = typeof options === "object" && options !== null ? options : {};
  const file = await fsp.open(path, how.flag ?? "w", how.mode);
  writeFileSync(at, path);
  while (!existsSync(go)) await sleep(10);
  await file.writeFile(data);
  await file.close();
};
fsp.writeFile = pausing;
if (when === "looked") {
  fsp.readFile = new Proxy(fsp.readFile, {
    apply: (read, self, args: Parameters<typeof fsp.readFile>) => {
      const [path] = args;
      if (at !== undefined && typeof path === "string" && path.includes(on ?? "")) {
        writeFileSync(at, path);
      }
      return Reflect.apply(read, self, args);
    },
  });
}
if (when === "opened") {
  fs.accessSync = new Proxy(fs.accessSync, {
    apply: (asked, self, args: Parameters<typeof fs.accessSync>) => {
      const [path] = args;
      if (at !== undefined && typeof path === "string" && path.endsWith(on ?? "")) {
        writeFileSync(at, path);
      }
      Reflect.apply(asked, self, args);
    },
  });
}
syncBuiltinESMExports();
