"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading) return;

    setError("");

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      console.log("LOGIN: submitting...");

      const response = await fetch(
        "/api/customer/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          cache: "no-store",
          body: JSON.stringify({
            email: cleanEmail,
            password,
          }),
        }
      );

      console.log(
        "LOGIN: API response status:",
        response.status
      );

      const data = await response.json();

      console.log("LOGIN: API response:", data);

      if (!response.ok || !data.success) {
        setError(
          data.message ||
            "Invalid email or password."
        );

        setLoading(false);
        return;
      }

      console.log(
        "LOGIN: successful, redirecting to account..."
      );

      /*
       * Use a full browser redirect here.
       *
       * This guarantees that the newly-created
       * customer cookie is available when /account
       * loads.
       */

      window.location.href = "/account";
    } catch (error) {
      console.error(
        "LOGIN: request failed:",
        error
      );

      setError(
        "Unable to login right now. Please try again."
      );

      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center px-5 py-12">

      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-10">

          <Link
            href="/"
            className="inline-block text-3xl font-bold tracking-[0.3em]"
          >
            NOVYRA
          </Link>

          <h1 className="mt-8 text-3xl font-semibold">
            Welcome Back
          </h1>

          <p className="mt-2 text-sm text-white/60">
            Login to your NOVYRA account
          </p>

        </div>

        {/* Login Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          {/* Email */}
          <div>

            <label
              htmlFor="email"
              className="mb-2 block text-sm text-white/70"
            >
              Email
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              placeholder="you@example.com"
              autoComplete="email"
              disabled={loading}
              required
              className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/50 disabled:opacity-50"
            />

          </div>

          {/* Password */}
          <div>

            <label
              htmlFor="password"
              className="mb-2 block text-sm text-white/70"
            >
              Password
            </label>

            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              placeholder="Enter your password"
              autoComplete="current-password"
              disabled={loading}
              required
              className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white outline-none transition focus:border-white/50 disabled:opacity-50"
            />

          </div>

          {/* Error */}
          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-white px-5 py-3.5 font-semibold text-black transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading
              ? "Logging In..."
              : "Login"}
          </button>

        </form>

        {/* Signup */}
        <p className="mt-7 text-center text-sm text-white/60">

          Don't have an account?{" "}

          <Link
            href="/signup"
            className="text-white underline underline-offset-4"
          >
            Create Account
          </Link>

        </p>

      </div>

    </main>
  );
}