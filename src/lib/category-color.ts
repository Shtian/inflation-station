import { z } from "zod";
import {
  getDeterministicColorFromHue,
  getDeterministicColorFromText,
} from "./deterministic-color";

export const UNCATEGORIZED_CATEGORY_NAME = "Ukategorisert";

export const categoryColorHueSchema = z.number().int().min(0).max(359);

/** Hue overrides keyed by category name; a category without one is absent. */
export type CategoryColorHues = Record<string, number>;

const UNCATEGORIZED_COLOR = {
  backgroundColor: "oklch(72% 0 0)",
  borderColor: "oklch(58% 0 0)",
  lightTextColor: "#161616",
  darkTextColor: "#f5f5f5",
};

export function isUncategorizedCategoryName(label: string) {
  return (
    label.trim().toLowerCase() === UNCATEGORIZED_CATEGORY_NAME.toLowerCase()
  );
}

export function getCategoryColor(label: string, colorHue?: number | null) {
  if (isUncategorizedCategoryName(label)) {
    return UNCATEGORIZED_COLOR;
  }

  if (colorHue !== undefined && colorHue !== null) {
    return getDeterministicColorFromHue(colorHue, "muted");
  }

  return getDeterministicColorFromText(label, "muted");
}
