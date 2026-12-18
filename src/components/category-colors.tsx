import { createContext, type ReactNode, useCallback, useContext } from "react";
import { type CategoryColorHues, getCategoryColor } from "@/lib/category-color";

const CategoryColorHuesContext = createContext<CategoryColorHues>({});

export function CategoryColorsProvider({
  hues,
  children,
}: {
  hues: CategoryColorHues;
  children: ReactNode;
}) {
  return (
    <CategoryColorHuesContext.Provider value={hues}>
      {children}
    </CategoryColorHuesContext.Provider>
  );
}

/** Resolves a category name to its color, honoring saved hue overrides. */
export function useCategoryColor() {
  const hues = useContext(CategoryColorHuesContext);

  return useCallback(
    (categoryName: string) =>
      getCategoryColor(categoryName, hues[categoryName]),
    [hues],
  );
}
