import type { PortsAt } from "dalbo-limits";
import { fileTextSchema, repoPathSchema } from "dalbo-limits";
import { z } from "zod";

/** A repo stood in: its files, each path with its text, or null for one listed and then gone; or a git that can't list. */
export const repoOf =
  (files: unknown, git: "lists" | "can't" = "lists"): PortsAt =>
  () => {
    const texts = new Map(Object.entries(z.looseObject({}).parse(files)));
    return {
      readText: (path) => fileTextSchema.nullable().parse(texts.get(path) ?? null),
      listPaths: () =>
        git === "can't" ? null : [...texts.keys()].map((path) => repoPathSchema.parse(path)),
    };
  };
