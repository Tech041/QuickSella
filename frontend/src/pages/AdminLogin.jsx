import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, Link } from "react-router-dom";
import { loginSchema } from "../schema/auth";
import { useForm } from "react-hook-form";
import { useAuthStore } from "../store/useAuthStore";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { loginUser } from "../service/auth.service";

function AdminLogin() {
  const navigate = useNavigate();

  const setAuth = useAuthStore((state) => state.setAuth);

  const loginMutation = useMutation({
    mutationFn: loginUser,
    onSuccess: ({ user, token, refreshToken, message }) => {
      setAuth({ ...user, token, refreshToken });
      toast.success(message);
      navigate(user.role === "admin" ? "/administration" : "/", {
        replace: true,
      });
    },
  });
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
    defaultValues: { email: "", password: "" },
  });

  function onSubmit(values) {
    loginMutation.mutate(values);
  }
  return (
    <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-blue-950 via-blue-800 to-cyan-700 p-5">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
        <div className="mb-6 text-center">
          <div className="mb-3 text-5xl">🛡️</div>

          <h1 className="text-2xl font-bold text-blue-900">
            Administrator Login
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Sign in to access PharmaFlow Administration.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Administrator Email
            </label>

            <input
              type="email"
              {...register("email", { required: true })}
              placeholder="Enter administrator email"
              className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-600"
            />
          </div>
          {errors.email && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {errors.email.message}
            </p>
          )}

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Password
            </label>

            <input
              type="password"
              {...register("password", { required: true })}
              placeholder="Enter password"
              className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-600"
            />
          </div>

          {errors.password && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {errors.password.message}
            </p>
          )}

          <button
            type="submit"
            disabled={loginMutation.isPending}
            className="w-full rounded-lg bg-blue-700 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
          >
            {loginMutation.isPending
              ? "Signing in..."
              : "Login as Administrator"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link to="/" className="text-sm text-blue-700 hover:underline">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default AdminLogin;
