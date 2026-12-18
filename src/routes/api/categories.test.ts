import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { routeHandler } from "./-route-handler";
import { Route } from "./categories";

const GET = routeHandler(Route, "GET");
const POST = routeHandler(Route, "POST");

const { createMock, findManyMock, prismaMock } = vi.hoisted(() => {
  const create = vi.fn();
  const findMany = vi.fn();

  return {
    createMock: create,
    findManyMock: findMany,
    prismaMock: {
      category: {
        create,
        findMany,
      },
    },
  };
});

vi.mock("@/lib/prisma", () => ({
  prisma: prismaMock,
}));

describe("POST /api/categories", () => {
  beforeEach(() => {
    createMock.mockReset();
  });

  it("persists a classifier hint when provided", async () => {
    createMock.mockResolvedValueOnce({
      id: "cat-1",
      name: "Commute",
      kind: "EXPENSE",
      classifierHint: "Recurring transport top-ups",
    });

    const response = await POST(
      new Request("http://localhost/api/categories", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          name: "Commute",
          kind: "EXPENSE",
          classifierHint: "Recurring transport top-ups",
        }),
      }),
    );

    expect(response.status).toBe(201);
    expect(createMock).toHaveBeenCalledWith({
      data: {
        name: "Commute",
        kind: "EXPENSE",
        classifierHint: "Recurring transport top-ups",
      },
    });
    await expect(response.json()).resolves.toEqual({
      category: {
        id: "cat-1",
        name: "Commute",
        kind: "EXPENSE",
        classifierHint: "Recurring transport top-ups",
      },
    });
  });

  it("stores null when classifierHint is omitted", async () => {
    createMock.mockResolvedValueOnce({
      id: "cat-1",
      name: "Commute",
      kind: "EXPENSE",
      classifierHint: null,
    });

    const response = await POST(
      new Request("http://localhost/api/categories", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({ name: "Commute", kind: "EXPENSE" }),
      }),
    );

    expect(response.status).toBe(201);
    expect(createMock).toHaveBeenCalledWith({
      data: { name: "Commute", kind: "EXPENSE", classifierHint: null },
    });
  });

  it("normalizes a whitespace-only classifierHint to null", async () => {
    createMock.mockResolvedValueOnce({
      id: "cat-1",
      name: "Commute",
      kind: "EXPENSE",
      classifierHint: null,
    });

    const response = await POST(
      new Request("http://localhost/api/categories", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          name: "Commute",
          kind: "EXPENSE",
          classifierHint: "   ",
        }),
      }),
    );

    expect(response.status).toBe(201);
    expect(createMock).toHaveBeenCalledWith({
      data: { name: "Commute", kind: "EXPENSE", classifierHint: null },
    });
  });
});

describe("GET /api/categories", () => {
  beforeEach(() => {
    findManyMock.mockReset();
  });

  it("selects each category's color hue override", async () => {
    findManyMock.mockResolvedValueOnce([
      {
        id: "cat-1",
        name: "Commute",
        kind: "EXPENSE",
        classifierHint: null,
        colorHue: 120,
      },
    ]);

    const response = await GET(new Request("http://localhost/api/categories"));

    expect(response.status).toBe(200);
    expect(findManyMock).toHaveBeenCalledWith(
      expect.objectContaining({
        select: expect.objectContaining({ colorHue: true }),
      }),
    );
    await expect(response.json()).resolves.toEqual({
      categories: [
        {
          id: "cat-1",
          name: "Commute",
          kind: "EXPENSE",
          classifierHint: null,
          colorHue: 120,
        },
      ],
    });
  });
});
