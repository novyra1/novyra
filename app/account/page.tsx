"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type User = {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
};

export default function AccountPage() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      const response = await fetch("/api/customer/profile", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success || !data.user) {
        router.replace("/login");
        return;
      }

      setUser(data.user);
    } catch (error) {
      console.error("Profile error:", error);
      router.replace("/login");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    try {
      setLoggingOut(true);

      await fetch("/api/customer/logout", {
        method: "POST",
        credentials: "include",
      });

      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
      setLoggingOut(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-sm tracking-widest">
          LOADING...
        </p>
      </main>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <main className="min-h-screen bg-black text-white px-6 py-16">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <div>
            <h1 className="text-3xl font-semibold tracking-[0.2em]">
              NOVYRA
            </h1>

            <p className="text-gray-400 mt-2">
              My Account
            </p>
          </div>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="border border-white/20 px-5 py-2 rounded-lg text-sm hover:bg-white hover:text-black transition disabled:opacity-50"
          >
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>

        {/* Welcome */}
        <section className="border border-white/10 rounded-2xl p-8 mb-6">
          <p className="text-gray-400 text-sm mb-2">
            Welcome back
          </p>

          <h2 className="text-2xl font-medium">
            {user.firstName} {user.lastName}
          </h2>
        </section>

        {/* Profile */}
        <section className="border border-white/10 rounded-2xl p-8">
          <h2 className="text-xl font-medium mb-8">
            Profile Details
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            <div>
              <p className="text-gray-500 text-sm mb-2">
                First Name
              </p>

              <p className="text-white">
                {user.firstName}
              </p>
            </div>

            <div>
              <p className="text-gray-500 text-sm mb-2">
                Last Name
              </p>

              <p className="text-white">
                {user.lastName}
              </p>
            </div>

            <div>
              <p className="text-gray-500 text-sm mb-2">
                Email
              </p>

              <p className="text-white">
                {user.email}
              </p>
            </div>

            <div>
              <p className="text-gray-500 text-sm mb-2">
                Phone
              </p>

              <p className="text-white">
                {user.phone || "Not added"}
              </p>
            </div>

          </div>
        </section>

      </div>
    </main>
  );
}