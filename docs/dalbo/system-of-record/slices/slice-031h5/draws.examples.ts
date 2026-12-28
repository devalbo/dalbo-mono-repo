/** What each schema of the contract beside this takes and refuses. */
const RECORDED = { is: "recorded", many: 1944, since: "2026-12-23T00:00:00.000Z" };
const GUESSED = { is: "guess", tillKept: "how difficult a slice is" };
const drawn = (how: object) => ({ how, from: RECORDED });

export const EXAMPLES = {
  manySchema: { takes: [0], refuses: [-1] },
  shareSchema: { takes: [0, 0.44, 1], refuses: [-0.1, 1.1] },
  timesSchema: { takes: [0.5], refuses: [0] },
  drawnFromSchema: {
    takes: [RECORDED, GUESSED],
    refuses: [{ ...RECORDED, many: 0 }, { is: "guess" }],
  },
  drawnCountSchema: {
    takes: [drawn({ by: "fixed", value: 21 }), drawn({ by: "recorded", values: [0, 4] })],
    refuses: [21, drawn({ by: "recorded", values: [] }), { how: { by: "fixed", value: 21 } }],
  },
  drawnMsSchema: {
    takes: [drawn({ by: "evenly", from: 0, to: 9000 })],
    refuses: [drawn({ by: "evenly", from: 0 })],
  },
  drawnChanceSchema: {
    takes: [drawn({ by: "fixed", value: 0.3 }), drawn({ by: "counts", happened: 60, outOf: 197 })],
    refuses: [
      0.3,
      drawn({ by: "fixed", value: 30 }),
      drawn({ by: "counts", happened: 5, outOf: 4 }),
    ],
  },
  drawnTimesSchema: {
    takes: [drawn({ by: "spread", twoInThree: 1.2 })],
    refuses: [drawn({ by: "spread", twoInThree: 0.5 })],
  },
};
