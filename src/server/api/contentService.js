import { ApiError } from "../http";
import { policyRepo, settingsRepo } from "../repos/content";

/* Policy pages (CMS) and shop settings. */

const unknown = () => new ApiError(404, "NOT_FOUND", "Policy not found.");

export async function listPolicies() {
  const keys = await policyRepo.keys();
  return Promise.all(keys.map(async (key) => { const p = await policyRepo.get(key); return { key, title: p.title, updatedAt: p.updatedAt }; }));
}

export async function getPolicy(key) {
  const p = await policyRepo.get(key);
  if (!p) throw unknown();
  return { key, ...p };
}

export async function savePolicy(key, input) {
  if (!(await policyRepo.get(key))) throw unknown();
  const sections = input.sections.map((s, i) => ({ id: s.id || `s${Date.now().toString(36)}${i}`, heading: s.heading, body: s.body }));
  const saved = await policyRepo.save(key, { title: input.title, showNotice: input.showNotice, sections, updatedAt: new Date().toISOString() });
  return { key, ...saved };
}

export async function resetPolicy(key) {
  if (!(await policyRepo.get(key))) throw unknown();
  return { key, ...(await policyRepo.reset(key)) };
}

/** What the website needs to show: name, address, phones and the delivery rules. */
export async function publicShop() {
  const s = await settingsRepo.get();
  return { name: s.name, tagline: s.tagline, address: s.address, phones: s.phones, email: s.email, hours: s.hours, acceptOrders: s.acceptOrders, lowStockAt: s.lowStockAt, currency: "INR", delivery: { fee: s.deliveryFee, freeAbove: s.freeDeliveryAbove } };
}

export const getSettings = () => settingsRepo.get();
export const updateSettings = (patch) => settingsRepo.update(patch);
