import { chmod, mkdir, readdir, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { realClock, relayAddressSchema } from "dalbo-facts";
import { sliceAddedFact, wsAt } from "dalbo-facts/shared-test";
import {
  DALBO_EVOLU,
  evoluAuthorsIn,
  evoluFileOf,
  evoluFileSchema,
  madeWhole,
  openEvoluReader,
  openEvoluStore,
} from "dalbo-store-evolu";
import { describe, expect, it, onTestFinished } from "vitest";
import { AGENT_A, AGENT_B, freshFolder, running } from "#tests/helpers/evoluFolder.ts";

/** Which of Evolu's failed, by real files (slice-033d2, Designs 7 and 8): told apart, since what's to be done is another thing for each. */

const relay = relayAddressSchema.parse(wsAt("127.0.0.1:9/"));
type Given = Parameters<typeof openEvoluStore>[1];

const written = async (options: Given) => {
  await using store = await openEvoluStore(DALBO_EVOLU, options);
  await store.write([sliceAddedFact({})]);
};
const read = async (options: Given) => {
  await using store = await openEvoluReader(DALBO_EVOLU, options);
  return await store.list("sliceAdded");
};

/** Two authors' databases, a fact in each. */
const twoAuthors = async () => {
  const folder = freshFolder();
  const options = { folder, author: AGENT_A, relay, clock: realClock, running };
  const beside = { ...options, author: AGENT_B };
  await written(options);
  await written(beside);
  return { folder, options, beside };
};

/** `path` that may not be looked in or read, till the test ends. */
const shut = async (path: Parameters<typeof chmod>[0]) => {
  onTestFinished(() => chmod(path, 0o700));
  await chmod(path, 0o000);
};

describe("a secret", () => {
  it.each([
    { what: "that may not be read", harm: shut, cause: { code: "EACCES" } },
    {
      what: "cut short",
      harm: (file: Parameters<typeof writeFile>[0]) => writeFile(file, "abc"),
      cause: { name: "SecretCutShortError" },
    },
    {
      what: "that's gone",
      harm: (file: Parameters<typeof rm>[0]) => rm(file),
      cause: { code: "ENOENT" },
    },
  ])("$what is said as itself, and the one beside it is read", async ({ harm, cause }) => {
    // Arrange
    const { folder, options, beside } = await twoAuthors();
    const file = join(folder, "authors", `${AGENT_A}.secret`);
    await harm(file);

    // Act
    const reading = read(options);

    // Assert
    const failed = { is: "secret", author: AGENT_A, file };
    await expect(reading).rejects.toMatchObject({ failed, cause });
    await expect(read(beside)).resolves.toHaveLength(1);
  });

  it("of the group's is nobody's, and is said to whoever opens a database", async () => {
    // Arrange
    const { folder, options } = await twoAuthors();
    const file = join(folder, "group.secret");
    await writeFile(file, "");

    // Act
    const opening = openEvoluStore(DALBO_EVOLU, options);

    // Assert
    await expect(opening).rejects.toMatchObject({ failed: { is: "secret", author: null, file } });
  });
});

describe("the folder", () => {
  it("that can't be listed is said, never read as one with fewer authors", async () => {
    // Arrange
    const { folder } = await twoAuthors();
    await shut(join(folder, "authors"));

    // Act
    const listing = evoluAuthorsIn(folder);

    // Assert
    await expect(listing).rejects.toMatchObject({ failed: { is: "folder" } });
  });

  it.each([
    { what: "whose secrets can't be looked for", shuts: "authors" },
    { what: "that can't be looked in at all", shuts: "." },
  ])("$what is said, and never a well database in it", async ({ shuts }) => {
    // Arrange
    const { folder, options } = await twoAuthors();
    const path = join(folder, shuts);
    await shut(path);

    // Act
    const opening = openEvoluStore(DALBO_EVOLU, options);

    // Assert
    const failed = { is: "folder" };
    await expect(opening).rejects.toMatchObject({ failed, cause: { code: "EACCES" } });
    await chmod(path, 0o700);
    await expect(read(options)).resolves.toHaveLength(1);
  });

  it("with nobody in it yet has no authors", async () => {
    // Act, Assert
    await expect(evoluAuthorsIn(freshFolder())).resolves.toStrictEqual([]);
  });
});

describe("a new author's database", () => {
  it("that can't be made says so, and leaves nothing of it", async () => {
    // Arrange
    const folder = freshFolder();
    await mkdir(join(folder, "authors"), { recursive: true });
    onTestFinished(() => chmod(folder, 0o700));
    await chmod(folder, 0o500);

    // Act
    const opening = openEvoluStore(DALBO_EVOLU, {
      folder,
      author: AGENT_A,
      relay,
      clock: realClock,
      running,
    });

    // Assert
    const failed = { is: "making", author: AGENT_A };
    await expect(opening).rejects.toMatchObject({ failed, cause: { code: "EACCES" } });
    await expect(readdir(folder)).resolves.toStrictEqual(["authors"]);
  });
});

describe("a secret that's gone, in a folder that can't be written", () => {
  it("is the making's failure, and never the database's that's there", async () => {
    // Arrange
    const { folder, options } = await twoAuthors();
    await rm(join(folder, "authors", `${AGENT_A}.secret`));
    onTestFinished(() => chmod(folder, 0o700));
    await chmod(folder, 0o500);

    // Act
    const opening = openEvoluStore(DALBO_EVOLU, options);

    // Assert
    const failed = { is: "making", author: AGENT_A };
    await expect(opening).rejects.toMatchObject({ failed, cause: { code: "EACCES" } });
  });
});

describe("a database spoilt, with what SQLite keeps beside it", () => {
  it("is named with them, and is made again by its author once they're set aside", async () => {
    // Arrange
    const options = { folder: freshFolder(), author: AGENT_A, relay, clock: realClock, running };
    await madeWhole(DALBO_EVOLU.tables, options, running);
    const found = await evoluFileOf(options.folder, AGENT_A);
    const file = evoluFileSchema.parse(found);
    const files = [file, `${file}-wal`];
    for (const each of files) await writeFile(each, "not a database\n");

    // Act
    const reading = read(options);

    // Assert
    const failed = { is: "database", author: AGENT_A, files };
    // Evolu's driver: `SQLITE_CANTOPEN` where a file that's no database has a `-wal`.
    await expect(reading).rejects.toMatchObject({ failed, errcode: 14 });
    for (const each of files) await rename(each, `${each}-aside`);
    await written(options);
    await expect(read(options)).resolves.toHaveLength(1);
  });
});
