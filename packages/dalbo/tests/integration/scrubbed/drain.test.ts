import { writeFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import { ranIn, rowsOf, writeIn } from "../../helpers/commandsRun.ts";
import { pendingFilesOf, pendingTextOf } from "../../helpers/locks/pending/pendingFiles.ts";
import { dalbo, setUpWorkspace } from "../../helpers/realDalbo.ts";
import { leaked, type Secret, SECRETS } from "../../property/secrets/secrets.ts";
import { joined } from "dalbo-facts/shared-test";

/**
 * slice-012a, V10, the drain (Design 4, after): a pending row in no store yet, `missing` null, with
 * a secret put back into it in dalbo's own form, as a worktree whose dalbo hasn't this slice would
 * write it, is scrubbed as its author's next write drains it. A row already in one store of the
 * pair, `missing` naming the other (a write on SQLite alone, Design 16 of slice-013a), is drained
 * into the other as it is: the same in both, its id the same, since changing it would give it a
 * new id in one. Its secret is the write's own to scrub (V1), so it's checked too.
 */

const SPAWNS_MS = 180_000;
const AS = { DALBO_AUTHOR: "devalbo" } as const;
const PLACEHOLDER = "placeholderForTheDrain";

const secret = (word: string): Secret => {
  const found = SECRETS.find(({ words }) => words.includes(word));
  if (found === undefined) throw new Error(`${word} isn't on the list`);
  return found;
};

const TOKEN = secret(joined("s", "k-ant-api03-AnthropicK3yV4lue"));

describe("slice-012a, V10: the drain (Design 4)", () => {
  it(
    "a row in no store yet, a secret put back into it, is scrubbed as it's drained",
    async () => {
      const workspace = await setUpWorkspace("sqlite");
      expect((await dalbo(workspace, ["slices", "--because", PLACEHOLDER], AS)).code).toBe(0);
      const waiting = await pendingFilesOf(workspace);
      const text = waiting.map((file) => file.text).join("");
      expect(text).toContain(PLACEHOLDER);
      expect(text).toContain('"missing":null');
      for (const file of waiting) {
        await writeFile(file.path, file.text.replaceAll(PLACEHOLDER, TOKEN.words.join(" ")));
      }

      const [drained] = rowsOf(await ranIn(workspace), "slices");
      expect(drained, "the read's row, drained").toBeDefined();
      expect(leaked(JSON.stringify(drained), [TOKEN]), JSON.stringify(drained)).toBeNull();
      expect(drained?.["invokedBecause"]).toContain("<withheld: a token>");
      expect(drained?.["id"]).toMatch(/^[\w-]{22}$/u);
    },
    SPAWNS_MS,
  );

  it(
    "a row in one store of the pair, missing the other, drained into it as it is, the same id",
    async () => {
      const workspace = await setUpWorkspace("parity");
      // A write on SQLite alone: its row into SQLite, and pending for Evolu, as Design 16 has it.
      const alone = ["slice", "add", "--name", "one", "--because", TOKEN.words.join(" ")];
      expect((await dalbo(workspace, alone, { ...AS, DALBO_STORE: "sqlite" })).code).toBe(0);
      const pending = await pendingTextOf(workspace);
      expect(pending).toContain('"missing":["evolu"]');
      // The pair level again for its slice (`facts copy`), then the pair's write drains the row.
      expect((await dalbo(workspace, ["facts", "copy"], AS)).code).toBe(0);
      await writeIn(workspace, ["devalbo"]);

      const [inSqlite] = rowsOf(await ranIn(workspace, { DALBO_STORE: "sqlite" }, []), "slice add");
      const [inEvolu] = rowsOf(await ranIn(workspace, { DALBO_STORE: "evolu" }, []), "slice add");
      expect(inSqlite, "the row in SQLite").toBeDefined();
      expect(inEvolu, "the row drained into Evolu").toEqual(inSqlite);
      expect(leaked(JSON.stringify(inEvolu), [TOKEN])).toBeNull();
    },
    SPAWNS_MS,
  );
});
