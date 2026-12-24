/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
const seen = {
  slice: "slice-038a",
  places: [{ line: null, place: "joined", standing: "after-work" }],
  notKnown: null,
  fromParts: false,
  endedWithParent: null,
  stored: "building",
  toSign: ["joined"],
  partsUnfinished: [],
  disagree: false,
};
export const EXAMPLES = {
  sliceSeenSchema: {
    takes: [seen, { ...seen, places: [], stored: null, toSign: [] }],
    refuses: [{ ...seen, places: [{ line: null, place: "joined", standing: "nearly" }] }],
  },
};
