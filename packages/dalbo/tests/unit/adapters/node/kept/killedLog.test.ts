import { linkSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { agentSchema, type HeldLock, holderSchema, pidSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import type { KilledLog } from "#src/recording/trouble/killed/killed.contract.ts";
import { REPORTS_A_DAY } from "#src/recording/trouble/trouble.contract.ts";
import {
  DALBO,
  GOING,
  HOLDER,
  goingWith,
  holderWith,
} from "#tests/unit/recording/trouble/killed/left.ts";
import { type FileName, type KilledScene, killedScene as scene, LIVES } from "./killedScene.ts";

/** The log of killed commands, as files (slice-062g, Design 10). */

const FILE = "2026-12-29T16-19-00.000Z-4242.json";
const HOW: Parameters<KilledLog["settled"]>[1] = {
  had: ["jsonl-fs"],
  by: agentSchema.parse("cl-b"),
  at: holderWith({ since: "2026-12-29T16:20:00.000Z" }).since,
};

const LOCKS: readonly (readonly [HeldLock])[] = [["folder"], ["pages"], ["sqlite"]];

describe("a command that ended with a lock", () => {
  it.each(LOCKS)(
    "the %s one, is filed by the next to have it, whose note is then there",
    async (lock) => {
      // Arrange
      const at = scene([]);
      at.leave(lock, HOLDER);
      const { notes, me } = at.finder(LIVES);

      // Act
      await notes.had(lock, me);

      // Assert
      expect(at.files()).toStrictEqual([FILE]);
      expect(at.read(FILE)).toMatchObject({
        command: "slice add",
        locks: [{ lock, since: "2026-12-29T16:19:00.000Z" }],
        writing: null,
        found: { process: LIVES, clanker: "cl-b", command: "poll", dalbo: DALBO },
      });
      const beside = readFileSync(at.besideOf(lock), "utf8");
      expect(holderSchema.parse(JSON.parse(beside))).toStrictEqual(me);
    },
  );

  it("is one report of all it left, named by the first it had, and by nobody else's", async () => {
    // Arrange
    const at = scene([GOING]);
    at.leave("folder", HOLDER);
    at.leave("pages", holderWith({ since: "2026-12-29T16:19:00.300Z" }));
    at.leave("sqlite", holderWith({ process: 5151 }));

    // Act
    await at.finder(LIVES).log.found("pages");
    await at.finder(LIVES).log.found("folder");

    // Assert
    expect(at.files()).toStrictEqual([FILE]);
    expect(at.read(FILE)).toMatchObject({
      locks: [{ lock: "pages" }, { lock: "folder" }],
      writing: { rows: [{ type: "sliceAdded" }, { type: "commandRan" }], settled: null },
    });
  });
});

describe("a killed command that more than one finds", () => {
  it("is one report, two finding it at once under two locks", async () => {
    // Arrange
    const at = scene([]);
    at.leave("folder", HOLDER);
    at.leave("pages", HOLDER);
    const [one, other] = [at.finder(LIVES), at.finder(pidSchema.parse(72))];

    // Act
    await Promise.all([one.log.found("folder"), other.log.found("pages")]);

    // Assert
    expect(at.files()).toStrictEqual([FILE]);
    expect(at.read(FILE).locks).toHaveLength(2);
  });

  it("is one report, the second finding its later lock once the first has let go of the other", async () => {
    // Arrange
    const at = scene([]);
    at.leave("folder", HOLDER);
    at.leave("pages", holderWith({ since: "2026-12-29T16:19:00.300Z" }));
    const [one, other] = [at.finder(LIVES), at.finder(pidSchema.parse(72))];
    await one.notes.had("folder", one.me);
    await one.notes.letGo("folder");

    // Act
    await other.log.found("pages");

    // Assert
    expect(at.files()).toStrictEqual([FILE]);
  });

  it("isn't written over, where one has its name and says nothing of this lock", async () => {
    // Arrange
    const at = scene([]);
    at.leave("folder", HOLDER);
    mkdirSync(at.trouble);
    writeFileSync(join(at.trouble, FILE), "somebody else's");

    // Act
    await at.finder(LIVES).log.found("folder");

    // Assert
    expect(at.files()).toStrictEqual([FILE]);
    expect(readFileSync(join(at.trouble, FILE), "utf8")).toBe("somebody else's");
  });
});

/** Nothing filed, though each was looked for. */
const filedNone = async (at: KilledScene): Promise<readonly FileName[]> => {
  await expect(at.finder(LIVES).log.found("folder")).resolves.toBeUndefined();
  return at.files();
};

describe("what isn't logged as killed", () => {
  it("is one that let go, one that's running, and one whose note can't be read", async () => {
    // Arrange
    const [none, runs, broken] = [scene([]), scene([]), scene([])];
    runs.leave("folder", holderWith({ process: LIVES }));
    writeFileSync(broken.besideOf("folder"), "{");

    // Act, Assert
    await expect(
      Promise.all([none, runs, broken].map((at) => filedNone(at))),
    ).resolves.toStrictEqual([[], [], []]);
  });

  it("is one from longer ago than reports are kept, and one of 14 days is", async () => {
    // Arrange
    const [old, kept] = [scene([]), scene([])];
    old.leave("folder", holderWith({ since: "2026-12-15T16:19:59.999Z" }));
    kept.leave("folder", holderWith({ since: "2026-12-15T16:20:00.000Z" }));

    // Act, Assert
    await expect(filedNone(old)).resolves.toStrictEqual([]);
    await expect(filedNone(kept)).resolves.toHaveLength(1);
  });
});

describe("a day that has all the reports it may", () => {
  it("has no killed command more, by when it had the lock", async () => {
    // Arrange
    const at = scene([]);
    at.leave("folder", HOLDER);
    mkdirSync(at.trouble);
    const first = join(at.trouble, "2026-12-29T00-00-00.000Z-1.json");
    writeFileSync(first, "{}");
    for (const n of Array.from({ length: REPORTS_A_DAY - 1 }, (_, each) => each + 2)) {
      linkSync(first, join(at.trouble, `2026-12-29T00-00-00.000Z-${n}.json`));
    }

    // Act, Assert
    await expect(filedNone(at)).resolves.toHaveLength(REPORTS_A_DAY);
  });

  it("is anything, where the folder can't be written, and nothing is thrown", async () => {
    // Arrange
    const at = scene([]);
    at.leave("folder", HOLDER);
    writeFileSync(at.trouble, "a file");

    // Act, Assert
    await expect(at.finder(LIVES).log.found("folder")).resolves.toBeUndefined();
    await expect(at.finder(LIVES).log.settled(GOING, HOW)).resolves.toBeUndefined();
  });
});

describe("the old reports, as a killed command is filed", () => {
  it("are taken away, one that was still being written by a finder that was killed too", async () => {
    // Arrange
    const at = scene([]);
    at.leave("folder", HOLDER);
    mkdirSync(at.trouble);
    const old = "2026-12-01T16-19-00.000Z-9.json";
    writeFileSync(join(at.trouble, old), "{}");
    writeFileSync(join(at.trouble, `${old}.72.writing`), "{");

    // Act
    await at.finder(LIVES).log.found("folder");

    // Assert
    expect(at.files()).toStrictEqual([FILE]);
  });
});

/** The scene, and who found it. */
interface Writing {
  readonly at: KilledScene;
  readonly log: KilledLog;
}

/** A killed `slice add` filed with what it was writing. */
const filedWriting = async (): Promise<Writing> => {
  const at = scene([GOING]);
  at.leave("folder", HOLDER);
  const { log } = at.finder(LIVES);
  await log.found("folder");
  return { at, log };
};

describe("what came of a killed command's write", () => {
  it("is put in its report once it's dealt with, and the first to say stays", async () => {
    // Arrange
    const { at, log } = await filedWriting();

    // Act
    await log.settled(GOING, HOW);
    await log.settled(GOING, { ...HOW, had: [] });

    // Assert
    expect(at.files()).toStrictEqual([FILE]);
    expect(at.read(FILE).writing?.settled).toStrictEqual(HOW);
  });

  it("isn't put in the report of another process, another write, or none", async () => {
    // Arrange
    const { at, log } = await filedWriting();
    const reading = scene([]);
    reading.leave("folder", HOLDER);
    await reading.finder(LIVES).log.found("folder");

    // Act
    await log.settled(goingWith({ process: 242 }), HOW);
    await log.settled(goingWith({ at: "2026-12-29T16:19:00.101Z" }), HOW);
    await reading.finder(LIVES).log.settled(GOING, HOW);

    // Assert
    expect(at.read(FILE).writing?.settled).toBeNull();
    expect(reading.read(FILE).writing).toBeNull();
  });

  it("goes nowhere where no killed command was filed", async () => {
    // Arrange
    const at = scene([]);
    const { log } = at.finder(LIVES);
    mkdirSync(at.trouble);

    // Act
    await log.settled(GOING, HOW);
    rmSync(at.trouble, { recursive: true });

    // Assert
    await expect(log.settled(GOING, HOW)).resolves.toBeUndefined();
    expect(at.files()).toStrictEqual([]);
  });
});
