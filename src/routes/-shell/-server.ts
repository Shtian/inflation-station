import { createServerFn } from "@tanstack/react-start";
import { loadCategoryColorHues } from "@/lib/categories/load-category-color-hues";
import { resolveFeedbackAvailability } from "@/lib/feedback/agent";
import { prisma } from "@/lib/prisma";
import { getSentryEnvironment } from "@/lib/sentry/environment";

export const getShellFlags = createServerFn({ method: "GET" }).handler(() => ({
  feedbackEnabled: resolveFeedbackAvailability().enabled,
  sentryEnvironment: getSentryEnvironment(),
}));

export const getCategoryColorHues = createServerFn({ method: "GET" }).handler(
  () => loadCategoryColorHues(prisma),
);
