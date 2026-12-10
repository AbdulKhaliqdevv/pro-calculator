/** Number -> text for the big result line, e.g. 1234567.891 -> "1,234,567.891" */
export function formatResult(n) {
  if (n === null || n === undefined) return "";
  if (n === 0) return "0";
  const abs = Math.abs(n);
  if (abs >= 1e15 || abs < 1e-9) {
    // 11 decimals = 12 significant digits, the same precision the evaluator keeps (8 rounded 9.9999999998e21 up to 1e22)
    return n.toExponential(11).replace(/\.?0+e/, "e").replace("e+", "e");
  }
  return n.toLocaleString("en-US", { maximumFractionDigits: 12 });
}

/** Number -> plain text that can go back into an expression (no separators). */
export function rawResult(n) {
  return String(Number(n.toPrecision(12)));
}

/** Show friendly symbols in the expression line. */
export function prettyExpr(s) {
  return s
    .replace(/\*/g, "×")
    .replace(/\//g, "÷")
    .replace(/(?<=[\d)πe!%])-|^-/g, "−")
    .replace(/sqrt\(/g, "√(")
    .replace(/\bpi\b/g, "π");
}
