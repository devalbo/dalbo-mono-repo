import { writeFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import { ranIn, rowsOf, writeIn } from "#tests/helpers/commandsRun.ts";
import { pendingFilesOf, pendingTextOf } from "#tests/helpers/locks/pending/pendingFiles.ts";
import { dalbo, setUpWorkspace } from "#tests/helpers/realDalbo.ts";
import { leaked } from "#tests/helpers/across/secrets.ts";
import { secretWith } from "#tests/helpers/across/secretWith.ts";
import { toolArgSchema } from "#src/adapters/ports.ts";
import { joined } from "dalbo-facts/shared-test";

/**
 * slice-012a, V10, the drain (Design 4, after): a pending row in no store yet, `missing` null, with
 * a secret put back into it in dalbo's own form, as a worktree whose dalbo hasn't this slice would
 * write it, is scrubbed as its author's next write drains it. A row already in one store of the
 * pair, `missing` naming the other (a write on SQLite alone, Design 16 of slice-013a), is drained
 * into the other as it is: the same in both, its id the same, since changing it would give it a
 * new id in one. Its secret is the write's own to scrub (V1), so it's checked too.
 */

const SPAWNS_MS = 120_000;
const AS = { DALBO_AUTHOR: "devalbo" } as const;
const PLACEHOLDER = "placeholderForTheDrain";

const TOKEN = secretWith(toolArgSchema.parse(joined("s", "k-ant-api03-AnthropicK3yV4lue")));

describe("slice-012a, V10: the drain (Design 4)", () => {
  it(
    "a row in no store yet, a secret put back into it, is scrubbed as it's drained",
    async () => {
      const workspace = await setUpWorkspace("sqlite");
      const ran = await dalbo(workspace, ["slices", "--because", PLACEHOLDER], AS);
      expect(ran.code).toBe(0);
      const waiting = await pendingFilesOf(workspace);
      const text = waiting.map((file) => file.text).join("");
      expect(text).toContain(PLACEHOLDER);
      expect(text).toContain('"missing":null');
      const secret = TOKEN.words.join(" ");
      for (const file of waiting)
        await writeFile(file.path, file.text.replaceAll(PLACEHOLDER, secret));

      const rows = await ranIn(workspace, {}, ["devalbo"]);
      const [drained] = rowsOf(rows, "slices");
      expect(drained, "the read's row, drained").toBeDefined();
      expect(leaked(JSON.stringify(drained), [TOKEN]), JSON.stringify(drained)).toBeNull();
      expect(drained?.["invokedBecause"]).toContain("<withheld: a token>");
      expect(drained?.["id"]).toMatch(/^[\w-]{22}$/u);
    },
    SPAWNS_MS,
  );
});

describe("slice-012a, V10: the drain into a pair (Design 4)", () => {
  it(
    "a row in one store of the pair, missing the other, drained into it as it is, the same id",
    async () => {
      const workspace = await setUpWorkspace("parity");
      // A write on SQLite alone: its row into SQLite, and pending for Evolu, as Design 16 has it.
      const alone = ["slice", "add", "--name", "one", "--because", TOKEN.words.join(" ")];
      const ran = await dalbo(workspace, alone, { ...AS, DALBO_STORE: "sqlite" });
      expect(ran.code).toBe(0);
      const pending = await pendingTextOf(workspace);
      expect(pending).toContain('"missing":["evolu"]');
      // The pair level again for its slice (`facts copy`), then the pair's write drains the row.
      const copied = await dalbo(workspace, ["facts", "copy"], AS);
      expect(copied.code).toBe(0);
      await writeIn(workspace, ["devalbo"], {});

      const ofSqlite = await ranIn(workspace, { DALBO_STORE: "sqlite" }, []);
      const [inSqlite] = rowsOf(ofSqlite, "slice add");
      const ofEvolu = await ranIn(workspace, { DALBO_STORE: "evolu" }, []);
      const [inEvolu] = rowsOf(ofEvolu, "slice add");
      expect(inSqlite, "the row in SQLite").toBeDefined();
      expect(inEvolu, "the row drained into Evolu").toStrictEqual(inSqlite);
      expect(leaked(JSON.stringify(inEvolu), [TOKEN])).toBeNull();
    },
    SPAWNS_MS,
  );
});
