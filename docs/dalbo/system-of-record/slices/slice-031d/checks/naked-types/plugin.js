const refuse = (context, word) => (node) =>
  context.report({ node, message: `a naked ${word}: give it its brand` });

/** The same two by another name: `String`, and `ReturnType<typeof String>`, which bfg's raw-type finds too. */
const BY_NAME = new Map([
  ["String", "string"],
  ["Number", "number"],
]);

export default {
  meta: { name: "brands" },
  rules: {
    "no-naked-types": {
      create: (context) => ({
        TSStringKeyword: refuse(context, "string"),
        TSNumberKeyword: refuse(context, "number"),
        TSTypeReference: (node) => {
          if (node.typeName.type !== "Identifier") return;
          const [argument] = node.typeArguments?.params ?? [];
          const made =
            node.typeName.name === "ReturnType" && argument?.type === "TSTypeQuery"
              ? argument.exprName.name
              : node.typeName.name;
          const word = BY_NAME.get(made);
          if (word !== undefined) refuse(context, word)(node);
        },
      }),
    },
  },
};
