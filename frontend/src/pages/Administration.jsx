import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { updateAdminCredentials } from "../service/auth.service";
import { updateAdminSchema } from "../schema/auth";
import { useAuthStore } from "../store/useAuthStore";

function Administration() {
  const navigate = useNavigate();
  const location = useLocation();
  const token = useAuthStore((state) => state.token);
  const role = useAuthStore((state) => state.role);
  const adminId = useAuthStore((state) => state.id);
  const adminEmail = useAuthStore((state) => state.email);
  const setAuth = useAuthStore((state) => state.setAuth);

  const [showToast, setShowToast] = useState(
    location.state?.loginSuccess || false,
  );

  const [showSecurity, setShowSecurity] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(updateAdminSchema),
    mode: "onChange",
    defaultValues: {
      email: adminEmail ?? "",
      password: "",
      confirmPassword: "",
    },
  });

  const updateAdminMutation = useMutation({
    mutationFn: ({ userId, credentials }) =>
      updateAdminCredentials(userId, credentials),
    onSuccess: ({ user, token, refreshToken }) => {
      setAuth({ ...user, token, refreshToken });
      reset({ email: user.email, password: "", confirmPassword: "" });
      setMessage("Administrator login details updated successfully!");
      setMessageType("success");
    },
    onError: (error) => {
      setMessage(
        error.response?.data?.message ||
          error.message ||
          "Unable to update administrator login details.",
      );
      setMessageType("error");
    },
  });

  useEffect(() => {
    if (!token || role !== "admin") {
      navigate("/", { replace: true });
    }
  }, [token, navigate, role]);

  useEffect(() => {
    if (showToast) {
      const timer = setTimeout(() => {
        setShowToast(false);
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [showToast]);

  function handleLogout() {
    localStorage.removeItem("pharmaflow_admin_session");

    window.dispatchEvent(new Event("pharmaflow-auth-changed"));

    navigate("/", { replace: true });
  }

  function handleSecuritySave(values) {
    setMessage("");
    const credentials = { email: values.email, password: values.password };
    updateAdminMutation.mutate({ userId: adminId, credentials });
  }

  if (!token) {
    return null;
  }

  return (
    <div className="p-6">
      {showToast && (
        <div className="mb-5 rounded-lg bg-green-100 p-4 font-medium text-green-700">
          Administrator logged in successfully!
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Administration</h1>

          <p className="mt-2 text-gray-500">
            Manage your pharmacy administration settings.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="rounded-lg bg-red-600 px-5 py-3 font-medium text-white hover:bg-red-700"
        >
          Logout
        </button>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-800">
            Manager Management
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Add, edit and delete pharmacy manager accounts.
          </p>

          <button
            type="button"
            onClick={() => navigate("/add-manager")}
            className="mt-5 rounded-lg bg-green-700 px-5 py-2 text-white hover:bg-green-800"
          >
            Manage Managers
          </button>
        </div>

        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-800">Security Settings</h2>

          <p className="mt-2 text-sm text-gray-500">
            Change your administrator email and password.
          </p>

          <button
            type="button"
            onClick={() => setShowSecurity(!showSecurity)}
            className="mt-5 rounded-lg bg-blue-700 px-5 py-2 text-white hover:bg-blue-800"
          >
            {showSecurity ? "Close Settings" : "Open Security Settings"}
          </button>
        </div>
      </div>

      <div className="mt-8 rounded-xl border bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-gray-800">Login Information</h2>

        <p className="mt-3 text-sm text-gray-500">Administrator Email</p>

        <p className="mt-1 font-semibold text-gray-800">{adminEmail}</p>

        <p className="mt-2 text-xs text-gray-400">
          Your password is not displayed.
        </p>
      </div>

      {showSecurity && (
        <div className="mt-8 rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-800">
            Update Administrator Login
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Enter your new administrator email and password.
          </p>

          <form
            onSubmit={handleSubmit(handleSecuritySave)}
            className="mt-6 max-w-xl space-y-5"
          >
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                New Email Address
              </label>

              <input
                type="email"
                {...register("email")}
                className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-600"
              />
              {errors.email && (
                <p className="mt-2 text-sm text-red-600">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                New Password
              </label>

              <input
                type="password"
                {...register("password")}
                placeholder="At least 8 characters"
                className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-600"
              />
              {errors.password && (
                <p className="mt-2 text-sm text-red-600">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Confirm New Password
              </label>

              <input
                type="password"
                {...register("confirmPassword")}
                placeholder="Enter password again"
                className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-600"
              />
              {errors.confirmPassword && (
                <p className="mt-2 text-sm text-red-600">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            {message && (
              <p
                className={`rounded-lg p-3 text-sm ${
                  messageType === "success"
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={updateAdminMutation.isPending}
              className="rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800"
            >
              {updateAdminMutation.isPending ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default Administration;
