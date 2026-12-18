import { afterEach, beforeEach, describe, expect, it } from "vite-plus/test";
import {
  createTestDatabase,
  type TestDatabase,
  teardownTestDatabase,
} from "../../../tests/support/prisma-test-db";
import { loadCategoryColorHues } from "./load-category-color-hues";

describe("loadCategoryColorHues (real database)", () => {
  let db: TestDatabase;

  beforeEach(async () => {
    db = await createTestDatabase();
  });

  afterEach(async () => {
    await teardownTestDatabase(db);
  });

  it("maps category names to their hue override and skips automatic ones", async () => {
    await db.client.category.createMany({
      data: [
        { name: "Dagligvarer", colorHue: 120 },
        { name: "Husleie", colorHue: 0 },
        { name: "Transport" },
      ],
    });

    await expect(loadCategoryColorHues(db.client)).resolves.toEqual({
      Dagligvarer: 120,
      Husleie: 0,
    });
  });
});
