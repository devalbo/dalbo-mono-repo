import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tempFolder } from "dalbo-vitest-preset";
import { beforeEach, describe, expect, it } from "vitest";
import { z } from "zod";
import { appIn } from "#src/node/app.ts";
import { evoluTableOf } from "#src/evoluTables.ts";
import { rewriterOver } from "#src/evoluWriter.ts";
import {
  evoluAuthorsIn,
  evoluFileOf,
  type EvoluFolder,
  evoluFolderSchema,
} from "#src/node/files.ts";
import { madeWhole } from "#src/node/madeWhole.ts";
import { openEvoluReader } from "#src/evoluReader.ts";
import { lookOver } from "#src/evoluLook.ts";
import { DALBO_EVOLU, openEvoluStore } from "#src/evoluStore.ts";
import {
  type DalboFacts,
  factIdSchema,
  factTypeNameSchema,
  agentSchema,
  STORE_FILES,
} from "dalbo-facts";
import { steppedClock, NO_RELAY, sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";

/** What the Evolu store does that dalbo asks of it when it reads others' databases or brings one up (slice-031b). */

const VK7 = agentSchema.parse("cl-vk7");
const NEW = factIdSchema.parse(`${"B".repeat(21)}A`);
const running = () => Promise.resolve(true);

let folder: EvoluFolder;
beforeEach(() => {
  folder = evoluFolderSchema.parse(join(tempFolder("dalbo-evolu-"), STORE_FILES.evolu));
});

const as = { author: VK7, relay: NO_RELAY, clock: steppedClock(), running };

/** The author's database made, with one slice in it, and closed. */
const oneSlice = async (): Promise<void> => {
  const store = await openEvoluStore(DALBO_EVOLU, { ...as, folder });
  await store.write([sliceAddedFact()]);
  await store[Symbol.asyncDispose]();
};

describe("whose databases a folder holds", () => {
  it("is nobody's in a folder with no authors yet", async () => {
    await mkdir(folder);
    expect(await evoluAuthorsIn(folder)).toEqual([]);
  });

  it("leaves out an author with a secret and no database, so none is made for them", async () => {
    await oneSlice();
    await writeFile(join(folder, "authors", "cl-rv1.secret"), "a secret");
    expect(await evoluFileOf(folder, agentSchema.parse("cl-rv1"))).toBeNull();
    expect(await evoluAuthorsIn(folder)).toEqual([VK7]);
  });
});

describe("a database open to read", () => {
  it("refuses a write and a keep, naming whose it is, and gives what it holds", async () => {
    await oneSlice();
    const reader = await openEvoluReader(DALBO_EVOLU, { folder, author: VK7 });
    const refused = "cl-vk7's Evolu database is open to read: it's never written";
    await expect(reader.write([stateSetFact()])).rejects.toThrow(refused);
    await expect(reader.keep([])).rejects.toThrow(refused);
    expect(await reader.exclusive(() => reader.list("sliceAdded"))).toHaveLength(1);
    expect(await reader.list("sliceStateSet")).toEqual([]);
    await reader[Symbol.asyncDispose]();
  });
});

describe("a database asked by id (slice-033c)", () => {
  it("gives a kind's ids alone, and the rows of those asked for that it has", async () => {
    // Arrange
    await using store = await openEvoluStore(DALBO_EVOLU, { ...as, folder });
    await store.write([sliceAddedFact(), sliceAddedFact({ sliceId: "slice-002" })]);
    const rows = await store.list("sliceAdded");
    const second = rows.filter(({ sliceId }) => sliceId === "slice-002");

    // Act
    const ids = await store.idsOf("sliceAdded");
    const asked = await store.rowsOf("sliceAdded", new Set([NEW, ...second.map(({ id }) => id)]));

    // Assert
    expect(ids).toStrictEqual(new Set(rows.map(({ id }) => id)));
    expect(asked).toStrictEqual(second);
  });
});

describe("the rows of an older dalbo rewritten (slice-012c, R8)", () => {
  it("marks those named deleted and writes those given, in one batch", async () => {
    await oneSlice();
    await using app = await appIn(DALBO_EVOLU.tables, folder, VK7);
    const { list } = lookOver(DALBO_EVOLU, app.evolu, app.group);
    const type = factTypeNameSchema.parse("sliceAdded");
    const gone = (await list("sliceAdded")).map(({ id }) => ({ type, id }));
    expect(gone).toHaveLength(1);
    const rewrite = rewriterOver<DalboFacts>(app.evolu, DALBO_EVOLU.tables, app.group, VK7);
    expect(await rewrite(gone, new Map([[NEW, stateSetFact()]]))).toEqual([NEW]);
    expect(await list("sliceAdded")).toEqual([]);
    expect((await list("sliceStateSet")).map(({ id }) => id)).toEqual([NEW]);
  });
});

describe("a fact over Evolu's maxMutationSize (slice-003a1, chosen 5)", () => {
  it("is refused before the batch's first is written, naming it and both sizes", async () => {
    // Each of dalbo's texts has a most, so none of its kinds reaches Evolu's 640,000 bytes: this one has none.
    const facts = { noted: z.strictObject({ text: z.string() }) };
    const schema = { facts, tables: { noted: evoluTableOf(facts.noted) } };
    await madeWhole(schema.tables, { folder, author: VK7 }, running);
    const store = await openEvoluStore(schema, { ...as, folder });
    const written = store.write([
      { type: "noted", text: "short" },
      { type: "noted", text: "x".repeat(1_000_000) },
    ]);
    await expect(written).rejects.toThrow(
      /^noted [\w-]{8} is \d+ bytes, over Evolu's maxMutationSize \(640000\)$/u,
    );
    expect(await store.list("noted")).toEqual([]);
    await store[Symbol.asyncDispose]();
  });
});
