import type { CSSProperties } from "react";
import { useCategoryColor } from "@/components/category-colors";
import { Badge } from "@/components/ui/badge";
import { getCategoryColor } from "@/lib/category-color";
import { cn } from "@/lib/utils";

type CategoryBadgeProps = {
  label: string;
  /** Overrides the saved hue, so an unsaved choice can be previewed. */
  colorHue?: number | null;
  className?: string;
};

export function CategoryBadge({
  label,
  colorHue,
  className,
}: CategoryBadgeProps) {
  const categoryColor = useCategoryColor();
  const color =
    colorHue === undefined
      ? categoryColor(label)
      : getCategoryColor(label, colorHue);
  const style = {
    "--category-badge-fg-light": color.lightTextColor,
    "--category-badge-fg-dark": color.darkTextColor,
    backgroundColor: color.backgroundColor,
    borderColor: color.borderColor,
  } as CSSProperties;

  return (
    <Badge
      variant="ghost"
      className={cn(
        "border [color:var(--category-badge-fg-light)] dark:[color:var(--category-badge-fg-dark)]",
        className,
      )}
      style={style}
    >
      {label}
    </Badge>
  );
}
