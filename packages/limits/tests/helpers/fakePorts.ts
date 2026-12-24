import { fileTextSchema } from "../../src/ports.ts";
import type { Ports, PortsAt } from "../../src/ports.ts";
import { repoPathSchema } from "../../src/report.ts";
import type { FolderPath, RepoPath } from "../../src/report.ts";

/**
 * A repo for the checks' unit tests: its files by path, each with its text, as git would list
 * them; or git unable to list them. Nothing here runs git or touches a disk.
 */
export const fakePorts = (
  files: object,
  listed: "git lists them" | "git can't" = "git lists them",
): Ports => {
  const texts = new Map<unknown, unknown>(Object.entries(files));
  return {
    readText: (path) => fileTextSchema.nullable().parse(texts.get(path) ?? null),
    listPaths: () =>
      listed === "git can't" ? null : Object.keys(files).map((path) => repoPathSchema.parse(path)),
  };
};

/** The ports at any root, each root asked for kept in `asked`. */
export const fakePortsAt =
  (ports: Ports, asked: FolderPath[] = []): PortsAt =>
  (root) => {
    asked.push(root);
    return ports;
  };

/** Paths, branded as git lists them. */
export const pathsOf = (...paths: readonly unknown[]): readonly RepoPath[] =>
  paths.map((path) => repoPathSchema.parse(path));
