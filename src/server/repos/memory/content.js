import { DEFAULT_POLICIES } from "@/lib/policies";
import { copy, db } from "./db";

/** POLICY PAGES (terms, privacy) and SHOP SETTINGS. Both are tiny documents: one record per key. */
export const policyRepo = {
  async keys() { return Object.keys(DEFAULT_POLICIES); },
  async get(key) { return Object.hasOwn(db.policies, key) ? copy(db.policies[key]) : null; }, // hasOwn: "constructor" etc. are not policies
  async save(key, policy) { db.policies[key] = copy(policy); return copy(policy); },
  async reset(key) { db.policies[key] = copy(DEFAULT_POLICIES[key]); return copy(db.policies[key]); },
};

export const settingsRepo = {
  async get() { return copy(db.settings); },
  async update(patch) { Object.assign(db.settings, patch); return copy(db.settings); },
};
