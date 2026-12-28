import type { Manifest, ManifestAt } from "#src/codeSmells/rules/manifests.ts";

type Held = Readonly<Record<Manifest["folder"], Manifest["json"]>>;

/** A package.json in each folder of `held`, by its path, read as a rule reads one; null where it isn't JSON. */
export const manifestsOf = (held: Held): ManifestAt => {
  const read = new Map(Object.entries(held).map(([folder, json]) => [folder, { folder, json }]));
  const at: ManifestAt = (folder) => read.get(folder) ?? null;
  return at;
};
