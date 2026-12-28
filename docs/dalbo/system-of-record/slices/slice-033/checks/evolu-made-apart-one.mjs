// One process of evolu-made-apart.mjs (cl-vk7, 2026-12-22): an author's Evolu database made apart, linked into place, opened there
// One process: an author's Evolu database made apart, linked into place, then opened there, all as dalbo would.
import { existsSync } from "node:fs";
import { copyFile, link, mkdir, readdir, rm, stat } from "node:fs/promises";
import { join } from "node:path";
const [pkg, folder, author, how, at, clear] = process.argv.slice(2);
const imp = (p) => import(join(pkg, p));
const { openEvoluStore, openEvoluReader: _ } = {
  ...(await imp("src/facts/evoluStore.ts")),
  ...(await imp("src/facts/evoluReader.ts")),
};
const { openEvoluReader, evoluFileOf } = await imp("src/facts/evoluReader.ts");
const { DALBO_EVOLU } = await imp("src/facts/evoluStore.ts");
const said = { author, pid: process.pid };
while (Date.now() < Number(at));
try {
  await mkdir(join(folder, "authors"), { recursive: true });
  if (how === "apart" && (await evoluFileOf(folder, author)) === null) {
    if (clear === "clears")
      for (const f of (await readdir(folder)).filter((f) => f.startsWith(`making-${author}-`)))
        await rm(join(folder, f), { recursive: true, force: true });
    // the secrets first, in the store's folder: the first maker's is the one (wx), as secretIn has it
    const { randomBytes } = await import("node:crypto");
    const { writeFile } = await import("node:fs/promises");
    for (const s of [join("authors", `${author}.secret`), "group.secret"])
      await writeFile(join(folder, s), randomBytes(32).toString("base64url"), {
        mode: 0o600,
        flag: "wx",
      }).catch((e) => {
        if (e.code !== "EEXIST") throw e;
      });
    const making = join(folder, `making-${author}-${process.pid}`, "dalbo-db-evolu");
    await mkdir(join(making, "authors"), { recursive: true });
    for (const s of [join("authors", `${author}.secret`), "group.secret"])
      await copyFile(join(folder, s), join(making, s));
    const t = performance.now();
    const m = await openEvoluReader(DALBO_EVOLU, { folder: making, author });
    await m.list("sliceAdded");
    await m.close();
    said.madeMs = Math.round(performance.now() - t);
    const left = (await readdir(making)).filter((f) => f.startsWith("dalbo-db-"));
    said.left = left.map((f) => f.replace(/-.{22}\.db/, "-<id>.db")).join(",");
    const db = left.find((f) => f.endsWith(".db"));
    said.bytes = (await stat(join(making, db))).size;
    said.linked = await link(join(making, db), join(folder, db)).then(
      () => "linked",
      (e) => e.code,
    );
    await rm(join(folder, `making-${author}-${process.pid}`), { recursive: true });
  }
  const store = await openEvoluStore(DALBO_EVOLU, { folder, author, relay: "ws://localhost:9/" });
  const { timestampSchema } = await imp("src/facts/kinds/timestamp.ts").catch(() => ({}));
  const rows = await store.list("sliceAdded");
  said.lists = rows.length;
  await store.close();
} catch (e) {
  said.error = `${e.name}: ${e.message}`.slice(0, 160);
}
console.log(JSON.stringify(said));
process.exit(0);
