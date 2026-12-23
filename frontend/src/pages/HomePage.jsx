import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-blue-950 via-blue-800 to-cyan-700 p-6">
      <div className="w-full max-w-3xl rounded-3xl bg-white p-8 text-center shadow-2xl md:p-12">
        <div className="mb-6 flex justify-center">
          <img src="/quicksella_logo.png" className="h-10 w-24" />
        </div>

        <h1 className="text-4xl font-bold text-blue-900">QuickSella</h1>

        <p className="mt-3 text-gray-500">Sales Management System</p>

        <div className="my-8">
          <h2 className="text-2xl font-bold text-gray-800">
            Welcome to QuickSella
          </h2>

          <p className="mx-auto mt-3 max-w-lg leading-7 text-gray-500">
            Manage sales operations with ease. Please select your login option
            to continue.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <Link
            to="/admin-login"
            className="rounded-2xl border-2 border-blue-600 p-6 transition hover:bg-blue-50"
          >
            <div className="mb-3 text-3xl">🛡️</div>

            <h3 className="text-lg font-bold text-blue-900">
              Administrator Login
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Access administration and manage pharmacy managers.
            </p>

            <span className="mt-5 inline-block rounded-lg bg-blue-600 px-5 py-2 text-white">
              Administrator
            </span>
          </Link>

          <Link
            to="/manager-login"
            className="rounded-2xl border-2 border-cyan-600 p-6 transition hover:bg-cyan-50"
          >
            <div className="mb-3 text-3xl">👤</div>

            <h3 className="text-lg font-bold text-cyan-900">Manager Login</h3>

            <p className="mt-2 text-sm text-gray-500">
              Sign in to access your manager dashboard.
            </p>

            <span className="mt-5 inline-block rounded-lg bg-cyan-600 px-5 py-2 text-white">
              Manager
            </span>
          </Link>
        </div>

        <p className="mt-10 text-xs text-gray-400">
          QuickSellla © 2026. All rights reserved.
        </p>
      </div>
    </div>
  );
}

export default Home;
