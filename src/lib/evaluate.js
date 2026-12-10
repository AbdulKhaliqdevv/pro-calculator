/**
 * Safe expression evaluator. Replaces eval() with a tokenizer + recursive-descent parser.
 *
 * Supports: + - × ÷ * / ^ ( ) ! %  implicit multiplication (2π, 3(4+1), 2sin(30)),
 * functions sin cos tan asin acos atan ln log sqrt cbrt abs exp, constants π e Ans.
 * Unclosed parentheses at the end are closed automatically (so live preview works while typing).
 *
 * Grammar (lowest to highest precedence):
 *   expr    := term (('+' | '-') term)*
 *   term    := unary (('*' | '/') unary | implicit unary)*
 *   unary   := ('-' | '+') unary | power
 *   power   := postfix ('^' unary)?          right-associative, so -2^2 = -4 and 2^-1 = 0.5
 *   postfix := primary ('!' | '%')*
 *   primary := number | const | func '(' expr ')' | '(' expr ')'
 */

export class CalcError extends Error {}

const TRIG = new Set(["sin", "cos", "tan", "asin", "acos", "atan"]);
const FUNCS = new Set([...TRIG, "ln", "log", "sqrt", "cbrt", "abs", "exp"]);
const CONSTS = new Set(["pi", "e", "ans"]);

/* ---------------- Tokenizer ---------------- */
function tokenize(src) {
  const s = src.replace(/\s+/g, "");
  const tokens = [];
  let i = 0;
  while (i < s.length) {
    const rest = s.slice(i);
    const num = rest.match(/^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i);
    if (num) {
      tokens.push({ type: "num", value: parseFloat(num[0]) });
      i += num[0].length;
      continue;
    }
    const c = s[i];
    if (c === "π") {
      tokens.push({ type: "id", value: "pi" });
      i++;
      continue;
    }
    if (c === "√") {
      tokens.push({ type: "id", value: "sqrt" });
      i++;
      continue;
    }
    const id = rest.match(/^[a-z]+/i);
    if (id) {
      tokens.push({ type: "id", value: id[0].toLowerCase() });
      i += id[0].length;
      continue;
    }
    const opMap = { "×": "*", "÷": "/", "−": "-", "–": "-" };
    const op = opMap[c] ?? c;
    if ("+-*/^()!%".includes(op)) {
      tokens.push({ type: "op", value: op });
      i++;
      continue;
    }
    throw new CalcError("Invalid expression");
  }
  return tokens;
}

/* ---------------- Parser (builds an AST) ---------------- */
function parse(tokens) {
  let p = 0;
  const peek = () => tokens[p];
  const next = () => tokens[p++];
  const isOp = (t, v) => t && t.type === "op" && t.value === v;
  const startsOperand = (t) => t && (t.type === "num" || t.type === "id" || isOp(t, "("));

  function expr() {
    let left = term();
    while (isOp(peek(), "+") || isOp(peek(), "-")) {
      const op = next().value;
      left = { type: "bin", op, left, right: term() };
    }
    return left;
  }
  function term() {
    let left = unary();
    for (;;) {
      const t = peek();
      if (isOp(t, "*") || isOp(t, "/")) {
        next();
        left = { type: "bin", op: t.value, left, right: unary() };
      } else if (startsOperand(t)) {
        left = { type: "bin", op: "*", left, right: unary() }; // implicit multiplication
      } else break;
    }
    return left;
  }
  function unary() {
    if (isOp(peek(), "-")) {
      next();
      return { type: "neg", arg: unary() };
    }
    if (isOp(peek(), "+")) {
      next();
      return unary();
    }
    return power();
  }
  function power() {
    const base = postfix();
    if (isOp(peek(), "^")) {
      next();
      return { type: "pow", base, exp: unary() };
    }
    return base;
  }
  function postfix() {
    let node = primary();
    for (;;) {
      if (isOp(peek(), "!")) {
        next();
        node = { type: "fact", arg: node };
      } else if (isOp(peek(), "%")) {
        next();
        node = { type: "pct", arg: node };
      } else break;
    }
    return node;
  }
  function closeParen() {
    if (isOp(peek(), ")")) next();
    else if (p < tokens.length) throw new CalcError("Invalid expression");
    // else: end of input, auto-close
  }
  function primary() {
    const t = next();
    if (!t) throw new CalcError("Invalid expression");
    if (t.type === "num") return { type: "num", value: t.value };
    if (isOp(t, "(")) {
      const inner = expr();
      closeParen();
      return inner;
    }
    if (t.type === "id") {
      if (FUNCS.has(t.value)) {
        if (!isOp(peek(), "(")) throw new CalcError("Invalid expression");
        next();
        const arg = expr();
        closeParen();
        return { type: "call", name: t.value, arg };
      }
      if (CONSTS.has(t.value)) return { type: "const", name: t.value };
    }
    throw new CalcError("Invalid expression");
  }

  const tree = expr();
  if (p < tokens.length) throw new CalcError("Invalid expression");
  return tree;
}

/* ---------------- Evaluation ---------------- */
const DEG = Math.PI / 180;
const clean = (v) => Number(v.toPrecision(12)); // hides float noise: 0.1 + 0.2 -> 0.3

function factorial(n) {
  if (!Number.isInteger(n) || n < 0) throw new CalcError("Factorial needs a whole number ≥ 0");
  if (n > 170) throw new CalcError("Number too large");
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

function callFn(name, x, angle) {
  const toRad = (v) => (angle === "deg" ? v * DEG : v);
  const fromRad = (v) => (angle === "deg" ? v / DEG : v);
  switch (name) {
    case "sin":
      return Math.sin(toRad(x));
    case "cos":
      return Math.cos(toRad(x));
    case "tan":
      if (angle === "deg" && Math.abs(x % 180) === 90) throw new CalcError("Undefined");
      return Math.tan(toRad(x));
    case "asin":
      if (x < -1 || x > 1) throw new CalcError("Invalid input");
      return fromRad(Math.asin(x));
    case "acos":
      if (x < -1 || x > 1) throw new CalcError("Invalid input");
      return fromRad(Math.acos(x));
    case "atan":
      return fromRad(Math.atan(x));
    case "ln":
      if (x <= 0) throw new CalcError("Invalid input");
      return Math.log(x);
    case "log":
      if (x <= 0) throw new CalcError("Invalid input");
      return Math.log10(x);
    case "sqrt":
      if (x < 0) throw new CalcError("Invalid input");
      return Math.sqrt(x);
    case "cbrt":
      return Math.cbrt(x);
    case "abs":
      return Math.abs(x);
    case "exp":
      return Math.exp(x);
    default:
      throw new CalcError("Invalid expression");
  }
}

function run(node, ctx) {
  switch (node.type) {
    case "num":
      return node.value;
    case "const":
      return node.name === "pi" ? Math.PI : node.name === "e" ? Math.E : ctx.ans;
    case "neg":
      return -run(node.arg, ctx);
    case "pct":
      return run(node.arg, ctx) / 100;
    case "fact":
      return factorial(run(node.arg, ctx));
    case "pow": {
      const r = Math.pow(run(node.base, ctx), run(node.exp, ctx));
      if (Number.isNaN(r)) throw new CalcError("Invalid input");
      return r;
    }
    case "call": {
      const v = callFn(node.name, run(node.arg, ctx), ctx.angle);
      // sin(180°) is exactly 0, not 1.2e-16
      return TRIG.has(node.name) && Math.abs(v) < 1e-12 ? 0 : v;
    }
    case "bin": {
      const l = run(node.left, ctx);
      // "200 + 10%" means 200 + 10% of 200, like a handheld calculator
      if ((node.op === "+" || node.op === "-") && node.right.type === "pct") {
        const portion = (l * run(node.right.arg, ctx)) / 100;
        return node.op === "+" ? l + portion : l - portion;
      }
      const r = run(node.right, ctx);
      if (node.op === "+") return l + r;
      if (node.op === "-") return l - r;
      if (node.op === "*") return l * r;
      if (r === 0) throw new CalcError("Cannot divide by zero");
      return l / r;
    }
    default:
      throw new CalcError("Invalid expression");
  }
}

/**
 * @param {string} source expression, e.g. "2×(3+4)^2"
 * @param {{angle?: "deg"|"rad", ans?: number}} [options]
 * @returns {number}
 */
export function evaluate(source, { angle = "deg", ans = 0 } = {}) {
  if (!source || !source.trim()) throw new CalcError("Empty expression");
  const value = run(parse(tokenize(source)), { angle, ans });
  if (!Number.isFinite(value)) throw new CalcError("Math error");
  return clean(value);
}

/** Like evaluate(), but returns null instead of throwing (used for the live preview). */
export function tryEvaluate(source, options) {
  try {
    return evaluate(source, options);
  } catch {
    return null;
  }
}
