import { defineEventHandler, getQuery, sendRedirect } from "h3";
import { emailVerificationHook } from "./workflows/user-signup";

export default defineEventHandler(async (event) => {
  const { token } = getQuery(event);

  if (!token || typeof token !== "string") {
    return { error: "Missing or invalid token" };
  }

  try {
    // Resume the workflow — Zod validates the payload automatically
    await emailVerificationHook.resume(token, {
      verified: true,
      verifiedAt: new Date().toISOString(),
    });

    // Redirect to a success page
    return sendRedirect(event, "/verify-success");
  } catch (err: any) {
    console.error("[verify] Failed to resume hook:", err.message);

    // Token expired, already used, or workflow no longer waiting
    return sendRedirect(event, "/verify-expired");
  }
});
