import {
  type Running,
  relayAddressSchema,
  type Agent,
  agentSchema,
  filePathSchema,
  realClock,
} from "dalbo-facts";
import { chmod, mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { freshFolder } from "#tests/helpers/evoluFolder.ts";
import { describe, expect, it } from "vitest";
import { evoluFileOf, thereWith } from "#src/node/files.ts";
import { linkedAs, madeWhole, MAKING } from "#src/node/madeWhole.ts";
import { openEvoluReader } from "#src/evoluReader.ts";
import { DALBO_EVOLU, openEvoluStore } from "#src/evoluStore.ts";
import { wsAt, sliceAddedFact } from "dalbo-facts/shared-test";

/** An author's Evolu database, whole or not there (slice-033, Design 4; C2, C3, C17). */

const CL = agentSchema.parse("cl");
const VK7 = agentSchema.parse("cl-vk7");
const NO_RELAY = relayAddressSchema.parse(wsAt("localhost:9/"));

/** Process 1 alone runs, so a folder of any other's was left by one that's gone. */
const running: Running = (pid) => Promise.resolve(Number(pid) === 1);

/** A making folder's name, as one left behind has it. */
type Left =
  | "making-cl-0-a1"
  | "making-cl-1-a1"
  | "making-cl-x"
  | "making-cl-vk7-999999-a1"
  | "making-cl-vk7-999999-b2";

/** A folder of the test's own, and what's done and found in it. */
const given = () => {
  const folder = freshFolder();
  return {
    folder,
    made: (author: Agent) => madeWhole(DALBO_EVOLU.tables, { folder, author }, running),
    making: async () => {
      const names = await readdir(folder);
      return names.filter((name) => name.startsWith(MAKING));
    },
    leave: (name: Left) => mkdir(join(folder, name), { recursive: true }),
    opened: (author: Agent) =>
      openEvoluStore(DALBO_EVOLU, { folder, author, relay: NO_RELAY, clock: realClock, running }),
  };
};

describe("an author's database, made whole", () => {
  it(
    "is there with its tables and its secrets, this user's alone, and nothing of its making",
    { tags: ["test-id:U-EVOLU-MADE-01"] },
    async () => {
      // Arrange
      const { folder, made, making } = given();

      // Act
      await made(VK7);

      // Assert
      await expect(evoluFileOf(folder, VK7)).resolves.not.toBeNull();
      await expect(making()).resolves.toStrictEqual([]);
      for (const secret of [join("authors", "cl-vk7.secret"), "group.secret"]) {
        const file = await readFile(join(folder, secret), "utf8");
        const stats = await stat(join(folder, secret));
        const [words, { mode }] = [file, stats];
        expect(words).toHaveLength(43);
        expect(mode % 0o1000).toBe(0o600);
      }

      // Act
      const reader = await openEvoluReader(DALBO_EVOLU, { folder, author: VK7 });

      // Assert
      await expect(reader.list("sliceAdded")).resolves.toStrictEqual([]);
      await reader[Symbol.asyncDispose]();
    },
  );
});

describe("an author's database, made whole beside another author's", () => {
  it(
    "is written in the same process, another author's open beside it as it's made",
    { tags: ["test-id:U-EVOLU-MADE-02"] },
    async () => {
      // Arrange
      const { folder, opened } = given();
      const first = await opened(CL);
      await first.write([sliceAddedFact({})]);
      const second = await opened(VK7);

      // Act, Assert
      await expect(second.write([sliceAddedFact({})])).resolves.toMatchObject({ written: 1 });
      await second[Symbol.asyncDispose]();
      await first[Symbol.asyncDispose]();

      // Act
      const reader = await openEvoluReader(DALBO_EVOLU, { folder, author: VK7 });

      // Assert
      await expect(reader.list("sliceAdded")).resolves.toHaveLength(1);
      await reader[Symbol.asyncDispose]();
    },
  );
});

describe("an author's database, made again or not at all", () => {
  it(
    "is left as it is when it's there, its secrets too",
    { tags: ["test-id:U-EVOLU-MADE-03"] },
    async () => {
      // Arrange
      const { folder, made } = given();
      await made(CL);
      const before = await readdir(folder, { recursive: true });
      const secret = await readFile(join(folder, "group.secret"), "utf8");

      // Act
      await made(CL);

      // Assert
      await expect(readdir(folder, { recursive: true })).resolves.toStrictEqual(before);
      await expect(readFile(join(folder, "group.secret"), "utf8")).resolves.toBe(secret);
    },
  );

  it(
    "is thrown, its making folder gone, when it can't be made",
    { tags: ["test-id:U-EVOLU-MADE-04"] },
    async () => {
      // Arrange
      const { folder, made, making } = given();
      await mkdir(join(folder, "authors"), { recursive: true });
      await chmod(join(folder, "authors"), 0o500);

      // Act, Assert
      await expect(made(CL)).rejects.toThrow(/EACCES/u);
      await chmod(join(folder, "authors"), 0o700);
      await expect(making()).resolves.toStrictEqual([]);
    },
  );
});

describe("an author's secrets, left by a start killed before its database was there", () => {
  it("are kept, and the database is made", { tags: ["test-id:U-EVOLU-MADE-09"] }, async () => {
    // Arrange
    const { folder, made, making } = given();
    await made(CL);
    const secret = await readFile(join(folder, "group.secret"), "utf8");
    const file = await evoluFileOf(folder, CL);
    const database = await thereWith(folder, file);
    await Promise.all(database.map((each) => rm(each)));

    // Act
    await made(CL);

    // Assert
    expect(database).not.toHaveLength(0);
    await expect(evoluFileOf(folder, CL)).resolves.not.toBeNull();
    await expect(readFile(join(folder, "group.secret"), "utf8")).resolves.toBe(secret);
    await expect(making()).resolves.toStrictEqual([]);
  });
});

describe("what's made, given its name", () => {
  it(
    "never takes the name of one another command made first",
    { tags: ["test-id:U-EVOLU-MADE-05", "guarantee:store/made-once"] },
    async () => {
      // Arrange
      const { folder } = given();
      await mkdir(folder);
      const at = (name: "mine" | "theirs" | "none" | "new") =>
        filePathSchema.parse(join(folder, name));
      const [mine, theirs] = [at("mine"), at("theirs")];
      await writeFile(mine, "mine");
      await writeFile(theirs, "theirs");

      // Act
      await linkedAs(mine, theirs);

      // Assert
      await expect(readFile(theirs, "utf8")).resolves.toBe("theirs");

      // Act, Assert
      await expect(linkedAs(at("none"), at("new"))).rejects.toThrow(/ENOENT/u);
    },
  );
});

describe("a making folder left", () => {
  it(
    "is cleared when its maker is gone and it's this author's, database or none",
    { tags: ["test-id:U-EVOLU-MADE-06", "guarantee:store/made-after-a-stop"] },
    async () => {
      // Arrange
      const { made, making, leave } = given();
      await leave("making-cl-vk7-999999-a1");

      // Act
      await made(VK7);

      // Assert
      await expect(making()).resolves.toStrictEqual([]);

      // Arrange
      await leave("making-cl-vk7-999999-b2");

      // Act
      await made(VK7);

      // Assert
      await expect(making()).resolves.toStrictEqual([]);
    },
  );
});

describe("a making folder that isn't left over", () => {
  it(
    "is left when its maker runs, it's another author's, or its name isn't one",
    { tags: ["test-id:U-EVOLU-MADE-07", "guarantee:store/made-after-a-stop"] },
    async () => {
      // Arrange
      const { made, making, leave } = given();
      const left: readonly Left[] = [
        "making-cl-1-a1",
        "making-cl-vk7-999999-a1",
        "making-cl-x",
        "making-cl-0-a1",
      ];
      for (const name of left) await leave(name);

      // Act
      await made(CL);
      const found = await making();

      // Assert
      expect(found.toSorted()).toStrictEqual(left.toSorted());
    },
  );
});

describe("a secret an older dalbo left empty (C17)", () => {
  it(
    "is an error naming the file, which is never written over",
    { tags: ["test-id:U-EVOLU-MADE-08", "guarantee:store/trouble-names-the-store"] },
    async () => {
      // Arrange
      const { folder, made, making } = given();
      const file = join(folder, "authors", "cl.secret");
      await mkdir(join(folder, "authors"), { recursive: true });
      await writeFile(file, "");

      // Act, Assert
      await expect(made(CL)).rejects.toThrow(`${file} holds no whole secret`);
      await expect(readFile(file, "utf8")).resolves.toBe("");
      await expect(making()).resolves.toStrictEqual([]);
    },
  );
});
