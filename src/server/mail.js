import nodemailer from "nodemailer";
import { renderEmail } from "./mailTemplate";
import { integrationEnv } from "./integrations";

/*
 * Sends email over SMTP. Configure with environment variables (see .env.example):
 *   SMTP_HOST, SMTP_PORT (465 = SSL, 587 = STARTTLS), SMTP_USER, SMTP_PASS, MAIL_FROM
 *   SMTP_SECURE  optional: "true" / "false". Default: true only for port 465.
 * Nothing is sent (and nothing breaks) until SMTP_HOST, SMTP_USER and SMTP_PASS are filled in.
 */
/** Settings come from Admin > Settings (saved in the database) or, when not set there, from .env: see integrations.js */
export const mailConfigured = (env) => Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);

let transport = globalThis.__jssMailTransport;
let transportKey = globalThis.__jssMailTransportKey;

function getTransport(env) {
  const port = Number(env.SMTP_PORT) || 587;
  const secure = env.SMTP_SECURE ? env.SMTP_SECURE === "true" : port === 465;
  const key = [env.SMTP_HOST, port, secure, env.SMTP_USER, env.SMTP_PASS].join("|");
  if (!transport || transportKey !== key) {
    transport = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port,
      secure,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    });
    globalThis.__jssMailTransport = transport;
    globalThis.__jssMailTransportKey = transportKey = key;
  }
  return transport;
}

/** Returns true when the mail was handed to the SMTP server, false when SMTP is not configured or sending failed. Never throws. */
export async function sendMail({ to, subject, text, html }) {
  const env = await integrationEnv();
  if (!mailConfigured(env)) return false;
  try {
    await getTransport(env).sendMail({
      from: env.MAIL_FROM || env.SMTP_USER,
      to, subject, text, html,
    });
    return true;
  } catch (e) {
    console.error("[mail] send failed:", e?.code || e?.message || e); // never log the address, password or message body
    return false;
  }
}

/** The password-reset OTP email. */
export function sendResetCodeMail(to, code, minutes = 10) {
  const { html, text } = renderEmail({
    preheader: `Your JSS password reset code is ${code}`,
    title: "Reset your password",
    paragraphs: ["We received a request to reset the password of your JSS account. Enter this code on the reset page to choose a new password."],
    code,
    after: [`The code is valid for ${minutes} minutes and can be used once. Never share it with anyone, our team will never ask for it.`, "If you did not ask for this, ignore this email. Your password has not changed."],
  });
  return sendMail({ to, subject: "Your JSS password reset code", text, html });
}

/** Welcome email sent right after a customer registers. */
export function sendWelcomeMail(to, name) {
  const base = (process.env.APP_URL || "").replace(/\/$/, "");
  const first = String(name || "").trim().split(/\s+/)[0] || "there";
  const { html, text } = renderEmail({
    preheader: "Your JSS account is ready",
    title: `Welcome, ${first}!`,
    paragraphs: [
      "Thank you for creating an account with Joravarmal Surajmal & Son's. Your account is ready.",
      "You can now track all your orders in one place, check out faster with your saved details, and re-order material in one tap.",
    ],
    details: [{ label: "Account email", value: to }],
    button: /^https:\/\//.test(base) ? { label: "Start shopping", url: `${base}/shop` } : undefined,
    after: ["Need help or a bulk quote? Call us on 89806 60000 or 94849 70000.", "If you did not create this account, please ignore this email."],
  });
  return sendMail({ to, subject: "Welcome to JSS", text, html });
}
