import { getRun } from "workflow/api";

export default defineEventHandler(async (event) => {
  const { rundId } = await getQuery(event);

  if (!rundId || typeof rundId !== "string") {
    throw createError({
      status: 400,
      message: "Missing runId query parameter",
    });
  }

  try {
    const run = await getRun(rundId);
    return {
      rundId: run.runId,
      status: run.status,
      createdAt: run.createdAt,
      updatedAt: run.startedAt,
      output: run.workflowName,
    };
  } catch (error) {
    throw createError({ status: 400, message: "Workflow run not found" });
  }
});
