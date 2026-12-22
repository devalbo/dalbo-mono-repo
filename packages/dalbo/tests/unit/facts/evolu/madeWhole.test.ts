import { chmod, mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tempFolder } from "dalbo-vitest-preset";
import { beforeEach, describe, expect, it } from "vitest";
import type { Processes } from "../../../../src/adapters/ports.ts";
import {
  type EvoluFolder,
  evoluFileOf,
  evoluFolderSchema,
} from "../../../../src/facts/evolu/files.ts";
import { linkedAs, madeWhole, MAKING } from "../../../../src/facts/evolu/madeWhole.ts";
import { openEvoluReader } from "../../../../src/facts/evoluReader.ts";
import { DALBO_EVOLU, openEvoluStore } from "../../../../src/facts/evoluStore.ts";
import { relayAddressSchema } from "../../../../src/facts/relayAddress.ts";
import { type Agent, agentSchema } from "../../../../src/facts/sliceSchema.ts";
import { STORE_FILES } from "../../../../src/facts/storeWhere.ts";
import { wsAt } from "../../../helpers/parts.ts";
import { sliceAddedFact } from "../../../helpers/sliceFacts.ts";
import { nodeClock } from "../../../../src/adapters/node/lock.ts";

/** An author's Evolu database, whole or not there (slice-033, Design 4; C2, C3, C17). */

const CL = agentSchema.parse("cl");
const VK7 = agentSchema.parse("cl-vk7");
const NO_RELAY = relayAddressSchema.parse(wsAt("localhost:9/"));

/** Process 1 alone runs, so a folder of any other's was left by one that's gone. */
const running: Processes["running"] = (pid) => Promise.resolve(Number(pid) === 1);

let folder: EvoluFolder;
beforeEach(() => {
  folder = evoluFolderSchema.parse(join(tempFolder("dalbo-made-"), STORE_FILES.evolu));
});

const made = (author: Agent) => madeWhole(DALBO_EVOLU.tables, { folder, author }, running);
const making = async () => (await readdir(folder)).filter((name) => name.startsWith(MAKING));
const leave = (name: string) => mkdir(join(folder, name), { recursive: true });
const opened = (author: Agent) =>
  openEvoluStore(DALBO_EVOLU, { folder, author, relay: NO_RELAY, clock: nodeClock, running });

describe("an author's database, made whole", () => {
  it("is there with its tables and its secrets, this user's alone, and nothing of its making", async () => {
    await made(VK7);
    expect(await evoluFileOf(folder, VK7)).not.toBeNull();
    expect(await making()).toEqual([]);
    for (const secret of [join("authors", "cl-vk7.secret"), "group.secret"]) {
      expect((await readFile(join(folder, secret), "utf8")).length).toBe(43);
      expect((await stat(join(folder, secret))).mode % 0o1000).toBe(0o600);
    }
    const reader = await openEvoluReader(DALBO_EVOLU, { folder, author: VK7 });
    expect(await reader.list("sliceAdded")).toEqual([]);
    await reader[Symbol.asyncDispose]();
  });

  it("is written in the same process, another author's open beside it as it's made", async () => {
    const first = await opened(CL);
    await first.write([sliceAddedFact()]);
    const second = await opened(VK7);
    expect(await second.write([sliceAddedFact()])).toMatchObject({ written: 1 });
    await second[Symbol.asyncDispose]();
    await first[Symbol.asyncDispose]();
    const reader = await openEvoluReader(DALBO_EVOLU, { folder, author: VK7 });
    expect(await reader.list("sliceAdded")).toHaveLength(1);
    await reader[Symbol.asyncDispose]();
  });

  it("is left as it is when it's there, its secrets too", async () => {
    await made(CL);
    const before = await readdir(folder, { recursive: true });
    const secret = await readFile(join(folder, "group.secret"), "utf8");
    await made(CL);
    expect(await readdir(folder, { recursive: true })).toEqual(before);
    expect(await readFile(join(folder, "group.secret"), "utf8")).toBe(secret);
  });

  it("is thrown, its making folder gone, when it can't be made", async () => {
    await mkdir(join(folder, "authors"), { recursive: true });
    await chmod(join(folder, "authors"), 0o500);
    await expect(made(CL)).rejects.toThrow(/EACCES/u);
    await chmod(join(folder, "authors"), 0o700);
    expect(await making()).toEqual([]);
  });
});

describe("what's made, given its name", () => {
  it("never takes the name of one another command made first", async () => {
    await mkdir(folder);
    const [mine, theirs] = [join(folder, "mine"), join(folder, "theirs")];
    await writeFile(mine, "mine");
    await writeFile(theirs, "theirs");
    await linkedAs(mine, theirs);
    expect(await readFile(theirs, "utf8")).toBe("theirs");
    await expect(linkedAs(join(folder, "none"), join(folder, "new"))).rejects.toThrow(/ENOENT/u);
  });
});

describe("a making folder left", () => {
  it("is cleared when its maker is gone and it's this author's, database or none", async () => {
    await leave("making-cl-vk7-999999-a1");
    await made(VK7);
    expect(await making()).toEqual([]);
    await leave("making-cl-vk7-999999-b2");
    await made(VK7);
    expect(await making()).toEqual([]);
  });

  it("is left when its maker runs, it's another author's, or its name isn't one", async () => {
    const left = ["making-cl-1-a1", "making-cl-vk7-999999-a1", "making-cl-x", "making-cl-0-a1"];
    for (const name of left) await leave(name);
    await made(CL);
    expect((await making()).toSorted()).toEqual(left.toSorted());
  });
});

describe("a secret an older dalbo left empty (C17)", () => {
  it("is an error naming the file, which is never written over", async () => {
    const file = join(folder, "authors", "cl.secret");
    await mkdir(join(folder, "authors"), { recursive: true });
    await writeFile(file, "");
    await expect(made(CL)).rejects.toThrow(`${file} holds no whole secret`);
    expect(await readFile(file, "utf8")).toBe("");
    expect(await making()).toEqual([]);
  });
});
