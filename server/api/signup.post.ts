import { createError, defineEventHandler, readBody } from "h3";
import { start } from "workflow/api";
import { handleUserSignup } from "./workflows/user-signup";

export default defineEventHandler(async (event) => {
  const { fullName, email, password } = await readBody(event);

  if (!fullName || !email || !password) {
    throw createError({
      status: 400,
      statusText: "Bad Request",
      message: "Full name, email and password are required.",
    });
  }

  if (password.length < 8) {
    throw createError({
      status: 400,
      statusText: "Bad Request",
      message: "Password must be at least 8 characters.",
    });
  }

  const run = await start(handleUserSignup, [
    {
      fullName: fullName,
      email: email,
      password: password,
    },
  ]);

  return { message: "Workflow started", rundId: run?.runId };
});
