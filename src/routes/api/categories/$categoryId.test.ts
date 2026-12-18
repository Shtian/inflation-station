import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { routeHandler } from "../-route-handler";
import { Route } from "./$categoryId";

const PATCH = routeHandler(Route, "PATCH");

const { updateMock, prismaMock } = vi.hoisted(() => {
  const update = vi.fn();

  return {
    updateMock: update,
    prismaMock: {
      category: {
        update,
      },
    },
  };
});

vi.mock("@/lib/prisma", () => ({
  prisma: prismaMock,
}));

describe("PATCH /api/categories/[categoryId]", () => {
  beforeEach(() => {
    updateMock.mockReset();
  });

  it("returns 400 when payload is invalid", async () => {
    const response = await PATCH(
      new Request("http://localhost/api/categories/cat-1", {
        method: "PATCH",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          name: "   ",
        }),
      }),
      { categoryId: "cat-1" },
    );

    expect(response.status).toBe(400);
    expect(updateMock).not.toHaveBeenCalled();
    await expect(response.json()).resolves.toMatchObject({
      error: "INVALID_CATEGORY_PAYLOAD",
    });
  });

  it("returns 404 when category is missing", async () => {
    updateMock.mockRejectedValueOnce({ code: "P2025" });

    const response = await PATCH(
      new Request("http://localhost/api/categories/cat-missing", {
        method: "PATCH",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({ name: "Commute" }),
      }),
      { categoryId: "cat-missing" },
    );

    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toEqual({
      error: "CATEGORY_NOT_FOUND",
    });
  });

  it("returns 409 when renamed name conflicts", async () => {
    updateMock.mockRejectedValueOnce({ code: "P2002" });

    const response = await PATCH(
      new Request("http://localhost/api/categories/cat-1", {
        method: "PATCH",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({ name: "Food" }),
      }),
      { categoryId: "cat-1" },
    );

    expect(response.status).toBe(409);
    await expect(response.json()).resolves.toEqual({
      error: "CATEGORY_NAME_MUST_BE_UNIQUE",
    });
  });

  it("renames category and returns updated record", async () => {
    updateMock.mockResolvedValueOnce({
      id: "cat-1",
      name: "Commute",
      kind: "EXPENSE",
      accountId: null,
      classifierHint: "Recurring transport top-ups",
    });

    const response = await PATCH(
      new Request("http://localhost/api/categories/cat-1", {
        method: "PATCH",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          name: "  Commute  ",
          classifierHint: "Recurring transport top-ups",
        }),
      }),
      { categoryId: "cat-1" },
    );

    expect(response.status).toBe(200);
    expect(updateMock).toHaveBeenCalledWith({
      where: { id: "cat-1" },
      data: { name: "Commute", classifierHint: "Recurring transport top-ups" },
    });
    await expect(response.json()).resolves.toEqual({
      category: {
        id: "cat-1",
        name: "Commute",
        kind: "EXPENSE",
        accountId: null,
        classifierHint: "Recurring transport top-ups",
      },
    });
  });

  it("preserves stored classifier hint when omitted from the payload", async () => {
    updateMock.mockResolvedValueOnce({
      id: "cat-1",
      name: "Commute",
      kind: "EXPENSE",
      accountId: null,
      classifierHint: "Existing hint",
    });

    const response = await PATCH(
      new Request("http://localhost/api/categories/cat-1", {
        method: "PATCH",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({ name: "Commute" }),
      }),
      { categoryId: "cat-1" },
    );

    expect(response.status).toBe(200);
    expect(updateMock).toHaveBeenCalledWith({
      where: { id: "cat-1" },
      data: { name: "Commute", classifierHint: undefined },
    });
  });

  it("normalizes a whitespace-only classifier hint to null", async () => {
    updateMock.mockResolvedValueOnce({
      id: "cat-1",
      name: "Commute",
      kind: "EXPENSE",
      accountId: null,
      classifierHint: null,
    });

    const response = await PATCH(
      new Request("http://localhost/api/categories/cat-1", {
        method: "PATCH",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({ name: "Commute", classifierHint: "   " }),
      }),
      { categoryId: "cat-1" },
    );

    expect(response.status).toBe(200);
    expect(updateMock).toHaveBeenCalledWith({
      where: { id: "cat-1" },
      data: { name: "Commute", classifierHint: null },
    });
  });

  function patchCategory(body: unknown) {
    return PATCH(
      new Request("http://localhost/api/categories/cat-1", {
        method: "PATCH",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify(body),
      }),
      { categoryId: "cat-1" },
    );
  }

  it("stores a color hue override", async () => {
    updateMock.mockResolvedValueOnce({ id: "cat-1", name: "Commute" });

    const response = await patchCategory({ name: "Commute", colorHue: 120 });

    expect(response.status).toBe(200);
    expect(updateMock).toHaveBeenCalledWith({
      where: { id: "cat-1" },
      data: { name: "Commute", classifierHint: undefined, colorHue: 120 },
    });
  });

  it("resets the color hue to automatic when given null", async () => {
    updateMock.mockResolvedValueOnce({ id: "cat-1", name: "Commute" });

    const response = await patchCategory({ name: "Commute", colorHue: null });

    expect(response.status).toBe(200);
    expect(updateMock).toHaveBeenCalledWith({
      where: { id: "cat-1" },
      data: { name: "Commute", classifierHint: undefined, colorHue: null },
    });
  });

  it.each([360, -1, 12.5, "120"])(
    "returns 400 for color hue %j",
    async (colorHue) => {
      const response = await patchCategory({ name: "Commute", colorHue });

      expect(response.status).toBe(400);
      expect(updateMock).not.toHaveBeenCalled();
      await expect(response.json()).resolves.toMatchObject({
        error: "INVALID_CATEGORY_PAYLOAD",
      });
    },
  );
});
