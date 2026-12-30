import { getEnvConfig } from '../config/env.js';

const RESEND_API_URL = 'https://api.resend.com/emails';

export function getResendConfig(env = process.env) {
  const cfg = getEnvConfig(env);
  return {
    apiKey: cfg.resendApiKey,
    fromEmail: cfg.resendFromEmail || 'Keonjhar Wushu Admin <onboarding@resend.dev>',
  };
}

export function isResendConfigured(env = process.env) {
  const { apiKey, fromEmail } = getResendConfig(env);
  return Boolean(apiKey && fromEmail);
}

export async function sendResendEmail({ to, subject, text, html }, env = process.env, fetchImpl = fetch) {
  const { apiKey, fromEmail } = getResendConfig(env);
  if (!apiKey) {
    const err = new Error('Resend email service is not configured on this server.');
    err.statusCode = 503;
    throw err;
  }

  const response = await fetchImpl(RESEND_API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromEmail,
      to: Array.isArray(to) ? to : [to],
      subject,
      text,
      ...(html ? { html } : {}),
    }),
  });

  if (!response.ok) {
    const errBody = await response.text().catch(() => '');
    const err = new Error(`Failed to send verification email (${response.status}).`);
    err.statusCode = 502;
    err.details = errBody.slice(0, 200);
    throw err;
  }

  return response.json().catch(() => ({ sent: true }));
}
