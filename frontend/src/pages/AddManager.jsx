import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { createManager, deleteManager, listManagers } from "../service/auth.service";
import { createManagerSchema } from "../schema/auth";
import { useAuthStore } from "../store/useAuthStore";

function AddManager() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const token = useAuthStore((state) => state.token);
  const role = useAuthStore((state) => state.role);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(createManagerSchema),
    mode: "onChange",
    defaultValues: {
      username: "",
      email: "",
      password: "",
    },
  });

  const {
    data: managers = [],
    isPending: isLoadingManagers,
    isError: hasManagerLoadError,
    error: managerLoadError,
  } = useQuery({
    queryKey: ["managers"],
    queryFn: listManagers,
    enabled: Boolean(token) && role === "admin",
  });

  const createManagerMutation = useMutation({
    mutationFn: createManager,
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: ["managers"] });
      reset();
      toast.success(result.message || "Manager account created successfully.");
    },
  });

  const deleteManagerMutation = useMutation({
    mutationFn: deleteManager,
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: ["managers"] });
      toast.success(result.message || "Manager account deleted successfully.");
    },
  });

  useEffect(() => {
    if (!token || role !== "admin") {
      navigate("/", { replace: true });
    }
  }, [token, role, navigate]);

  function onSubmit(values) {
    createManagerMutation.mutate(values);
  }

  function handleDelete(manager) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${manager.username}?`,
    );
    if (confirmed) {
      deleteManagerMutation.mutate(manager.id);
    }
  }

  if (!token || role !== "admin") {
    return null;
  }

  return (
    <div className="space-y-8 p-6">
      <button
        type="button"
        onClick={() => navigate("/administration")}
        className="font-semibold text-green-700 hover:underline"
      >
        ← Back to Administration
      </button>

      <div>
        <h1 className="text-3xl font-bold text-gray-800">Manager Management</h1>
        <p className="mt-2 text-gray-500">
          Create and manage pharmacy manager accounts.
        </p>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-gray-800">Create New Manager</h2>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-6 space-y-5"
          noValidate
        >
          <div>
            <label
              htmlFor="manager-username"
              className="mb-2 block font-medium"
            >
              Full Name
            </label>
            <input
              id="manager-username"
              type="text"
              {...register("username")}
              placeholder="Enter manager's full name"
              className="w-full rounded-lg border p-3 outline-none focus:border-green-600"
            />
            {errors.username && (
              <p className="mt-2 text-sm text-red-600">
                {errors.username.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="manager-email" className="mb-2 block font-medium">
              Email Address
            </label>
            <input
              id="manager-email"
              type="email"
              {...register("email")}
              placeholder="Enter manager's email"
              className="w-full rounded-lg border p-3 outline-none focus:border-green-600"
            />
            {errors.email && (
              <p className="mt-2 text-sm text-red-600">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="manager-password"
              className="mb-2 block font-medium"
            >
              Manager Password
            </label>
            <input
              id="manager-password"
              type="password"
              {...register("password")}
              placeholder="Create a password"
              className="w-full rounded-lg border p-3 outline-none focus:border-green-600"
            />
            {errors.password && (
              <p className="mt-2 text-sm text-red-600">
                {errors.password.message}
              </p>
            )}
          </div>

          {createManagerMutation.isError && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {createManagerMutation.error.response?.data?.message ||
                createManagerMutation.error.message}
            </p>
          )}

          <button
            type="submit"
            disabled={createManagerMutation.isPending}
            className="rounded-lg bg-green-700 px-6 py-3 font-semibold text-white hover:bg-green-800 disabled:opacity-60"
          >
            {createManagerMutation.isPending
              ? "Creating..."
              : "Create Manager"}
          </button>
        </form>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-800">
            Registered Managers
          </h2>

          <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-800">
            {managers.length} Managers
          </span>
        </div>

        {isLoadingManagers ? (
          <p className="py-8 text-center text-gray-500">
            Loading managers...
          </p>
        ) : hasManagerLoadError ? (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {managerLoadError.response?.data?.message ||
              managerLoadError.message}
          </p>
        ) : deleteManagerMutation.isError ? (
          <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {deleteManagerMutation.error.response?.data?.message ||
              deleteManagerMutation.error.message}
          </p>
        ) : managers.length === 0 ? (
          <p className="py-8 text-center text-gray-500">
            No manager accounts have been created yet.
          </p>
        ) : (
          <div className="space-y-4">
            {managers.map((manager) => (
              <div
                key={manager.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4"
              >
                <div>
                  <h3 className="font-bold text-gray-800">
                    {manager.username}
                  </h3>
                  <p className="text-sm text-gray-500">{manager.email}</p>
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(manager)}
                  disabled={deleteManagerMutation.isPending}
                  className="rounded-lg bg-red-100 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-200 disabled:opacity-60"
                >
                  {deleteManagerMutation.isPending
                    ? "Deleting..."
                    : "Delete"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default AddManager;
