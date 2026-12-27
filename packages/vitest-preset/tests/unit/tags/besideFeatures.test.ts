import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { tempFolder } from "#src/inTests/tempFolders.ts";
import { featureTagsBeside, tagsOfPackage } from "#src/tags/ofRun.ts";
import { FEATURE, parseTo } from "#tests/helpers/tagged.ts";

/** The tags of a package's own features, for a run that has its tests too (src/tags/ofRun.ts; slice-023h). */

describe("a package's own features beside its tests", () => {
  it("add the tags its run hasn't, each once", () => {
    // Arrange: in a folder of its own, since what's beside a package is read too.
    const root = join(tempFolder("dalbo-tags-"), "packages", "one");
    mkdirSync(join(root, "tests", "features"), { recursive: true });
    writeFileSync(join(root, "tests", "features", "one.feature"), "Feature: one");
    const parse = parseTo(FEATURE);

    // Act
    const beside = featureTagsBeside(root, parse).map(({ name }) => name);

    // Assert
    const had = tagsOfPackage(root).map(({ name }) => name);
    expect(beside).toStrictEqual(["command:label", "slice:012d", "test-id:AB-01", "test-id:AB-02"]);
    expect(had).toContain("test-type:unit");
  });
});
