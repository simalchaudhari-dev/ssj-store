import { ApiError } from "../http";
import { isDemo } from "../config";
import { adminRepo } from "../repos/admin";
import { UniqueViolation, userRepo } from "../repos/users";
import { dummyVerify, hashPassword, verifyPassword } from "./password";
import { clearFailures, hit, lockStatus, registerFailure } from "./rateLimit";
import { consumeCode, consumeResetToken, issueCode, issueResetToken } from "./resetCodes";
import { sendResetCodeMail } from "../mail";

/* Business rules for authentication. Route handlers stay thin; storage goes through userRepo only. */

export const publicUser = (u) => ({ id: u.id, role: "customer", name: u.name, email: u.email, phone: u.phone, address: u.address || "", city: u.city || "", pincode: u.pincode || "", createdAt: u.createdAt });

const tooMany = (retryAfter, message = "Too many attempts. Please try again shortly.") =>
  new ApiError(429, "TOO_MANY_REQUESTS", `${message} (${retryAfter}s)`, { headers: { "Retry-After": String(retryAfter) } });

function throttle(key, max, windowMs) {
  const r = hit(key, { max, windowMs });
  if (!r.ok) throw tooMany(r.retryAfter);
}

const taken = (field) => new ApiError(409, field === "email" ? "EMAIL_TAKEN" : "PHONE_TAKEN",
  field === "email" ? "An account with this email already exists." : "An account with this mobile number already exists.",
  { fields: { [field]: field === "email" ? "An account with this email already exists." : "An account with this mobile number already exists." } });

/* ----------------------------------------------------------------- customers */

export async function register({ name, email, phone, password }, ip) {
  throttle(`register:${ip}`, 10, 60_000);
  try {
    return await userRepo.create({ name, email, phone, passwordHash: await hashPassword(password) });
  } catch (e) {
    if (e instanceof UniqueViolation) throw taken(e.field);
    throw e;
  }
}

export async function authenticate({ identifier, password }, ip) {
  throttle(`login-ip:${ip}`, 30, 60_000);
  const key = `login:${identifier}:${ip}`;
  const lock = lockStatus(key);
  if (lock.locked) throw tooMany(lock.retryAfter, "Too many failed attempts.");

  const user = identifier.includes("@") ? await userRepo.findByEmail(identifier) : await userRepo.findByPhone(identifier);
  const good = user ? await verifyPassword(password, user.passwordHash) : await dummyVerify(password);
  if (!user || !good) {
    registerFailure(key);
    throw new ApiError(401, "INVALID_CREDENTIALS", "Incorrect email / mobile number or password.");
  }
  clearFailures(key);
  return user;
}

export async function updateProfile(userId, data) {
  try {
    const u = await userRepo.update(userId, data);
    if (!u) throw new ApiError(401, "UNAUTHENTICATED", "Please log in.");
    return u;
  } catch (e) {
    if (e instanceof UniqueViolation) throw taken(e.field);
    throw e;
  }
}

/** Changes the password and bumps the session version, which signs out every other device. */
export async function changePassword(user, { currentPassword, newPassword }) {
  throttle(`change-password:${user.id}`, 10, 60_000);
  if (!(await verifyPassword(currentPassword, user.passwordHash))) {
    throw new ApiError(422, "INVALID_CURRENT_PASSWORD", "Current password is incorrect.", { fields: { currentPassword: "Current password is incorrect." } });
  }
  if (currentPassword === newPassword) {
    throw new ApiError(422, "PASSWORD_UNCHANGED", "New password must be different from the current one.", { fields: { newPassword: "New password must be different from the current one." } });
  }
  return userRepo.update(user.id, { passwordHash: await hashPassword(newPassword), sessionVersion: user.sessionVersion + 1 });
}

/**
 * Forgot password. The response never reveals whether the email exists.
 * The 6-digit code is emailed over SMTP (src/server/mail.js). Only when SMTP is not configured (or sending fails)
 * and demo mode is on is it returned as `demoCode`, so the flow can still be tested.
 */
export async function requestPasswordReset(email, ip) {
  throttle(`forgot:${ip}`, 5, 60_000);
  const user = await userRepo.findByEmail(email);
  if (!user) return {};
  const code = issueCode(email);
  if (!code) return {}; // a code was sent less than a minute ago
  const sent = await sendResetCodeMail(email, code);
  // Without a working SMTP setup, demo mode still returns the code so the flow can be tested.
  return !sent && isDemo() ? { demoCode: code } : {};
}

/** Step 2: checks the emailed code and hands back a one-time token for the "new password" step. */
export async function verifyResetCode({ email, code }, ip) {
  throttle(`verify:${ip}`, 10, 60_000);
  const user = await userRepo.findByEmail(email);
  const valid = consumeCode(email, code);
  if (!user || !valid) throw new ApiError(422, "INVALID_CODE", "That code is wrong or has expired.", { fields: { code: "That code is wrong or has expired." } });
  return issueResetToken(email);
}

export async function resetPassword({ email, code, resetToken, password }, ip) {
  throttle(`reset:${ip}`, 10, 60_000);
  const user = await userRepo.findByEmail(email);
  const valid = resetToken ? consumeResetToken(email, resetToken) : consumeCode(email, code);
  if (!user || !valid) throw new ApiError(422, "INVALID_CODE", "That code is wrong or has expired.", { fields: { code: "That code is wrong or has expired." } });
  return userRepo.update(user.id, { passwordHash: await hashPassword(password), sessionVersion: user.sessionVersion + 1 });
}

/* --------------------------------------------------------------------- admin */

/** Admin login: the username and password hash come from the AdminUser table (or from .env when running in memory). */
export async function authenticateAdmin({ username, password }, ip) {
  if (!(await adminRepo.available())) throw new ApiError(503, "ADMIN_NOT_CONFIGURED", "Admin login is not configured on this server.");
  throttle(`admin-ip:${ip}`, 20, 60_000);
  const key = `admin:${ip}`;
  const lock = lockStatus(key);
  if (lock.locked) throw tooMany(lock.retryAfter, "Too many failed attempts.");
  const admin = await adminRepo.findByUsername(username);
  const good = admin ? await verifyPassword(password, admin.passwordHash) : (await dummyVerify(password), false);
  if (!good) {
    registerFailure(key);
    throw new ApiError(401, "INVALID_CREDENTIALS", "Wrong username or password.");
  }
  clearFailures(key);
  return { username: admin.username, role: "admin", sessionVersion: admin.sessionVersion };
}

/** Admin changes their own password (Postgres only: in memory mode the password comes from .env). */
export async function changeAdminPassword(username, { currentPassword, newPassword }) {
  throttle(`admin-change-password:${username}`, 10, 60_000);
  if (!adminRepo.updatePassword) throw new ApiError(409, "MANAGED_BY_ENV", "The admin password is set in the server environment and cannot be changed here.");
  const admin = await adminRepo.findByUsername(username);
  if (!admin || !(await verifyPassword(currentPassword, admin.passwordHash))) {
    throw new ApiError(422, "INVALID_CURRENT_PASSWORD", "Current password is incorrect.", { fields: { currentPassword: "Current password is incorrect." } });
  }
  if (currentPassword === newPassword) {
    throw new ApiError(422, "PASSWORD_UNCHANGED", "New password must be different from the current one.", { fields: { newPassword: "New password must be different from the current one." } });
  }
  const sessionVersion = await adminRepo.updatePassword(username, await hashPassword(newPassword));
  return { username, role: "admin", sessionVersion };
}
