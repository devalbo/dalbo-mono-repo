import type { CodemodAsked } from "#src/codemod.contract.ts";
import { awaitAlone } from "#src/sweeps/awaitAlone/awaitAlone.ts";
import { expectResolves } from "./expectResolves.ts";
import { requiredParameter } from "#src/sweeps/requiredParameter/requiredParameter.ts";
import { strictEqual } from "./strictEqual.ts";
import type { Sweep } from "./sweep.ts";

/** What each codemod does. */
export const sweepOf = (asked: CodemodAsked): Sweep => {
  switch (asked.codemod) {
    case "strict-equal":
      return strictEqual;
    case "expect-resolves":
      return expectResolves;
    case "await-alone":
      return awaitAlone(asked);
    case "required-parameter":
      return requiredParameter;
  }
};
