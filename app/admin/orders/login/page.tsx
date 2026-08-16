"use client";

import {
  FormEvent,
  useEffect,
  useState,
} from "react";
import {
  Lock,
  ShieldCheck,
} from "lucide-react";

export default function AdminLoginPage() {
  const [password, setPassword] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [checking, setChecking] =
    useState(true);

  const [error, setError] =
    useState("");

  /*
   * =========================================================
   * CHECK EXISTING SESSION
   * =========================================================
   */

  useEffect(() => {
    let mounted = true;

    const checkSession =
      async () => {
        try {
          const response =
            await fetch(
              "/api/orders/admin/status",
              {
                method: "GET",
                credentials: "include",
                cache: "no-store",
                headers: {
                  "Cache-Control":
                    "no-cache",
                },
              }
            );

          if (!mounted) {
            return;
          }

          let data: {
            authenticated?: boolean;
          } = {};

          try {
            data =
              await response.json();
          } catch {
            data = {};
          }

          /*
           * If already authenticated,
           * go to dashboard.
           *
           * IMPORTANT:
           * Use full navigation so the browser
           * sends the HttpOnly cookie normally.
           */

          if (
            response.ok &&
            data.authenticated === true
          ) {
            window.location.replace(
              "/admin/orders"
            );

            return;
          }
        } catch (error) {
          console.error(
            "Admin session check error:",
            error
          );
        } finally {
          if (mounted) {
            setChecking(false);
          }
        }
      };

    checkSession();

    return () => {
      mounted = false;
    };
  }, []);

  /*
   * =========================================================
   * LOGIN
   * =========================================================
   */

  const handleLogin = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (loading) {
      return;
    }

    const cleanPassword =
      password.trim();

    if (!cleanPassword) {
      setError(
        "Please enter the admin password."
      );

      return;
    }

    try {
      setLoading(true);
      setError("");

      const response =
        await fetch(
          "/api/orders/admin/login",
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
            },
            credentials: "include",
            cache: "no-store",
            body: JSON.stringify({
              password:
                cleanPassword,
            }),
          }
        );

      const text =
        await response.text();

      let data: {
        success?: boolean;
        message?: string;
      } = {};

      if (text.trim()) {
        try {
          data =
            JSON.parse(text);
        } catch {
          throw new Error(
            `Invalid server response (HTTP ${response.status}).`
          );
        }
      }

      if (!response.ok) {
        throw new Error(
          data.message ||
            `Admin login failed (HTTP ${response.status}).`
        );
      }

      if (
        data.success !== true
      ) {
        throw new Error(
          data.message ||
            "Admin login failed."
        );
      }

      /*
       * Login successful.
       *
       * The server has now set the HttpOnly
       * admin session cookie.
       */

      setPassword("");
      setError("");

      /*
       * Full navigation.
       *
       * Do NOT use router.push/replace here.
       */

      window.location.href =
        "/admin/orders";
    } catch (error) {
      console.error(
        "Admin login error:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Unable to login."
      );

      setLoading(false);
    }
  };

  /*
   * =========================================================
   * CHECKING SESSION SCREEN
   * =========================================================
   */

  if (checking) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center px-6">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 border border-zinc-800 rounded-2xl">
            <ShieldCheck
              size={32}
              className="text-gray-400"
            />
          </div>

          <p className="text-gray-500 mt-5">
            Checking admin session...
          </p>
        </div>
      </main>
    );
  }

  /*
   * =========================================================
   * LOGIN PAGE
   * =========================================================
   */

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center px-6">
      <div className="w-full max-w-md">

        {/* HEADER */}

        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 border border-zinc-800 rounded-2xl">
            <ShieldCheck
              size={32}
              className="text-white"
            />
          </div>

          <p className="uppercase tracking-[0.4em] text-gray-500 text-xs mt-6">
            NOVYRA ADMIN
          </p>

          <h1 className="text-4xl font-bold mt-4">
            Admin Login
          </h1>

          <p className="text-gray-500 mt-3">
            Sign in to manage orders and
            payment verification.
          </p>
        </div>

        {/* LOGIN CARD */}

        <div className="border border-zinc-800 rounded-3xl p-8 mt-10">
          <form
            onSubmit={handleLogin}
          >

            {/* PASSWORD LABEL */}

            <label
              htmlFor="admin-password"
              className="block text-sm font-semibold mb-3"
            >
              Admin Password
            </label>

            {/* PASSWORD INPUT */}

            <div className="relative">
              <Lock
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
              />

              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(event) =>
                  setPassword(
                    event.target.value
                  )
                }
                placeholder="Enter admin password"
                autoComplete="current-password"
                disabled={loading}
                autoFocus
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-12 py-4 outline-none focus:border-white transition disabled:opacity-50"
              />
            </div>

            {/* ERROR */}

            {error && (
              <div className="mt-4 border border-red-900 bg-red-950/30 rounded-xl p-4">
                <p className="text-red-300 text-sm">
                  {error}
                </p>
              </div>
            )}

            {/* LOGIN BUTTON */}

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-6 bg-white text-black py-4 rounded-xl font-semibold hover:bg-gray-200 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading
                ? "SIGNING IN..."
                : "SIGN IN"}
            </button>
          </form>
        </div>

        {/* FOOTER */}

        <p className="text-center text-gray-700 text-xs mt-8">
          NOVYRA Admin Panel
        </p>

      </div>
    </main>
  );
}