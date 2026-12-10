import { describe, expect, it } from "vitest";
import { CalcError, evaluate, tryEvaluate } from "./evaluate";

describe("basic arithmetic", () => {
  it("follows operator precedence", () => {
    expect(evaluate("2+3×4")).toBe(14);
    expect(evaluate("(2+3)×4")).toBe(20);
    expect(evaluate("10−4−3")).toBe(3);
    expect(evaluate("100÷5÷2")).toBe(10);
  });
  it("accepts both ASCII and display symbols", () => {
    expect(evaluate("6*7")).toBe(42);
    expect(evaluate("6×7")).toBe(42);
    expect(evaluate("8/2")).toBe(4);
    expect(evaluate("8÷2")).toBe(4);
    expect(evaluate("5-2")).toBe(3);
    expect(evaluate("5−2")).toBe(3);
  });
  it("removes floating point noise", () => {
    expect(evaluate("0.1+0.2")).toBe(0.3);
    expect(evaluate("1.1×3")).toBe(3.3);
  });
  it("handles unary minus and powers", () => {
    expect(evaluate("−5+2")).toBe(-3);
    expect(evaluate("2×−3")).toBe(-6);
    expect(evaluate("−2^2")).toBe(-4);
    expect(evaluate("2^−1")).toBe(0.5);
    expect(evaluate("2^3^2")).toBe(512);
  });
  it("supports decimals and exponent notation", () => {
    expect(evaluate(".5+.5")).toBe(1);
    expect(evaluate("1e3+1")).toBe(1001);
  });
});

describe("parentheses and implicit multiplication", () => {
  it("auto-closes missing parentheses", () => {
    expect(evaluate("2×(3+4")).toBe(14);
    expect(evaluate("sqrt(16")).toBe(4);
  });
  it("multiplies implicitly", () => {
    expect(evaluate("2(3+1)")).toBe(8);
    expect(evaluate("(1+1)(2+2)")).toBe(8);
    expect(evaluate("2π")).toBeCloseTo(6.28318530718, 10);
  });
});

describe("percent and factorial", () => {
  it("treats a lone percent as /100", () => {
    expect(evaluate("50%")).toBe(0.5);
    expect(evaluate("200×10%")).toBe(20);
  });
  it("treats + and − percent as a share of the left side", () => {
    expect(evaluate("200+10%")).toBe(220);
    expect(evaluate("200−25%")).toBe(150);
  });
  it("computes factorials", () => {
    expect(evaluate("5!")).toBe(120);
    expect(evaluate("0!")).toBe(1);
    expect(() => evaluate("2.5!")).toThrow(CalcError);
    expect(() => evaluate("171!")).toThrow(CalcError);
  });
});

describe("functions and constants", () => {
  it("handles trig in degrees (default) with clean results", () => {
    expect(evaluate("sin(30)")).toBe(0.5);
    expect(evaluate("cos(60)")).toBe(0.5);
    expect(evaluate("sin(180)")).toBe(0);
    expect(evaluate("tan(45)")).toBe(1);
    expect(evaluate("asin(1)")).toBe(90);
  });
  it("handles trig in radians", () => {
    expect(evaluate("sin(π÷2)", { angle: "rad" })).toBe(1);
    expect(evaluate("acos(1)", { angle: "rad" })).toBe(0);
  });
  it("handles logs, roots and exp", () => {
    expect(evaluate("log(1000)")).toBe(3);
    expect(evaluate("ln(e)")).toBe(1);
    expect(evaluate("sqrt(144)")).toBe(12);
    expect(evaluate("√(81)")).toBe(9);
    expect(evaluate("cbrt(27)")).toBe(3);
    expect(evaluate("abs(−7)")).toBe(7);
    expect(evaluate("exp(0)")).toBe(1);
  });
  it("uses Ans", () => {
    expect(evaluate("Ans×2", { ans: 21 })).toBe(42);
  });
});

describe("errors", () => {
  it("rejects division by zero", () => {
    expect(() => evaluate("5÷0")).toThrow("Cannot divide by zero");
    expect(() => evaluate("1÷(2−2)")).toThrow(CalcError);
  });
  it("rejects invalid math", () => {
    expect(() => evaluate("sqrt(−1)")).toThrow(CalcError);
    expect(() => evaluate("ln(0)")).toThrow(CalcError);
    expect(() => evaluate("asin(2)")).toThrow(CalcError);
    expect(() => evaluate("tan(90)")).toThrow(CalcError);
    expect(() => evaluate("(−8)^0.5")).toThrow(CalcError);
  });
  it("rejects malformed input", () => {
    expect(() => evaluate("")).toThrow(CalcError);
    expect(() => evaluate("2+")).toThrow(CalcError);
    expect(() => evaluate("2++×3")).toThrow(CalcError);
    expect(() => evaluate("(2+3))")).toThrow(CalcError);
    expect(() => evaluate("foo(2)")).toThrow(CalcError);
    expect(() => evaluate("2 $ 3")).toThrow(CalcError);
  });
  it("never executes code (no eval)", () => {
    expect(() => evaluate("alert(1)")).toThrow(CalcError);
    expect(() => evaluate("constructor")).toThrow(CalcError);
    expect(() => evaluate("process.exit()")).toThrow(CalcError);
  });
  it("tryEvaluate returns null instead of throwing", () => {
    expect(tryEvaluate("2+")).toBeNull();
    expect(tryEvaluate("2+2")).toBe(4);
  });
});
