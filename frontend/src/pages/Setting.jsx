import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getPharmacySettings,
  updatePharmacySettings,
} from "../service/settings.service";
import { useAuthStore } from "../store/useAuthStore";

function Settings() {
  const queryClient = useQueryClient();
  const token = useAuthStore((state) => state.token);
  const [contactDraft, setContactDraft] = useState(null);
  const [editing, setEditing] = useState(null);

  const settingsQuery = useQuery({
    queryKey: ["settings"],
    queryFn: getPharmacySettings,
    enabled: Boolean(token),
  });
  const contact = contactDraft ??
    settingsQuery.data ?? {
      name: "",
      phone: "",
      address: "",
    };
  const isEditing = editing ?? !settingsQuery.data?.name;

  const saveMutation = useMutation({
    mutationFn: updatePharmacySettings,
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: ["settings"] });
      setContactDraft(null);
      setEditing(false);
      localStorage.removeItem("pharmaflow_contact");
      toast.success(result.message || "Pharmacy details saved successfully.");
    },
  });

  function handleChange(e) {
    setContactDraft({
      ...contact,
      [e.target.name]: e.target.value,
    });
  }

  function handleSave(e) {
    e.preventDefault();
    if (
      !contact.name.trim() ||
      !contact.phone.trim() ||
      !contact.address.trim()
    ) {
      toast.warning("Please complete all pharmacy contact details.");
      return;
    }
    saveMutation.mutate({
      name: contact.name.trim(),
      phone: contact.phone.trim(),
      address: contact.address.trim(),
    });
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Settings</h1>
        <p className="text-gray-500">
          Information and contact details for QuickSella.
        </p>
      </div>

      <section className="rounded-xl bg-white p-6 shadow-sm">
        <h2 className="mb-3 text-lg font-semibold text-gray-800">
          About PharmaFlow
        </h2>
        <p className="leading-7 text-gray-600">
          QuickSella is a sales management application designed to make daily
          pharmacy operations easier. It helps pharmacies manage medicines,
          inventory, sales, purchases, suppliers, customers, expenses and
          business reports in one place.
        </p>
      </section>

      <section className="rounded-xl bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-gray-800">
          Pharmacy Contact Details
        </h2>

        {settingsQuery.isPending ? (
          <p className="text-gray-500">Loading pharmacy details...</p>
        ) : settingsQuery.isError ? (
          <p className="text-red-600">Unable to load pharmacy details.</p>
        ) : !isEditing ? (
          <div className="space-y-3 text-gray-600">
            <p>
              <strong>Pharmacy Name:</strong> {contact.name}
            </p>
            <p>
              <strong>Phone Number:</strong> {contact.phone}
            </p>
            <p>
              <strong>Address:</strong> {contact.address}
            </p>

            <button
              onClick={() => setEditing(true)}
              className="mt-3 rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
            >
              Edit Details
            </button>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
            <input
              name="name"
              value={contact.name || ""}
              onChange={handleChange}
              placeholder="Pharmacy name"
              className="w-full rounded-lg border p-3"
              required
            />

            <input
              name="phone"
              value={contact.phone || ""}
              onChange={handleChange}
              placeholder="Pharmacy phone number"
              className="w-full rounded-lg border p-3"
              required
            />

            <textarea
              name="address"
              value={contact.address || ""}
              onChange={handleChange}
              placeholder="Pharmacy address"
              rows="3"
              className="w-full rounded-lg border p-3"
              required
            />

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={saveMutation.isPending}
                className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saveMutation.isPending ? "Saving..." : "Save Details"}
              </button>

              {settingsQuery.data?.name && (
                <button
                  type="button"
                  onClick={() => {
                    setContactDraft(null);
                    setEditing(false);
                  }}
                  className="rounded-lg bg-gray-200 px-5 py-2 text-gray-700"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        )}
      </section>

      <section className="rounded-xl bg-white p-6 shadow-sm">
        <h2 className="mb-3 text-lg font-semibold text-gray-800">
          Contact & Support
        </h2>
        <p className="text-gray-600">
          For pharmacy enquiries or assistance, use the pharmacy contact details
          displayed above.
        </p>
      </section>
    </div>
  );
}

export default Settings;
