import type { z } from "zod";
import type {
  lineNumberSchema,
  TaggedInFile,
  TestFile,
  TestFileText,
  testTitleSchema,
  writtenTagSchema,
} from "#src/tags/tags.contract.ts";

/** A feature, as far as the tags look at it, and what reads it: apart from the tags' own contract, by slice-062d. */

interface GherkinLocation {
  readonly line: z.input<typeof lineNumberSchema>;
}
/** A node of a feature, as far as this looks: what quickpickle's `parseGherkin` gives fits it. Each name and line is read by its schema. */
export interface GherkinNode {
  /** Its title, empty where it has none. */
  readonly name: z.input<typeof testTitleSchema>;
  readonly location: GherkinLocation;
  readonly tags: readonly {
    readonly name: z.input<typeof writtenTagSchema>;
    readonly location: GherkinLocation;
  }[];
}
export interface GherkinScenario extends GherkinNode {
  readonly examples: readonly GherkinNode[];
}
export interface GherkinRule extends GherkinNode {
  readonly children: readonly { readonly scenario?: GherkinScenario }[];
}
export interface GherkinFeature extends GherkinNode {
  readonly children: readonly {
    readonly scenario?: GherkinScenario;
    readonly rule?: GherkinRule;
  }[];
}
/** quickpickle's, handed in by `dalbo`, since the preset hasn't it; it throws where a feature doesn't parse. */
export type ParseGherkin = (text: TestFileText) => { readonly feature?: GherkinFeature };
export type TaggedInFeature = (
  file: TestFile,
  text: TestFileText,
  parse: ParseGherkin,
) => TaggedInFile;
