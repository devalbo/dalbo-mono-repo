import { describe, expect, it } from "vitest";
import { shownWords } from "dalbo-brands";
import { gotLine, waitingLine } from "../../../src/pool/said.ts";
import { type PoolClaim, poolClaimSchema } from "../../../src/pool/workerPool.contract.ts";

/** What a suite says of its workers (slice-031h). */

const claimBy = (pid: PoolClaim["pid"]) =>
  poolClaimSchema.parse({ pid, workspace: "a-repo", task: "a-folder dalbo:unit", since: 1 });

describe("what a suite says", () => {
  it("is how many workers it got, of how many, and for what", () => {
    const claim = claimBy(7);
    expect(gotLine({ is: "workers", workers: 4, poolSize: 13, claim })).toBe(
      "vitest-preset: 4 of 13 workers for a-folder dalbo:unit",
    );
    expect(gotLine({ is: "workers", workers: 1, poolSize: 1, claim })).toBe(
      "vitest-preset: 1 of 1 worker for a-folder dalbo:unit",
    );
    expect(gotLine({ is: "no-pool", why: shownWords("no home") })).toBe(
      "vitest-preset: no worker pool, so Vitest's own number of workers: no home",
    );
  });

  it("names each suite that holds slots once, however many it holds", () => {
    expect(waitingLine(4, [claimBy(7), claimBy(7), claimBy(8)])).toBe(
      "vitest-preset: waiting for 4 workers; held by a-folder dalbo:unit (process 7), a-folder dalbo:unit (process 8)",
    );
  });
});
