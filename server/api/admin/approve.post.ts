import { adminApprovalHook } from "../workflows/user-signup";

export default defineEventHandler(async (event) => {
  const { token, approved, reviewedBy, comment } = await readBody(event);

  if (!token || typeof token !== 'string') {
    throw createError({ status: 400, message: 'Missing token' });
  }

  if (typeof approved !== 'boolean') {
    throw createError({ status: 400, message: `Missing 'approvaed' field (boolean)` });
  }

  if (!reviewedBy || typeof reviewedBy !== 'string') {
    throw createError({ status: 400, message: `Missing 'reviewedBy' field` });
  }

  try {
    await adminApprovalHook.resume(token, {
      approved: approved,
      reviewedBy: reviewedBy,
      comment: comment
    });

    return { success: true, message: approved ? 'User approved' : 'User rejected' }
  } catch (error: any) {
    console.error("[admin/approve] failed to resume hook:", error.message)

    throw createError({
      status: 404,
      message: "Token not found, expired, or workflow is no longer waiting"
    });
  }


});
