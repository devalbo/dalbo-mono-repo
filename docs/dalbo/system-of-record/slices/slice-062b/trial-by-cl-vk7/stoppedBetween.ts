// cl-vk7's trial for slice-062b, 2026-12-28, on 64c6c86c: put in packages/dalbo/tests/unit/facts/migrating/ as stoppedBetween.test.ts, with
// `if (process.env["STOP_AFTER_ONE"] === "yes") throw new Error("stopped between two");` last in the loop of `evoluRewritten` (facts/layout/bringUp.ts).
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { evoluFolderSchema, evoluAuthorsIn, DALBO_EVOLU } from "dalbo-store-evolu";
import { evoluRowsIn } from "#src/facts/migrating/readOld.ts";
import { rewriteOld } from "#src/facts/migrating/rewrite.ts";
import { bringUpEvolu } from "#src/facts/layout/bringUp.ts";
import { storeFolderSchema } from "dalbo-facts";
import { ALBO1, OLD_MESSAGES, REWRITER, VK7 } from "#tests/helpers/older/oldMessages.ts";
import { broughtUp } from "#tests/helpers/older/oldStore.ts";
import { evoluOldAuthorMade } from "#tests/helpers/storeFiles.ts";
import { scratchFolder } from "dalbo-facts/shared-test";

const rowsOf = async (evolu: any) =>
  [...(await evoluRowsIn(evolu))].flatMap(([db, rows]) =>
    rows.map((r) => `${db} ${r.type} ${r.id}`),
  );

describe("stopped between two", () => {
  for (const stop of ["yes", "no"]) for (const how of ["own", "synced"] as const)
    it(`stopped ${stop}: ${how}`, { timeout: 90_000 }, async () => {
      const folder = storeFolderSchema.parse(scratchFolder().folder);
      const evolu = evoluFolderSchema.parse(join(folder, "dalbo-db-evolu"));
      const more = how === "synced" ? (["synced"] as const) : [];
      await evoluOldAuthorMade(evolu, VK7, ...more);
      await evoluOldAuthorMade(evolu, ALBO1, ...more);
      const want = await rewriteOld(OLD_MESSAGES, REWRITER);
      process.env["STOP_AFTER_ONE"] = stop;
      const first = await broughtUp(folder, "evolu").catch((e: Error) => e);
      console.log(how, "stopped", stop, "first run:", first instanceof Error ? first.message : [...first.authors]);
      process.env["STOP_AFTER_ONE"] = "no";
      const up = await broughtUp(folder, "evolu").catch((e: Error) => e);
      console.log(how, "second run:", up instanceof Error ? up.message : [...up.authors]);
      const got = await rowsOf(evolu);
      const wanted = want.written.map((r) => `${r.author} ${r.fact.type} ${r.id}`);
      console.log(how, "wanted", wanted.length, "lacking", wanted.filter((w) => !got.includes(w)));
      console.log(how, "not wanted", got.filter((g) => !wanted.includes(g)));
    });
});
