import { type CSSProperties, useId } from "react";
import { CategoryBadge } from "@/components/category-badge";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldTitle,
} from "@/components/ui/field";
import {
  getCategoryColor,
  isUncategorizedCategoryName,
} from "@/lib/category-color";
import { getDeterministicColorFromText } from "@/lib/deterministic-color";
import { cn } from "@/lib/utils";

const PRESET_HUES = [
  { hue: 0, name: "Rosa" },
  { hue: 30, name: "Korall" },
  { hue: 60, name: "Oransje" },
  { hue: 90, name: "Sennep" },
  { hue: 120, name: "Oliven" },
  { hue: 150, name: "Grønn" },
  { hue: 180, name: "Blågrønn" },
  { hue: 210, name: "Turkis" },
  { hue: 240, name: "Blå" },
  { hue: 270, name: "Lavendel" },
  { hue: 300, name: "Lilla" },
  { hue: 330, name: "Magenta" },
] as const;

const HUE_TRACK = `linear-gradient(to right, ${[0, 60, 120, 180, 240, 300, 360]
  .map((hue) => `oklch(64% 0.14 ${hue})`)
  .join(", ")})`;

const RADIO_CLASS_NAME =
  "peer absolute inset-0 z-10 m-0 cursor-pointer appearance-none rounded-full opacity-0 disabled:cursor-not-allowed";

const SWATCH_CLASS_NAME =
  "flex h-6 items-center rounded-full border-2 transition-shadow peer-checked:ring-2 peer-checked:ring-foreground peer-checked:ring-offset-2 peer-checked:ring-offset-background peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-ring peer-disabled:cursor-not-allowed peer-disabled:opacity-50";

type CategoryColorFieldProps = {
  categoryName: string;
  colorHue: number | null;
  onColorHueChange: (colorHue: number | null) => void;
  disabled?: boolean;
};

export function CategoryColorField({
  categoryName,
  colorHue,
  onColorHueChange,
  disabled,
}: CategoryColorFieldProps) {
  const labelId = useId();
  const radioName = useId();
  const previewName = categoryName.trim() || "Kategori";
  const automaticHue = getDeterministicColorFromText(previewName).hue;
  const sliderHue = colorHue ?? automaticHue;

  if (isUncategorizedCategoryName(previewName)) {
    return (
      <Field>
        <div className="flex items-center justify-between gap-3">
          <FieldTitle>Farge</FieldTitle>
          <CategoryBadge label={previewName} />
        </div>
        <FieldDescription>
          {previewName} har alltid en nøytral grå farge.
        </FieldDescription>
      </Field>
    );
  }

  return (
    <Field>
      <div className="flex items-center justify-between gap-3">
        <FieldTitle id={labelId}>Farge</FieldTitle>
        <CategoryBadge label={previewName} colorHue={colorHue} />
      </div>
      <FieldContent className="gap-3">
        <div
          role="radiogroup"
          aria-labelledby={labelId}
          className="flex flex-wrap items-center gap-1.5"
        >
          <label className="relative">
            <input
              type="radio"
              name={radioName}
              className={RADIO_CLASS_NAME}
              checked={colorHue === null}
              onChange={() => onColorHueChange(null)}
              disabled={disabled}
            />
            <span
              className={cn(
                SWATCH_CLASS_NAME,
                "mr-1 gap-1.5 border-border bg-background pr-2 pl-0.5 text-xs font-medium",
              )}
            >
              <span
                aria-hidden
                className="size-4 rounded-full border"
                style={swatchStyle(previewName, null)}
              />
              Automatisk
            </span>
          </label>
          {PRESET_HUES.map(({ hue, name }) => (
            <label key={hue} className="relative" title={name}>
              <input
                type="radio"
                name={radioName}
                className={RADIO_CLASS_NAME}
                aria-label={name}
                checked={colorHue === hue}
                onChange={() => onColorHueChange(hue)}
                disabled={disabled}
              />
              <span
                aria-hidden
                className={cn(SWATCH_CLASS_NAME, "w-6")}
                style={swatchStyle(previewName, hue)}
              />
            </label>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={0}
            max={359}
            step={1}
            value={sliderHue}
            aria-label="Egendefinert nyanse"
            aria-valuetext={
              colorHue === null ? `Automatisk, ${sliderHue}°` : `${sliderHue}°`
            }
            onChange={(event) => onColorHueChange(Number(event.target.value))}
            disabled={disabled}
            className="h-2 flex-1 cursor-pointer appearance-none rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-foreground [&::-moz-range-thumb]:bg-background [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-foreground [&::-webkit-slider-thumb]:bg-background"
            style={{ background: HUE_TRACK }}
          />
          <span className="w-10 text-right font-mono text-xs text-muted-foreground tabular-nums">
            {colorHue === null ? "Auto" : `${colorHue}°`}
          </span>
        </div>
        <FieldDescription>
          Automatisk gir en farge ut fra navnet. Velg en nyanse hvis den ikke
          passer.
        </FieldDescription>
      </FieldContent>
    </Field>
  );
}

function swatchStyle(categoryName: string, hue: number | null): CSSProperties {
  const color = getCategoryColor(categoryName, hue);
  return {
    backgroundColor: color.backgroundColor,
    borderColor: color.borderColor,
  };
}
