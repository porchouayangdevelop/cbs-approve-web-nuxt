// server/workflows/steps/email.ts
import { FatalError, RetryableError } from "workflow";

async function sendVerificationEmail(
  user: { email: string; fullName: string },
  hookToken: string,
) {
  "use step";

  const { emails } = useResend();
  const verifyUrl = `${process.env.APP_URL}/api/verify?token=${hookToken}`;

  const { data, error } = await emails.send({
    from: "MyApp <noreply@myapp.com>",
    to: [user.email],
    subject: "Verify your email address",
    html: `
      <h2>Welcome, ${user.fullName}!</h2>
      <p>Click the link below to verify your email:</p>
      <a href="${verifyUrl}" 
         style="background:#16a34a;color:white;padding:12px 24px;
                border-radius:8px;text-decoration:none;display:inline-block">
        Verify Email
      </a>
      <p style="color:#888;margin-top:16px">
        This link expires in 24 hours.
      </p>
    `,
  });

  if (error) {
    // Resend returns structured errors
    if (error.name === "validation_error") {
      throw new FatalError(`Invalid email params: ${error.message}`);
    }
    if (error.name === "rate_limit_exceeded") {
      throw new RetryableError("Rate limited by Resend", {
        retryAfter: 60_000,
      });
    }
    throw new Error(`Resend error: ${error.message}`);
  }

  return { emailId: data?.id };
}

sendVerificationEmail.maxRetries = 3;

async function sendWelcomeEmail(user: { email: string; fullName: string }) {
  "use step";

  const { emails } = useResend();

  const { error } = await emails.send({
    from: "MyApp <noreply@myapp.com>",
    to: [user.email],
    subject: `Welcome, ${user.fullName}!`,
    html: `
      <h2>You're all set!</h2>
      <p>Your account is now active. Here are some things to get you started:</p>
      <ul>
        <li>Complete your profile</li>
        <li>Explore the dashboard</li>
        <li>Invite your team</li>
      </ul>
    `,
  });

  if (error) throw new Error(error.message);
}

async function sendOnboardingEmail(user: { email: string; fullName: string }) {
  "use step";

  const { emails } = useResend();

  const { error } = await emails.send({
    from: "MyApp <noreply@myapp.com>",
    to: [user.email],
    subject: "Tips to get the most out of MyApp",
    html: `
      <h2>Hey ${user.fullName},</h2>
      <p>Here are 3 tips to supercharge your workflow...</p>
    `,
  });

  if (error) throw new Error(error.message);
}

async function notifyAdmins(userEmail: string, hookToken: string) {
  "use step";

  const { emails } = useResend();
  const approveUrl = `${process.env.APP_URL}/api/admin/approve?token=${hookToken}&action=approve`;

  const { error } = await emails.send({
    from: "MyApp <admin@myapp.com>",
    to: ["admin@myapp.com"],
    subject: `New signup requires approval: ${userEmail}`,
    html: `
      <p><strong>${userEmail}</strong> signed up and needs approval.</p>
      <a href="${approveUrl}" style="background:#16a34a;color:white;padding:10px 20px;
         border-radius:6px;text-decoration:none">
        Approve
      </a>
    `,
  });

  if (error) throw new Error(error.message);
}

export {
  notifyAdmins, sendOnboardingEmail, sendVerificationEmail,
  sendWelcomeEmail
};

