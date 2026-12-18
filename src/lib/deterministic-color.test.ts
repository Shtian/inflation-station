import { describe, expect, it } from "vite-plus/test";
import {
  getDeterministicColorFromHue,
  getDeterministicColorFromText,
} from "./deterministic-color";

describe("getDeterministicColorFromText", () => {
  it("returns the same color values for the same text", () => {
    const first = getDeterministicColorFromText("Loan");
    const second = getDeterministicColorFromText("Loan");

    expect(first).toEqual(second);
  });

  it("normalizes whitespace and casing", () => {
    const first = getDeterministicColorFromText("  LOAN  ");
    const second = getDeterministicColorFromText("loan");

    expect(first).toEqual(second);
  });

  it("keeps saturation and lightness fixed inside a variation", () => {
    const loan = getDeterministicColorFromText("Loan");
    const rent = getDeterministicColorFromText("Rent");

    expect(loan.saturation).toBe(rent.saturation);
    expect(loan.lightness).toBe(rent.lightness);
  });

  it("supports typed variations with distinct profiles", () => {
    const vibrant = getDeterministicColorFromText("Loan", "vibrant");
    const muted = getDeterministicColorFromText("Loan", "muted");
    const mattePastel = getDeterministicColorFromText("Loan", "mattePastel");

    expect(vibrant.saturation).toBe(22);
    expect(vibrant.lightness).toBe(60);
    expect(vibrant.backgroundColor).toMatch(/^oklch\(/);
    expect(vibrant.backgroundColor).toContain("/ 1)");

    expect(muted.saturation).toBe(14);
    expect(muted.lightness).toBe(64);
    expect(muted.backgroundColor).toMatch(/^oklch\(/);
    expect(muted.backgroundColor).toContain("/ 1)");

    expect(mattePastel.saturation).toBe(8);
    expect(mattePastel.lightness).toBe(82);
    expect(mattePastel.backgroundColor).toMatch(/^oklch\(/);
    expect(mattePastel.backgroundColor).toContain("/ 1)");
  });

  it("keeps matte pastel contrast at or above WCAG AA in light and dark", () => {
    const mattePastel = getDeterministicColorFromText("Loan", "mattePastel");

    expect(mattePastel.lightContrastRatio).toBeGreaterThanOrEqual(7);
    expect(mattePastel.darkContrastRatio).toBeGreaterThanOrEqual(7);
  });

  it("solves an explicit light-theme foreground color instead of fixed dark token", () => {
    const mattePastel = getDeterministicColorFromText("Loan", "mattePastel");

    expect(mattePastel.lightTextColor).not.toBe("#111827");
  });
});

describe("getDeterministicColorFromHue", () => {
  it("builds the profile color around the given hue", () => {
    const color = getDeterministicColorFromHue(120);

    expect(color.hue).toBe(120);
    expect(color.saturation).toBe(14);
    expect(color.lightness).toBe(64);
    expect(color.backgroundColor).toBe("oklch(64% 0.14 120 / 1)");
    expect(color.borderColor).toBe("oklch(54% 0.14 120 / 1)");
  });

  it("matches the text color when given the hue the text hashes to", () => {
    expect(getDeterministicColorFromText("Loan").hue).toBe(43);
    expect(getDeterministicColorFromHue(43)).toEqual(
      getDeterministicColorFromText("Loan"),
    );
  });

  it("applies the requested variation profile", () => {
    const pastel = getDeterministicColorFromHue(200, "mattePastel");

    expect(pastel.backgroundColor).toBe("oklch(82% 0.08 200 / 1)");
    expect(pastel.lightContrastRatio).toBeGreaterThanOrEqual(7);
  });
});
