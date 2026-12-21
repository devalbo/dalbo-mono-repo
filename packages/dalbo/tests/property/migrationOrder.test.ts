import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { describe, it } from "vitest";
import { filesOf } from "../../src/facts/export/zip.ts";
import type { FilePath } from "../../src/adapters/ports.ts";
import { dalbo, freshWorkspace, migrateBoxes, storeOf } from "../helpers/realDalbo.ts";

/**
 * slice-012f's P1 (cl-rv1's verification plan): the order the five authors run in doesn't matter. Boxes generated from
 * a seed, in the boxes' own hand-written form, a target a tag and no `;` note, so no message is a `difference`; then
 * the sitting's two rounds, each round in an order of the seed's, against the same rounds in name order. Both end with
 * the same slik rows in `facts export`, and every author's last run waits on nothing. Through the script's own line,
 * as the sitting runs it; seeded here, as importRoundTrip's are, so a failure is run again by its seed.
 */

const SEEDS = 4;
const COMMIT = "0123456789abcdef0123456789abcdef01234567";
const BOXES = "docs/dalbo/system-of-record/sliks/messages";
const AUTHORS = ["cl-albo1", "cl-ops1", "cl-rp1", "cl-rv1", "cl-vk7"] as const;
const WORDS = ["re", "after", "adds", "corrects"] as const;

/** Park and Miller's generator: the same numbers for the same seed, each in (0, 1). */
const randomFrom = (seed: number): (() => number) => {
  let state = seed;
  return () => {
    state = (state * 48_271) % 2_147_483_647;
    return state / 2_147_483_647;
  };
};

interface Message {
  readonly writer: string;
  readonly n: number;
  readonly to: readonly string[];
  readonly minute: number;
  readonly re: readonly { readonly word: string; readonly writer: string; readonly n: number }[];
}

/**
 * A seed's messages: the first five one each, to the next, so every inbox reads one and gives its box a year (answer
 * 12); then to one or two others, each naming earlier messages of others; every time distinct.
 */
const generated = (seed: number): readonly Message[] => {
  const random = randomFrom(seed);
  const pick = <T>(from: readonly T[]): T => {
    const picked = from.at(Math.floor(random() * from.length));
    if (picked === undefined) throw new Error("nothing to pick from");
    return picked;
  };
  const messages: Message[] = [];
  for (let minute = 0; minute < 12; minute += 1) {
    const first = minute < AUTHORS.length;
    const writer = first ? (AUTHORS[minute] ?? "") : pick(AUTHORS);
    const others = AUTHORS.filter((agent) => agent !== writer);
    const next = AUTHORS[(minute + 1) % AUTHORS.length] ?? "";
    const to = first
      ? [next]
      : [...new Set([pick(others), ...(random() < 0.3 ? [pick(others)] : [])])].toSorted();
    const earlier = messages.filter((each) => each.writer !== writer);
    const re = earlier.length === 0 || random() < 0.3 ? [] : [pick(earlier)];
    const n = messages.filter((each) => each.writer === writer).length + 1;
    messages.push({
      writer,
      n,
      to,
      minute,
      re: re.map((each) => ({ word: pick(WORDS), writer: each.writer, n: each.n })),
    });
  }
  return messages;
};

const clock = (minute: number): string =>
  `0${String(Math.floor(minute / 6) + 6)}:${String(minute % 6)}0`.slice(-5);

/** Each box's files, as clankers write them: a message file each, and an inbox reading every message to its owner. */
const boxesOf = (messages: readonly Message[]): Readonly<Record<string, string>> => {
  const files: Record<string, string> = {};
  for (const m of messages) {
    const tags = [
      `msg ${String(m.n)}`,
      ...m.re.map((r) => `${r.word} ${r.writer} msg ${String(r.n)}`),
    ];
    files[`by-${m.writer}/msg-${String(m.n)}.md`] =
      `${m.writer} → ${m.to.join(", ")} @ Dec 13 ${clock(m.minute)}:00 UTC [${tags.join(", ")}]: message ${String(m.minute)}\n`;
  }
  for (const agent of AUTHORS) {
    const lines = messages
      .filter((m) => m.to.includes(agent))
      .map(
        (m) =>
          `${m.writer} msg ${String(m.n)} read 2026-12-13 ${clock(m.minute + 1)} for the record`,
      );
    files[`by-${agent}/inbox.md`] =
      `# ${agent}'s inbox: messages received, read, and what answers them\n\n${lines.join("\n")}\n`;
  }
  return files;
};

/** A seeded order of the five. */
const shuffled = (random: () => number): readonly string[] =>
  AUTHORS.map((agent) => ({ agent, at: random() }))
    .toSorted((a, b) => a.at - b.at)
    .map(({ agent }) => agent);

/** A workspace with the trio's JSON store, the boxes served at `COMMIT`, run in `rounds`; its slik rows exported. */
const migratedIn = async (
  files: Readonly<Record<string, string>>,
  rounds: readonly (readonly string[])[],
): Promise<{ readonly rows: readonly string[]; readonly waiting: readonly string[] }> => {
  const workspace: FilePath = await freshWorkspace();
  const init = await dalbo(workspace, [
    "init",
    "--store",
    "jsonl-fs",
    "--root",
    join(workspace, "records"),
    "--author",
    "devalbo",
  ]);
  if (init.code !== 0) throw new Error(`init failed: ${init.stdout}`);
  for (const [path, text] of Object.entries(files)) {
    const file = join(`${storeOf(workspace)}.code`, COMMIT, BOXES, path);
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, text);
  }
  for (const author of rounds.flat()) {
    const run = await migrateBoxes(workspace, ["--commit", COMMIT, "--author", author], {
      DALBO_CLANKER: author,
      TEST_DALBO_NOW: "2026-12-21T12:00:00.000Z",
    });
    if (run.code !== 0) throw new Error(`${author}'s run: ${run.stdout}${run.stderr}`);
  }
  const exported = await dalbo(workspace, ["facts", "export", "out.zip", "--author", "devalbo"]);
  if (exported.code !== 0) throw new Error(`export failed: ${exported.stdout}`);
  const read = filesOf(await readFile(join(workspace, "out.zip")));
  if (read.is !== "read") throw new Error(`the export can't be read: ${read.why}`);
  const rows = read.files
    .filter(({ name }) => name.startsWith("slik") && name.endsWith(".csv"))
    .map(({ name, bytes }) => `${name}\n${new TextDecoder().decode(bytes)}`);
  const waiting: string[] = [];
  for (const author of AUTHORS) {
    const report = await readFile(
      join(workspace, "records", "sliks", "migration", `${author}.jsonl`),
      "utf8",
    );
    const lines = report.split("\n").filter((line) => line !== "");
    const last = lines.slice(lines.findLastIndex((line) => line.includes('"kind":"run"')));
    waiting.push(...last.filter((line) => line.includes('"kind":"waiting"')));
  }
  return { rows, waiting };
};

// Each seed, and each of its two sittings, in a workspace of its own: run at once, their cost the slowest's, not the sum.
describe.concurrent("the migration, in any order of its authors (P1)", () => {
  for (let seed = 1; seed <= SEEDS; seed += 1) {
    it(`ends with the same rows, nothing waiting, seed ${String(seed)}`, async ({ expect }) => {
      const files = boxesOf(generated(seed));
      const random = randomFrom(seed * 7919);
      const order = [shuffled(random), shuffled(random)];
      const [byName, seeded] = await Promise.all([
        migratedIn(files, [AUTHORS, AUTHORS]),
        migratedIn(files, order),
      ]);
      expect(seeded.rows, `seed ${String(seed)}`).toEqual(byName.rows);
      expect([...byName.waiting, ...seeded.waiting], `seed ${String(seed)}`).toEqual([]);
    }, 300_000);
  }
});
