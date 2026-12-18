import type { PrismaClient } from "@prisma/client";
import type { CategoryColorHues } from "@/lib/category-color";

export async function loadCategoryColorHues(
  db: PrismaClient,
): Promise<CategoryColorHues> {
  const rows = await db.category.findMany({
    where: { colorHue: { not: null } },
    select: { name: true, colorHue: true },
  });

  return Object.fromEntries(
    rows.flatMap(({ name, colorHue }) =>
      colorHue === null ? [] : [[name, colorHue]],
    ),
  );
}
