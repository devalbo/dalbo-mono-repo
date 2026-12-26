import { type ChildProcess, spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { DatabaseSync } from "node:sqlite";
import { type DeepReadonly, defaultBranded, type Inferred } from "dalbo-brands";
import { onTestFinished } from "vitest";
import { z } from "zod";
import { endsWithSuite } from "dalbo-vitest-preset";
import { type FolderPath, placesIn } from "#src/node/places.ts";
import type { Act, actingSchema } from "./actingSchema.ts";

/** Real processes told what to do, and what each says as it does it (slice-031h2, the cases marked P). */

/** What an act gave: how many workers, each one's where it asked twice, or a run's id. */
const hadSchema = z.union([z.number(), z.array(z.number()), z.string(), z.null()]);
export type Had = Inferred<typeof hadSchema>;
const saidSchema = z.strictObject({
  what: defaultBranded("ActSaid", z.string()).schema(),
  had: hadSchema,
  at: z.int().positive(),
});
type Said = Inferred<typeof saidSchema>;
type Wrote = Inferred<typeof saidSchema.shape.what>;

export interface Acting {
  readonly child: ChildProcess;
  readonly said: readonly Said[];
  /** What it wrote to its errors. */
  readonly wrong: readonly Wrote[];
  /** What an act gave, once it's done; a process that ends without it is said, with what it wrote as it went. */
  readonly had: (what: Act["does"]) => Promise<Said["had"]>;
  /** Once an act has begun: one that stops inside itself says no more. */
  readonly begun: (what: Act["does"]) => Promise<Said["had"]>;
  readonly ended: Promise<void>;
}
const ACTS = join(import.meta.dirname, "acts.ts");

export const acting = (
  home: FolderPath,
  acts: DeepReadonly<z.input<typeof actingSchema>["acts"]>,
  looksEveryMs: z.input<typeof actingSchema>["looksEveryMs"] = null,
  cores: z.input<typeof actingSchema>["cores"] = 14,
): Acting => {
  const given = JSON.stringify({ home, acts, looksEveryMs, cores });
  const child = endsWithSuite(
    spawn(process.execPath, ["--expose-gc", ACTS, given], {
      stdio: ["ignore", "pipe", "pipe"],
    }),
  );
  onTestFinished(() => void child.kill("SIGKILL"));
  const said: Said[] = [];
  const wrong: Wrote[] = [];
  const waiting = new Set<() => void>();
  const wake = () => {
    for (const each of waiting) each();
  };
  createInterface({ input: child.stdout }).on("line", (line) => {
    said.push(saidSchema.parse(JSON.parse(line)));
    wake();
  });
  createInterface({ input: child.stderr }).on("line", (line) => {
    wrong.push(saidSchema.shape.what.parse(line));
  });
  const ended = once(child, "close").then(wake);
  const nth = async (what: Act["does"], place: 0 | 1) => {
    for (;;) {
      const its = said.filter((each) => each.what === what).at(place);
      if (its !== undefined) return its.had;
      if (child.exitCode !== null || child.signalCode !== null)
        throw new Error(`it ended before ${what}: ${wrong.join("")}`);
      const { promise, resolve } = Promise.withResolvers<null>();
      const woken = () => {
        resolve(null);
      };
      waiting.add(woken);
      await promise;
      waiting.delete(woken);
    }
  };
  return { child, said, wrong, ended, had: (what) => nth(what, 1), begun: (what) => nth(what, 0) };
};

/** What a line of SQL finds in the record, read by nothing of the package's. */
export const rowsOf = (home: FolderPath, sql: Parameters<DatabaseSync["prepare"]>[0]) => {
  const database = new DatabaseSync(placesIn(home).record, { readOnly: true });
  const rows = database.prepare(sql).all();
  database.close();
  return rows.map((row) => ({ ...row }));
};

/** Whether somebody is in the middle of a change now. */
export const isHeld = (home: FolderPath) => {
  const { record } = placesIn(home);
  if (!existsSync(record)) return false;
  const database = new DatabaseSync(record, { timeout: 0 });
  try {
    database.exec("begin immediate; rollback");
    return false;
  } catch {
    return true;
  } finally {
    database.close();
  }
};
/** What a person does to the record by hand, with SQLite's own rules on, or off. */
export const byHand = (
  home: FolderPath,
  sql: Parameters<DatabaseSync["exec"]>[0],
  enableForeignKeyConstraints = true,
) => {
  const database = new DatabaseSync(placesIn(home).record, { enableForeignKeyConstraints });
  try {
    database.exec(sql);
  } finally {
    database.close();
  }
};
