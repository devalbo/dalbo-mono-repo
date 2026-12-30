import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { leaked, SECRETS } from "#tests/helpers/across/secrets.ts";
import { secretWith } from "#tests/helpers/across/secretWith.ts";
import { toolArgSchema } from "#src/adapters/ports.ts";
import { fileIn, IN_EXPORT, IN_PENDING, written, zipWith } from "./checkFixtures.ts";
import { type Checked, scrubCheck } from "./scrubCheck.ts";
import { joined, wssAt } from "dalbo-facts/shared-test";

/**
 * slice-012a, V8: `bin/scrubCheck.ts` (Design 4, its use clarified at `0984d3b`, `--text` at
 * `7d43de4`, an empty read at `9b11cff`, C3). Every path given, nothing looked up. It counts what it
 * read by kind and by file, names each row it would change (an export's by its id, a pending file's
 * by file and line) and each message line, never what's in them; exits 0 clean, 1 with anything to
 * change, 2 when it read nothing or was given what it can't read.
 */

const SPAWNS_MS = 120_000;

const TOKEN = secretWith(
  toolArgSchema.parse(joined("g", "hp_R4nd0mT0k3nG1tHubAbCdEfGhIjKlMnOp367")),
);
const NAMED = secretWith(
  toolArgSchema.parse(joined("AWS_S", "ECRET_ACCESS_KEY=wJalrXUtnFEMIK7MDENG")),
);
const RELAY = secretWith(toolArgSchema.parse(wssAt("r9.example.net/sync?key=Zq81relay")));
const [TOKEN_WORD = "", NAMED_WORD = "", RELAY_WORD = ""] = [TOKEN, NAMED, RELAY].map(
  ({ words }) => words[0],
);

/** Nothing of any secret in what it printed. */
const expectSilent = ({ said }: Checked): void => {
  expect(leaked(said, SECRETS), said).toBeNull();
};

const MESSAGE = [
  "cl-rv1 → cl-albo1 @ Dec 15 18:00:00 UTC [msg 1]: a message",
  "",
  `- the relay is at ${RELAY_WORD}, and the key ${TOKEN_WORD}`,
  "- a mistyped --relay hunter2 in prose, no shape to it",
  "",
].join("\n");

const CLEAN_MESSAGE = "cl-rv1 → cl-albo1 @ Dec 15 18:00:00 UTC [msg 2]: nothing secret\n";

describe("slice-012a, V8: bin/scrubCheck.ts (Design 4)", () => {
  it(
    "rows with secrets: counted by kind and file, each named, none shown; exit 1. Clean: exit 0",
    async () => {
      const { folder, zip, pending, rowId } = await written();
      const dirty = await fileIn(folder, "dirty.zip", zipWith(zip, IN_EXPORT, TOKEN_WORD, null));
      const pendingFile = await fileIn(
        folder,
        "pending.jsonl",
        pending.replaceAll(IN_PENDING, NAMED_WORD),
      );
      const draining = await fileIn(
        folder,
        "pending.jsonl.draining-1",
        pending.replaceAll(IN_PENDING, RELAY_WORD),
      );
      const found = await scrubCheck([dirty, "--pending", pendingFile, "--pending", draining]);
      expect(found.code, found.said).toBe(1);
      expectSilent(found);
      expect(found.said).toContain(rowId);
      expect(found.said).toContain("commandRan");
      expect(found.said).toContain("pending.jsonl.draining-1");

      const clean = await fileIn(folder, "clean.zip", zip);
      const cleanPending = await fileIn(folder, "clean.jsonl", pending);
      const none = await scrubCheck([clean, "--pending", cleanPending]);
      expect(none.code, none.said).toBe(0);
      expect(none.said).not.toContain(rowId);
    },
    SPAWNS_MS,
  );
});

describe("slice-012a, V8: bin/scrubCheck.ts, empty reads (Design 4)", () => {
  it(
    "an empty read, or what it can't read, exits 2; an empty --pending counts 0",
    async () => {
      const { folder, zip } = await written();
      const clean = await fileIn(folder, "clean.zip", zip);
      const rowless = await fileIn(
        folder,
        "rowless.zip",
        zipWith(zip, "", "", (name) => !name.endsWith(".csv")),
      );
      const empty = await fileIn(folder, "empty.jsonl", "");
      const message = await fileIn(folder, "msg-1.md", CLEAN_MESSAGE);
      const blank = await fileIn(folder, "msg-blank.md", "");

      await expect(scrubCheck([rowless])).resolves.toHaveProperty("code", 2);
      await expect(scrubCheck([rowless, "--text", message])).resolves.toHaveProperty("code", 2);
      const noZip = scrubCheck([`${folder}/not-there.zip`]);
      await expect(noZip).resolves.toHaveProperty("code", 2);
      const noPending = scrubCheck([clean, "--pending", `${folder}/not-there.jsonl`]);
      await expect(noPending).resolves.toHaveProperty("code", 2);
      const blankText = await scrubCheck([clean, "--text", blank]);
      expect(blankText.code, blankText.said).toBe(2);
      expect(blankText.said).toContain("msg-blank.md");
      const emptyPending = await scrubCheck([clean, "--pending", empty]);
      expect(emptyPending.code, emptyPending.said).toBe(0);
    },
    SPAWNS_MS,
  );
});

describe("slice-012a, V8: bin/scrubCheck.ts, --text (Design 4)", () => {
  it(
    "--text: each message whole by scrubText, a change named by file and line; clean exits 0",
    async () => {
      const { folder, zip } = await written();
      const clean = await fileIn(folder, "clean.zip", zip);
      const dirty = await fileIn(folder, "msg-1.md", MESSAGE);
      const fine = await fileIn(folder, "msg-2.md", CLEAN_MESSAGE);
      const found = await scrubCheck([clean, "--text", dirty, "--text", fine]);
      expect(found.code, found.said).toBe(1);
      expectSilent(found);
      expect(found.said).toMatch(/msg-1\.md\D+3\b/u);
      expect(found.said).toContain("msg-2.md");
      const none = await scrubCheck([clean, "--text", fine]);
      expect(none.code, none.said).toBe(0);
      // By shape alone: a mistyped option in prose isn't one, so it's left as it is.
      const prose = await fileIn(folder, "msg-3.md", "- a mistyped --relay hunter2 in prose\n");
      const kept = await scrubCheck([clean, "--text", prose]);
      expect(kept.code, kept.said).toBe(0);
    },
    SPAWNS_MS,
  );
});

describe("bin/scrubCheck.ts, the files a run waits in (slice-033a, case 19)", () => {
  it.each(["waiting", "draining", "writing"])(
    "SCRUB-01: a secret in a .%s- file alone, the pending file not there: found, and that file named",
    async (as) => {
      const { folder, zip, pending } = await written();
      const clean = await fileIn(folder, "clean.zip", zip);
      const asked = join(folder, "alone.jsonl");
      const file = `alone.jsonl.${as}-4242-1`;
      await fileIn(folder, file, pending.replaceAll(IN_PENDING, NAMED_WORD));
      const found = await scrubCheck([clean, "--pending", asked]);
      expect(found.code, found.said).toBe(1);
      expectSilent(found);
      expect(found.said).toContain(file);
    },
    SPAWNS_MS,
  );

  it(
    "SCRUB-01: another store's beside it isn't read, and one named twice is counted once",
    async () => {
      const { folder, zip, pending } = await written();
      const clean = await fileIn(folder, "clean.zip", zip);
      const asked = join(folder, "mine.jsonl");
      const waiting = await fileIn(folder, "mine.jsonl.waiting-4242-1", pending);
      const once = await scrubCheck([clean, "--pending", asked]);
      expect(once.code, once.said).toBe(0);
      await fileIn(
        folder,
        "mine.jsonl-old.waiting-4242-1",
        pending.replaceAll(IN_PENDING, NAMED_WORD),
      );
      const twice = await scrubCheck([clean, "--pending", asked, "--pending", waiting]);
      expect(twice, "as with it named once, and no other store's beside it").toStrictEqual(once);
    },
    SPAWNS_MS,
  );
});
