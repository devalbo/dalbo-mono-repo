import { formatMessage, type Message } from "@optique/core/message";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { agentSchema, defaultLabelsBlob, filePathSchema, jsonRootSchema } from "dalbo-facts";
import { idOf, sliceAddedFact } from "dalbo-facts/shared-test";
import { jsonFilesAt, journalOf } from "dalbo-store-json";
import { factsOver } from "#src/adapters/facts.ts";
import { migrationNameSchema } from "dalbo-store-interface";
import { judgedStoreOf } from "#src/facts/layout/version.ts";
import { logsBroughtUp } from "#tests/helpers/older/bringing/logsUp.ts";
import { configOf, THIS_REPO, newest } from "#tests/helpers/storeConfigs.ts";
import { factsGiven } from "#shared-test/opening.ts";
import { freshFolder, JSON_CHOICE, realFacts, trioAt } from "./given.ts";

describe("factsOver, the JSON store (slice-003a3, chosen 9)", () => {
  it("opens it at the root its judged config names, its lock the store folder's", async () => {
    // Arrange
    const folder = freshFolder();
    await mkdir(folder, { recursive: true });
    const root = filePathSchema.parse(join(folder, "..", "records"));
    const judged = judgedStoreOf(folder, { is: "current" }, trioAt(root));
    const store = await realFacts().open(judged, JSON_CHOICE);
    const fact = sliceAddedFact({});

    // Act, Assert
    await expect(store.write([fact])).resolves.toMatchObject({ written: 1 });

    // Assert
    const log = join(root, "store", "slices", fact.sliceId, "slice.log.jsonl");
    const file = await readFile(log, "utf8");
    expect(file).toContain(`"sliceId":"${fact.sliceId}"`);
    await store[Symbol.asyncDispose]();
  });
});

describe("factsOver, a JSON store's torn line (slice-003a3, chosen 9)", () => {
  it("says a torn last line through what it's given, once a command however often it's read", async () => {
    // Arrange
    const folder = freshFolder();
    await mkdir(folder, { recursive: true });
    const root = filePathSchema.parse(join(folder, "..", "records"));
    const judged = judgedStoreOf(folder, { is: "current" }, trioAt(root));
    const said: Message[] = [];
    const facts = factsOver(
      factsGiven({
        said: (words) => {
          said.push(words);
        },
      }),
    );
    await mkdir(join(root, "store", "agents"), { recursive: true });
    await writeFile(join(root, "store", "agents", "agents.log.jsonl"), '{"type":"agen');
    const store = await facts.open(judged, JSON_CHOICE);

    // Act, Assert
    await expect(store.list("agentAdded")).resolves.toStrictEqual([]);
    await expect(store.list("agentAdded")).resolves.toStrictEqual([]);
    const again = await facts.openJson(judged, JSON_CHOICE);
    await expect(again.list("agentAdded")).resolves.toStrictEqual([]);

    // Assert
    expect(said.map((words) => formatMessage(words, { quotes: false }))).toStrictEqual([
      "dalbo: store/agents/agents.log.jsonl: its last line was torn, a write stopped partway; dropped (13 bytes)",
    ]);
  });
});

describe("factsOver, the JSON store, where the config names none (slice-003a3, chosen 9)", () => {
  it("refuses it where the judged config names no JSON store", async () => {
    // Arrange
    const judged = judgedStoreOf(
      freshFolder(),
      { is: "current" },
      configOf("parity", THIS_REPO, newest),
    );

    // Act, Assert
    await expect(realFacts().open(judged, JSON_CHOICE)).rejects.toThrow(
      "the JSON store is opened only at a root its judged config names",
    );
  });
});

describe("factsOver, for facts migrate on the JSON store (slice-012c, Design 7, A)", () => {
  it("rewrites its logs' old rows for facts migrate, refusing a line not a row (slice-012c, A, R8)", async () => {
    // Arrange
    const folder = freshFolder();
    const root = jsonRootSchema.parse(join(folder, "records"));
    const labelsBlob = await defaultLabelsBlob();
    const by = {
      runner: agentSchema.parse("cl-vk7"),
      migration: migrationNameSchema.parse("20261220162356_facts"),
      labelsBlob,
    };

    const rewritten = () => {
      const facts = realFacts();
      return facts.holdingLock(folder, (hold) =>
        logsBroughtUp(facts.jsonIn(folder, root, hold), root, by),
      );
    };

    // Act
    const none = await rewritten();

    // Assert
    expect(none.ids.size).toBe(0);

    // Arrange
    await mkdir(join(root, "store", "agents"), { recursive: true });
    await writeFile(join(root, "store", "agents", "agents.log.jsonl"), '{"type":"slikAnswers"}\n');

    // Act, Assert
    await expect(rewritten()).rejects.toMatchObject({
      log: "store/agents/agents.log.jsonl",
      line: 1,
    });
  });
});

describe("factsOver, the JSON store looked after (slice-062c)", () => {
  it("is there once it's been made, and not before", async () => {
    // Arrange
    const folder = freshFolder();
    const facts = realFacts();
    const root = jsonRootSchema.parse(join(folder, "records"));

    // Act
    const there = await facts.holdingLock(folder, async (hold) => {
      const store = facts.jsonIn(folder, root, hold);
      const before = store.isThere();
      await store.madeFor(agentSchema.parse("cl-vk7"));
      return [before, store.isThere()];
    });

    // Assert
    expect(there).toStrictEqual([false, true]);
  });

  it("gives every row, a write that was stopped partway finished first", async () => {
    // Arrange
    const folder = freshFolder();
    const facts = realFacts();
    const root = jsonRootSchema.parse(join(folder, "records"));
    const author = agentSchema.parse("cl-vk7");
    const fact = sliceAddedFact({});
    const id = idOf(fact, author);
    await mkdir(join(root, "store"), { recursive: true });
    await writeFile(jsonFilesAt(root).journal, journalOf([{ ...fact, id, author }]));

    // Act
    const rows = await facts.holdingLock(folder, async (hold) => {
      await using every = await facts.jsonIn(folder, root, hold).everyRow();
      return await every.list("sliceAdded");
    });

    // Assert
    expect(rows.map((row) => row.id)).toStrictEqual([id]);
  });
});
