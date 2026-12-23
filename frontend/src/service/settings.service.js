import apiRequest from "../utils/apiRequest";

export async function getPharmacySettings() {
  const { data } = await apiRequest.get("/settings");
  const settings = data.settings;
  if (settings === null) {
    return { name: "", phone: "", address: "" };
  }
  if (
    !settings ||
    typeof settings !== "object" ||
    typeof settings.name !== "string" ||
    typeof settings.phone !== "string" ||
    typeof settings.address !== "string"
  ) {
    throw new Error("The server returned invalid pharmacy settings.");
  }
  return {
    name: settings.name,
    phone: settings.phone,
    address: settings.address,
  };
}

export async function updatePharmacySettings(settings) {
  const { data } = await apiRequest.put("/settings", settings);
  if (
    !data.settings ||
    typeof data.settings !== "object"
  ) {
    throw new Error("The server returned invalid pharmacy settings.");
  }
  return data;
}
