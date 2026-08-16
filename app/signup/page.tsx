"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SignupPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !form.firstName ||
      !form.lastName ||
      !form.email ||
      !form.phone ||
      !form.password ||
      !form.confirmPassword
    ) {
      setError(
        "Please fill in all fields."
      );
      return;
    }

    if (
      form.password !==
      form.confirmPassword
    ) {
      setError(
        "Passwords do not match."
      );
      return;
    }

    if (form.password.length < 8) {
      setError(
        "Password must be at least 8 characters long."
      );
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(
        "/api/customer/signup",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            firstName:
              form.firstName,
            lastName:
              form.lastName,
            email:
              form.email,
            phone:
              form.phone,
            password:
              form.password,
          }),
        }
      );

      const data =
        await res.json();

      if (!res.ok || !data.success) {
        setError(
          data.message ||
            "Unable to create account."
        );
        return;
      }

      setSuccess(
        "Account created successfully."
      );

      setTimeout(() => {
        router.push("/login");
      }, 700);
    } catch (error) {
      console.error(
        "Signup error:",
        error
      );

      setError(
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md">

        <div className="mb-8 text-center">
          <Link
            href="/"
            className="text-3xl font-bold tracking-[0.25em]"
          >
            NOVYRA
          </Link>

          <h1 className="mt-8 text-3xl font-semibold">
            Create Account
          </h1>

          <p className="mt-2 text-sm text-white/60">
            Create your NOVYRA customer account
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          <div className="grid grid-cols-2 gap-4">

            <div>
              <label className="mb-2 block text-sm text-white/70">
                First Name
              </label>

              <input
                name="firstName"
                type="text"
                value={form.firstName}
                onChange={handleChange}
                disabled={loading}
                className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 outline-none transition focus:border-white/50 disabled:opacity-50"
                placeholder="First name"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-white/70">
                Last Name
              </label>

              <input
                name="lastName"
                type="text"
                value={form.lastName}
                onChange={handleChange}
                disabled={loading}
                className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 outline-none transition focus:border-white/50 disabled:opacity-50"
                placeholder="Last name"
              />
            </div>

          </div>

          <div>
            <label className="mb-2 block text-sm text-white/70">
              Email
            </label>

            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              disabled={loading}
              className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 outline-none transition focus:border-white/50 disabled:opacity-50"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-white/70">
              Phone Number
            </label>

            <input
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              disabled={loading}
              className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 outline-none transition focus:border-white/50 disabled:opacity-50"
              placeholder="Phone number"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-white/70">
              Password
            </label>

            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              disabled={loading}
              className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 outline-none transition focus:border-white/50 disabled:opacity-50"
              placeholder="Minimum 8 characters"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-white/70">
              Confirm Password
            </label>

            <input
              name="confirmPassword"
              type="password"
              value={form.confirmPassword}
              onChange={handleChange}
              disabled={loading}
              className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 outline-none transition focus:border-white/50 disabled:opacity-50"
              placeholder="Confirm password"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          {success && (
            <div className="rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-green-300">
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-white px-5 py-3.5 font-semibold text-black transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading
              ? "Creating Account..."
              : "Create Account"}
          </button>

        </form>

        <p className="mt-7 text-center text-sm text-white/60">
          Already have an account?{" "}
          <Link
            href="/login"
            className="text-white underline underline-offset-4"
          >
            Login
          </Link>
        </p>

      </div>
    </main>
  );
}