import { setTimeout } from "node:timers/promises";
import { createQueryBuilder } from "@evolu/common";
import { DALBO_EVOLU } from "dalbo-store-evolu";
import { describe, expect, it } from "vitest";
import { watchingWorkers } from "#src/faults/workerFaults.ts";
import { appAt } from "#src/node/app.ts";
import { nodeEvoluDeps, platformApart } from "#src/node/evoluNode.ts";
import { AGENT_A } from "#tests/helpers/evoluFolder.ts";
import { spoiltIn } from "./spoiltIn.ts";

/** A platform stopped by a file that's no database: who's told, and what it's still asked (slice-033d2, Design 5). */

const { tables } = DALBO_EVOLU;
const anId = () =>
  createQueryBuilder(tables)((db) => db.selectFrom("sliceAdded").select("id").limit(1));

describe("a platform apart, that a database is being made by", () => {
  it("tells its stop to whoever waits on the author's own database", async () => {
    // Arrange
    const { at, owners, whose } = await spoiltIn("making-a");
    using watch = watchingWorkers(whose);
    await using platform = platformApart(whose, at);
    await using app = await appAt(tables, { author: AGENT_A, owners }, platform.deps);

    // Act
    void app.evolu.loadQuery(anId());

    // Assert
    await expect(watch.stopped).rejects.toMatchObject({ name: "WorkerStoppedError", errcode: 26 });
  });
});

describe("a platform that has stopped", () => {
  it("lets go what it's asked after, and throws nothing outside any call", async () => {
    // Arrange
    const { folder, owners, whose } = await spoiltIn("");
    using watch = watchingWorkers(whose);
    const deps = nodeEvoluDeps(folder, AGENT_A);
    await using first = await appAt(tables, { author: AGENT_A, owners }, deps);
    void first.evolu.loadQuery(anId());
    await expect(watch.stopped).rejects.toMatchObject({ errcode: 26 });

    // Act
    await using second = await appAt(tables, { author: AGENT_A, owners }, deps);
    const asked = second.evolu.loadQuery(anId()).then(() => "answered");
    const came = await Promise.race([asked, setTimeout(200, "let go")]);

    // Assert
    expect(came).toBe("let go");
  });
});
