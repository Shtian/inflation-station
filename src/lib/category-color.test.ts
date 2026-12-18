import { describe, expect, it } from "vite-plus/test";
import { categoryColorHueSchema, getCategoryColor } from "./category-color";

describe("getCategoryColor", () => {
  it("returns a fixed neutral color for uncategorized", () => {
    const first = getCategoryColor("Ukategorisert");
    const second = getCategoryColor("  ukategorisert ");

    expect(first).toEqual(second);
    expect(first.backgroundColor).toBe("oklch(72% 0 0)");
    expect(first.borderColor).toBe("oklch(58% 0 0)");
    expect(first.lightTextColor).toBe("#161616");
    expect(first.darkTextColor).toBe("#f5f5f5");
  });

  it("keeps the neutral fallback for uncategorized even with a hue override", () => {
    expect(getCategoryColor("Ukategorisert", 120).backgroundColor).toBe(
      "oklch(72% 0 0)",
    );
  });

  it("uses the muted name-derived palette for regular categories", () => {
    const color = getCategoryColor("Loan");

    expect(color.backgroundColor).toBe("oklch(64% 0.14 43 / 1)");
    expect(color.borderColor).toBe("oklch(54% 0.14 43 / 1)");
  });

  it("uses the hue override instead of the name hash", () => {
    const color = getCategoryColor("Loan", 120);

    expect(color.backgroundColor).toBe("oklch(64% 0.14 120 / 1)");
    expect(color.borderColor).toBe("oklch(54% 0.14 120 / 1)");
  });

  it("falls back to the name hash when the override is null", () => {
    expect(getCategoryColor("Loan", null).backgroundColor).toBe(
      "oklch(64% 0.14 43 / 1)",
    );
  });
});

describe("categoryColorHueSchema", () => {
  it("accepts integer hues from 0 to 359", () => {
    expect(categoryColorHueSchema.safeParse(0).success).toBe(true);
    expect(categoryColorHueSchema.safeParse(359).success).toBe(true);
  });

  it("rejects out-of-range and fractional hues", () => {
    expect(categoryColorHueSchema.safeParse(360).success).toBe(false);
    expect(categoryColorHueSchema.safeParse(-1).success).toBe(false);
    expect(categoryColorHueSchema.safeParse(12.5).success).toBe(false);
  });
});
