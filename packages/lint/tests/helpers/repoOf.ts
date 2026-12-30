import type { PortsAt } from "dalbo-limits";
import { fileTextSchema, repoPathSchema } from "dalbo-limits";
import type { Files } from "#tests/helpers/written.ts";

/** A repo stood in: its files, each path with its text, or null for one listed and then gone; or a git that can't list. */
export const repoOf =
  (files: Files, git: "lists" | "can't" = "lists"): PortsAt =>
  () => {
    const texts = new Map(Object.entries(files));
    return {
      readText: (path) => fileTextSchema.nullable().parse(texts.get(path) ?? null),
      listPaths: () =>
        Promise.resolve(
          git === "can't" ? null : [...texts.keys()].map((path) => repoPathSchema.parse(path)),
        ),
    };
  };
