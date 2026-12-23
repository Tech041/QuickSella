import { Settings } from "./settings.model";
import type { PharmacySettings } from "./settings.types";

export function getPharmacySettings() {
  return Settings.findOne({ key: "pharmacy" }).lean();
}

export function upsertPharmacySettings(input: PharmacySettings) {
  return Settings.findOneAndUpdate(
    { key: "pharmacy" },
    { $set: { ...input, key: "pharmacy" } },
    { new: true, upsert: true, runValidators: true },
  ).lean();
}
