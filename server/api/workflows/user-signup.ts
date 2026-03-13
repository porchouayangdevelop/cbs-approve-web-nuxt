import {
  createWebhook,
  defineHook,
  FatalError,
  type RequestWithResponse,
  sleep,
} from "workflow";

import { z } from "zod";

interface User {
  id: string;
  fullName: string;
  email: string;
}

interface CredentialUser {
  fullName: string;
  email: string;
  password: string;
}

export const emailVerificationHook = defineHook({
  schema: z.object({
    verified: z.boolean(),
    verifiedAt: z.string().datetime(),
  }),
});

export const adminApprovalHook = defineHook({
  schema: z.object({
    approved: z.boolean(),
    reviewedBy: z.string(),
    comment: z.string().optional(),
  }),
});

export async function handleUserSignup(
  payload:
    | {
      fullName: string;
      email: string;
      password: string;
    }
    | CredentialUser,
) {
  "use workflow";

  const user = await createUser(payload);

  using verifyHook = emailVerificationHook.create({
    token: `verify:${user.id}`,
  });

  await sendVerificationEmail(user, verifyHook.token);

  const verifyResult = await Promise.race([
    verifyHook,
    sleep("24h").then(() => null),
  ]);

  if (!verifyResult || !verifyResult.verified) {
    await markUserExpired(user);
    return { userId: user.id, status: "expired" };
  }

  await markEmailVerified(user);

  await sendWelcomeEmail(user);

  const needApproval = requiresAdminApproval(user.email);

  if (needApproval) {
    using approvalHook = adminApprovalHook.create({
      token: `approve:${user.id}`,
    });

    await notifyAdmins(user, approvalHook.token);

    const approval = await Promise.race([
      approvalHook,
      sleep("7d").then(() => null),
    ]);

    if (!approval || !approval.approved) {
      await markUserRejected(user, approval?.comment);
      return { userId: user.id, status: "rejected" };
    }
  }

  await activateUser(user);

  await sleep("5m");
  await sendOnBoardingEmail(user);

  await sleep("3d");
  await sendTipsEmail(user);

  await assignDefaultRole(user);

  return {
    userId: user.id,
    status: "onboarded",
  };
}

export async function externalEventWorkflow(userId: string) {
  "use workflow";

  using webhook = createWebhook({ respondWith: "manual" });

  await storeWebhookUrl(userId, webhook.url);

  for await (const request of webhook) {
    const data = await request.json();

    if (data.event === "subscription.actived") {
      await sendAck(request, "Subscription actived");
      await upgradeUserPlan(userId, data.plan);
    } else if (data.event === "payment.failed") {
      await sendAck(request, "Payment failure noted");
      await handlePaymentFailure(userId, data);
    } else if (data.event === "done") {
      await sendAck(request, "Listener stopped");
      break;
    } else {
      await sendAck(request, `Event '${data.event}' received`);
    }
  }
}

async function createUser(payload: CredentialUser): Promise<User> {
  "use step";

  if (!payload.email.includes("@")) {
    throw new FatalError("Invalid email address - will not retry");
  }

  console.log(`[Workflow] Creating user: ${payload.email}`);

  return {
    id: crypto.randomUUID(),
    fullName: payload.fullName,
    email: payload.email,
  };
}

async function sendVerificationEmail(user: User, hookToken: string) {
  "use step";

  const verifyUrl = `${process.env.APP_URL}/api/verify?token=${hookToken}`;
  console.log(`[step] Verification email → ${user.email}`);
  console.log(`[step] Verify URL: ${verifyUrl}`);
}

async function markEmailVerified(user: User) {
  "use step";
  console.log(`[step] Email verified: ${user.id}`);
}

async function markUserExpired(user: User) {
  "use step";
  console.log(`[step] User expired (never verified): ${user.id}`);
}

async function markUserRejected(user: User, comment?: string) {
  "use step";
  console.log(`[step] User rejected: ${user.id}, comment: ${comment ?? "—"}`);
}

async function sendWelcomeEmail(user: User) {
  "use step";
  console.log(`[workflow] Sending welcome email to ${user.email}`);

  // Example: await resend.emails.send({
  //   from: 'noreply@yourapp.com',
  //   to: user.email,
  //   subject: `Welcome, ${user.fullName}!`,
  //   html: renderWelcomeTemplate(user),
  // })
}

async function activateUser(user: User) {
  "use step";
  console.log(`[step] Activated user: ${user.id}`);
}

async function sendOnBoardingEmail(user: User) {
  "use step";

  console.log(`[workflow] Sending onboarding email to ${user.email}`);

  // TODO: Replace with actual email service
  // await resend.emails.send({
  //   from: 'noreply@yourapp.com',
  //   to: user.email,
  //   subject: 'Get started with your new account',
  //   html: renderOnboardingTemplate(user),
  // })
}

async function notifyAdmins(user: User, hookToken: string) {
  "use step";

  const approveUrl = `${process.env.APP_URL}/api/admin/approve?token=${hookToken}&action=approve`;
  const rejectUrl = `${process.env.APP_URL}/api/admin/approve?token=${hookToken}&action=reject`;

  console.log(`[step] Admin notification for: ${user.email}`);
  console.log(`[step] Approve: ${approveUrl}`);
  console.log(`[step] Reject:  ${rejectUrl}`);
}

async function assignDefaultRole(user: User) {
  "use step";

  console.log(`[workflow] Assigning default role to user ${user.id}`);

  // TODO: Replace with actual role assignment
  // await db.userRole.create({
  //   data: { userId: user.id, role: 'member' }
  // })
}

async function sendTipsEmail(user: User) {
  "use step";
  console.log(`[step] Tips email → ${user.email}`);
}

async function sendAck(request: RequestWithResponse, message: string) {
  "use step";
  await request.respondWith(Response.json({ received: true, message }));
}

async function storeWebhookUrl(userId: string, url: string) {
  "use step";
  console.log(`[step] Stored webhook URL for ${userId}: ${url}`);
}

async function upgradeUserPlan(userId: string, plan: string) {
  "use step";
  console.log(`[step] Upgraded ${userId} → ${plan}`);
}

async function handlePaymentFailure(userId: string, _data: any) {
  "use step";
  console.log(`[step] Payment failure for ${userId}`);
}

// ─── Utility (not a step) ──────────────────────────────────────────

function requiresAdminApproval(email: string): boolean {
  const approvalDomains = ["enterprise.com", "gov.la"];
  const split = email.split("@")[1];
  return approvalDomains.includes(email);
}
