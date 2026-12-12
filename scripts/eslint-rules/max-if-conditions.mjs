/**
 * `local/max-if-conditions` — an `if` whose test chains more than `max` (default 2) conditions
 * with `&&` / `||` must name the condition first:
 *
 *   // ✗ if (has("datetime") && (has("date") || has("time"))) …
 *   // ✓ const mixesDatetimeWithDateOrTime = has("datetime") && (has("date") || has("time"));
 *   //   if (mixesDatetimeWithDateOrTime) …
 *
 * Operands are counted through parentheses and `!`, so `!(a && b) && c` is three conditions.
 * `??` is a fallback, not a condition, so it counts as a single operand.
 */

const LOGICAL_OPERATORS = new Set(["&&", "||"]);

/** How many leaf conditions an `&&`/`||` expression combines. */
function countConditions(node) {
  if (node.type === "LogicalExpression" && LOGICAL_OPERATORS.has(node.operator)) {
    return countConditions(node.left) + countConditions(node.right);
  }
  if (node.type === "UnaryExpression" && node.operator === "!") {
    return countConditions(node.argument);
  }
  return 1;
}

export const maxIfConditions = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Require an `if` test with more than `max` `&&`/`||` conditions to be named as a boolean first",
    },
    schema: [{
      type: "object",
      properties: {
        max: {
          type: "integer",
          minimum: 1,
        },
      },
      additionalProperties: false,
    }],
    messages: {
      tooMany:
        "This `if` combines {{count}} conditions (max {{max}}). Assign the condition to a descriptively named boolean and test that instead.",
    },
  },
  create(context) {
    const max = context.options[0]?.max ?? 2;
    return {
      IfStatement(node) {
        const count = countConditions(node.test);
        if (count > max) {
          context.report({
            node: node.test,
            messageId: "tooMany",
            data: {
              count,
              max,
            },
          });
        }
      },
    };
  },
};

/** Flat-config plugin object for the repo's local rules. */
export const localRules = {
  rules: {
    "max-if-conditions": maxIfConditions,
  },
};
