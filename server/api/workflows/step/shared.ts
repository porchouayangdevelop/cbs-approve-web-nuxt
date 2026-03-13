import { FatalError, getStepMetadata, RetryableError } from "workflow";

async function sendEmail(params: {
  to: string;
  subject: string;
  html: string;
}) {
  "use step";

  const meta = getStepMetadata();
  console.log(`[sendEmail] Attempt ${meta.attempt} -> ${params.to}`);

  const response = await fetch("https://api.resend.com/emails", {
    method: "post",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer re_TnDjQBAe_9kqxTPRkdFZA2fKEwkWvSPRm`,
    },
    body: JSON.stringify({
      from: "onboarding@resend.dev",
      to: [params.to],
      subject: params.subject,
      html: params.html,
    }),
  });

  if (response.status === 429) {
    throw new RetryableError("Rate limited by email provider", {
      retryAfter: 60_000,
    });
  }

  if (response.status >= 500) {
    // Server error → retry with exponential backoff
    throw new RetryableError("Email provider server error", {
      retryAfter: meta.attempt ** 2 * 1000, // 1s, 4s, 9s, 16s...
    });
  }

  if (response.status === 403 || response.status === 401) {
    // Auth error → never retry
    throw new FatalError("Email provider auth failed — check API key");
  }

  const data = await response.json();
  return { emailId: data.id };
}

// Custom retry count: retry up to 5 times (6 total attempts)
sendEmail.maxRetries = 5;

/**
 * Shared step: call an external API with retries + backoff.
 */
async function callExternalApi<T = any>(
  url: string,
  options?: RequestInit,
): Promise<T> {
  "use step";

  const meta = getStepMetadata();
  const response = await fetch(url, options);

  if (response.status >= 500) {
    throw new RetryableError(`Server error ${response.status}`, {
      retryAfter: meta.attempt ** 2 * 2000,
    });
  }

  if (response.status === 404) {
    throw new FatalError(`Resource not found: ${url}`);
  }

  if (response.status === 429) {
    const retryAfter = response.headers.get("Retry-After");
    throw new RetryableError("Rate limited", {
      retryAfter: retryAfter
        ? new Date(Date.now() + parseInt(retryAfter) * 1000)
        : 30_000,
    });
  }

  return response.json() as Promise<T>;
}

callExternalApi.maxRetries = 4;

export { callExternalApi, sendEmail };
