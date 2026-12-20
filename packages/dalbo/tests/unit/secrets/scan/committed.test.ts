import { describe, expect, it } from "vitest";
import { fileTextSchema } from "../../../../src/adapters/ports.ts";
import { type FilePorts, readAsCommitted } from "../../../../src/secrets/scan/committed.ts";
import type { FileRead } from "../../../../src/secrets/scan/ports.ts";
import { wsAt } from "../../../helpers/parts.ts";
import { pathOf } from "./fakeScan.ts";

/** A file read as git commits it: a link as its target's path, never followed (slice-024, A4). */

const read = (text: string): FileRead => ({ is: "read", text: fileTextSchema.parse(text) });

/** Ports where `a` is what `look` says, its text and its target given, each call counted. */
const portsOf = (look: Awaited<ReturnType<FilePorts["look"]>>, target: FileRead = read("x")) => {
  const asked: string[] = [];
  const files: FilePorts = {
    look: () => Promise.resolve(look),
    text: () => {
      asked.push("text");
      return Promise.resolve(read(wsAt("localhost:4000/")));
    },
    target: () => {
      asked.push("target");
      return Promise.resolve(target);
    },
  };
  return { files, asked };
};

describe("readAsCommitted (A4)", () => {
  it("reads a file's text", async () => {
    const { files, asked } = portsOf("file");
    expect(await readAsCommitted(files)(pathOf("a.md"))).toEqual(read(wsAt("localhost:4000/")));
    expect(asked).toEqual(["text"]);
  });

  it("reads a link as its target's path, never what it points to", async () => {
    const { files, asked } = portsOf("link", read("../elsewhere/secrets.env"));
    expect(await readAsCommitted(files)(pathOf("a.md"))).toEqual(read("../elsewhere/secrets.env"));
    expect(asked).toEqual(["target"]);
  });

  it("says a link whose path can't be read failed, as any file", async () => {
    const { files } = portsOf("link", { is: "failed" });
    expect(await readAsCommitted(files)(pathOf("a.md"))).toEqual({ is: "failed" });
  });

  it.each(["gone", "failed"] as const)("reads nothing when it's %s", async (look) => {
    const { files, asked } = portsOf(look);
    expect(await readAsCommitted(files)(pathOf("a.md"))).toEqual({ is: look });
    expect(asked).toEqual([]);
  });
});
