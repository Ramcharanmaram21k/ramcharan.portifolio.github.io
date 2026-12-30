export const report = [
  ["Revenue", 84, 105],
  ["Cost of sales", 51, 60],
  ["Gross profit", 33, 45],
  ["Operating expenses", 19, 23],
  ["Operating income", 14, 22],
  ["Net income", 10, 16],
];
// Match the entire request. A metric appearing inside a different question
// (e.g. revenue per employee) is insufficient evidence for an answer.
export function answer(input) {
  const q = input
    .trim()
    .toLowerCase()
    .replace(/[?.]+$/, "")
    .replace(/\s+/g, " ")
    .replace(/\bfy\s*(202[45])\b/g, "$1");
  const lookup = q.replace(/^what (?:was|is|were) (?:the )?/, "");
  for (const [index, [metric, a, b]] of report.entries()) {
    const key = metric.toLowerCase();
    const match = lookup.match(
      new RegExp("^" + key + "(?: (?:(?:in|for) )?(202[45]))?$"),
    );
    if (match) {
      const year = match[1] || "2025";
      return {
        index,
        text:
          metric + " was $" + (year === "2024" ? a : b) + "M in " + year + ".",
      };
    }
    const both = new RegExp(
      "^(?:compare )?" +
        key +
        "(?: (?:for|in|from))? (202[45]) (?:and|vs|to|versus) (202[45])$",
    ).exec(lookup);
    if ((both && both[1] !== both[2]) || lookup === key + " for both years")
      return {
        index,
        text: metric + " was $" + a + "M in 2024 and $" + b + "M in 2025.",
      };
    if (
      [
        key + " growth",
        "compare " + key,
        "growth in " + key,
        "how much did " + key + " grow",
        key + " growth from 2024 to 2025",
      ].includes(lookup)
    )
      return {
        index,
        text:
          metric +
          " grew by $" +
          (b - a) +
          "M (" +
          (((b - a) * 100) / a).toFixed(1) +
          "%) from 2024 to 2025.",
      };
  }
  return null;
}
