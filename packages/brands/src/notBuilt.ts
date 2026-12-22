/**
 * What a contract's stub throws until the builder writes its body in place: the design gives each exposed function
 * where it will be, typed, so a step or a test written against the contract compiles, runs, and fails by this alone.
 * None is left at a landing.
 */
export class NotBuilt extends Error {
  constructor(what: string) {
    super(`not built yet: ${what}`);
    this.name = "NotBuilt";
  }
}

/** A stub's body. */
export const notBuilt = (what: string): never => {
  throw new NotBuilt(what);
};
