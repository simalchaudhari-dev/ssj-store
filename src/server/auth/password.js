import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt);
const N = 16384, R = 8, P = 1, KEYLEN = 64;

/** Salted scrypt hash, stored as "scrypt$N$r$p$salt$hash". Isolated here so the algorithm can change later. */
export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await scryptAsync(password, salt, KEYLEN, { N, r: R, p: P });
  return ["scrypt", N, R, P, salt.toString("base64"), key.toString("base64")].join("$");
}

export async function verifyPassword(password, stored) {
  try {
    const [scheme, n, r, p, salt, hash] = stored.split("$");
    if (scheme !== "scrypt") return false;
    const expected = Buffer.from(hash, "base64");
    const key = await scryptAsync(password, Buffer.from(salt, "base64"), expected.length, { N: +n, r: +r, p: +p });
    return timingSafeEqual(key, expected);
  } catch {
    return false;
  }
}

// Verifying against this when the account does not exist keeps response time similar, so timing does not reveal valid emails.
let dummy;
export async function dummyVerify(password) {
  dummy ||= await hashPassword("not-a-real-password");
  await verifyPassword(password, dummy);
  return false;
}
