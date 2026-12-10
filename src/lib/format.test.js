import { describe, expect, it } from "vitest";
import { formatResult, prettyExpr, rawResult } from "./format";

describe("formatResult", () => {
  it("shows nothing for empty values and 0 for zero", () => {
    expect(formatResult(null)).toBe("");
    expect(formatResult(undefined)).toBe("");
    expect(formatResult(0)).toBe("0");
  });

  it("adds thousands separators and keeps up to 12 decimals", () => {
    expect(formatResult(1234567.891)).toBe("1,234,567.891");
    expect(formatResult(2.33333333333)).toBe("2.33333333333");
    expect(formatResult(-1024)).toBe("-1,024");
  });

  it("uses exponent form for very big and very small numbers", () => {
    expect(formatResult(1e22)).toBe("1e22");
    expect(formatResult(1.234e-12)).toBe("1.234e-12");
    expect(formatResult(-2.5e20)).toBe("-2.5e20");
  });

  it("keeps all 12 significant digits in exponent form (it used to round 9.9999999998e21 up to 1e22)", () => {
    expect(formatResult(9.9999999998e21)).toBe("9.9999999998e21");
    expect(formatResult(1.23456789012e18)).toBe("1.23456789012e18");
    expect(formatResult(-9.9999999998e21)).toBe("-9.9999999998e21");
  });
});

describe("rawResult", () => {
  it("returns plain text without separators, 12 significant digits", () => {
    expect(rawResult(1234567.891)).toBe("1234567.891");
    expect(rawResult(0.1 + 0.2)).toBe("0.3");
  });
});

describe("prettyExpr", () => {
  it("shows friendly symbols", () => {
    expect(prettyExpr("12*(3+4)/7")).toBe("12×(3+4)÷7");
    expect(prettyExpr("sqrt(16)")).toBe("√(16)");
    expect(prettyExpr("-5+3")).toBe("−5+3");
  });
});
