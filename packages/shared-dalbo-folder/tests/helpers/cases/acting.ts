import { type ChildProcess, spawn } from "node:child_process";
import { once } from "node:events";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { counted, type DeepReadonly, defaultBranded, type Inferred } from "dalbo-brands";
import { onTestFinished } from "vitest";
import { z } from "zod";
import { endsWithSuite } from "dalbo-vitest-preset";
import type { FolderPath } from "#src/node/places.ts";
import { type Act, type actingSchema, hadSchema } from "./actingSchema.ts";

/** Real processes told what to do, and what each says as it does it (slice-031h2, the cases marked P). */

const saidSchema = z.strictObject({
  what: defaultBranded("ActSaid", z.string()).schema(),
  had: hadSchema,
  at: counted("a time by the clock, in milliseconds", z.int().positive()),
});
type Said = Inferred<typeof saidSchema>;
/** A moment by the clock. */
export type Tick = Said["at"];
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
