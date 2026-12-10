import { describe, expect, it } from "vitest";
import { calculatorReducer, initialState } from "./calculatorReducer";

/** Run a list of actions through the reducer. */
const run = (...actions) => actions.reduce(calculatorReducer, initialState);
const digits = (s) => [...s].map((value) => ({ type: "DIGIT", value }));
const op = (value) => ({ type: "OPERATOR", value });
const eq = { type: "EQUALS" };

describe("typing", () => {
  it("builds an expression and calculates it", () => {
    const s = run(...digits("12"), op("×"), ...digits("3"), op("+"), ...digits("4"), eq);
    expect(s.result).toBe(40);
    expect(s.done).toBe(true);
    expect(s.history).toHaveLength(1);
    expect(s.history[0].expr).toBe("12×3+4");
  });
  it("does not allow 007 or two decimal points", () => {
    expect(run(...digits("007")).expr).toBe("7");
    expect(run(...digits("1.2.3")).expr).toBe("1.23");
    expect(run(...digits(".5")).expr).toBe("0.5");
  });
  it("replaces a repeated operator but keeps a negative sign after × ÷", () => {
    expect(run(...digits("5"), op("+"), op("×")).expr).toBe("5×");
    expect(run(...digits("5"), op("×"), op("−")).expr).toBe("5×−");
    expect(run(op("×")).expr).toBe("");
    expect(run(op("−")).expr).toBe("−");
  });
});

describe("after equals", () => {
  const done = run(...digits("6"), op("×"), ...digits("7"), eq);
  it("continues from the result when an operator is pressed", () => {
    expect(calculatorReducer(done, op("+")).expr).toBe("42+");
  });
  it("starts fresh when a digit is pressed", () => {
    expect(calculatorReducer(done, { type: "DIGIT", value: "9" }).expr).toBe("9");
  });
  it("supports Ans", () => {
    const s = [{ type: "APPEND", value: "Ans" }, op("×"), ...digits("2"), eq].reduce(calculatorReducer, done);
    expect(s.result).toBe(84);
  });
});

describe("errors", () => {
  it("shows an error but keeps the expression so it can be fixed", () => {
    const s = run(...digits("5"), op("÷"), ...digits("0"), eq);
    expect(s.error).toBe("Cannot divide by zero");
    expect(s.expr).toBe("5÷0");
    const fixed = calculatorReducer(calculatorReducer(s, { type: "BACKSPACE" }), { type: "DIGIT", value: "5" });
    expect(fixed.error).toBeNull();
    expect(fixed.expr).toBe("5÷5");
  });
  it("does not add failed calculations to history", () => {
    expect(run(...digits("5"), op("÷"), ...digits("0"), eq).history).toHaveLength(0);
  });
});

describe("editing", () => {
  it("backspace removes a whole function token", () => {
    const s = run({ type: "APPEND", value: "sin(" }, ...digits("3"), { type: "BACKSPACE" }, { type: "BACKSPACE" });
    expect(s.expr).toBe("");
  });
  it("toggles the sign of the last number", () => {
    const s = run(...digits("5"), op("+"), ...digits("3"), { type: "TOGGLE_SIGN" });
    expect(s.expr).toBe("5+(−3");
    expect(calculatorReducer(s, { type: "TOGGLE_SIGN" }).expr).toBe("5+3");
    const r = run(...digits("5"), eq);
    expect(calculatorReducer(r, { type: "TOGGLE_SIGN" }).expr).toBe("(−5");
  });
  it("only accepts ! and % after a number", () => {
    expect(run({ type: "POSTFIX", value: "!" }).expr).toBe("");
    expect(run(...digits("5"), { type: "POSTFIX", value: "!" }).expr).toBe("5!");
  });
});

describe("memory and angle", () => {
  it("adds, subtracts, recalls and clears memory", () => {
    let s = run(...digits("10"), { type: "MEMORY", op: "M+" });
    expect(s.memory).toBe(10);
    s = [...digits("4"), { type: "MEMORY", op: "M-" }].reduce(calculatorReducer, { ...s, expr: "" });
    expect(s.memory).toBe(6);
    s = calculatorReducer({ ...s, expr: "" }, { type: "MEMORY", op: "MR" });
    expect(s.expr).toBe("6");
    expect(calculatorReducer(s, { type: "MEMORY", op: "MC" }).memory).toBe(0);
  });
  it("uses the selected angle mode", () => {
    const rad = calculatorReducer(initialState, { type: "SET_ANGLE", value: "rad" });
    const s = [{ type: "APPEND", value: "cos(" }, { type: "APPEND", value: "π" }, eq].reduce(calculatorReducer, rad);
    expect(s.result).toBe(-1);
  });
});

describe("history", () => {
  it("is capped at 50 items and can be cleared and reloaded", () => {
    let s = initialState;
    for (let i = 0; i < 60; i++) s = [...digits(String(i % 9)), eq].reduce(calculatorReducer, { ...s, expr: "", done: false });
    expect(s.history).toHaveLength(50);
    expect(calculatorReducer(s, { type: "CLEAR_HISTORY" }).history).toHaveLength(0);
    expect(calculatorReducer(s, { type: "LOAD", expr: "2+2" }).expr).toBe("2+2");
  });
});
