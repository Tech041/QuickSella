import type { UpdateSettingsInput } from "../../utils/validator";
import {
  getPharmacySettings,
  upsertPharmacySettings,
} from "./settings.repository";

export function listPharmacySettingsService() {
  return getPharmacySettings();
}

export function updatePharmacySettingsService(input: UpdateSettingsInput) {
  return upsertPharmacySettings(input);
}
