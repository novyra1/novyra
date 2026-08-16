"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock3,
  LogOut,
  RefreshCw,
  ShieldCheck,
  XCircle,
  Package,
  CreditCard,
  User,
  Mail,
  Phone,
  MapPin,
  Copy,
} from "lucide-react";

type OrderStatus =
  | "PENDING_VERIFICATION"
  | "VERIFIED"
  | "REJECTED";

type Customer = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
};

type Order = {
  id: string;
  customer: Customer;
  amount: number;
  utr: string;
  upiId: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt?: string;
};

export default function AdminOrdersPage() {
  const router = useRouter();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // =========================================================
  // LOAD ORDERS
  // =========================================================

  const loadOrders = useCallback(
    async (showRefreshLoader = false) => {
      try {
        if (showRefreshLoader) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const response = await fetch("/api/orders", {
          method: "GET",
          cache: "no-store",
          credentials: "include",
        });

        if (response.status === 401) {
          window.location.replace(
            "/admin/orders/login"
          );
          return;
        }

        const text = await response.text();

        let data: {
          success?: boolean;
          orders?: Order[];
          message?: string;
        } = {};

        if (text.trim()) {
          try {
            data = JSON.parse(text);
          } catch {
            throw new Error(
              `Invalid server response (HTTP ${response.status}).`
            );
          }
        }

        if (!response.ok) {
          throw new Error(
            data.message ||
              `Failed to load orders (HTTP ${response.status}).`
          );
        }

        if (data.success !== true) {
          throw new Error(
            data.message || "Failed to load orders."
          );
        }

        setOrders(
          Array.isArray(data.orders)
            ? data.orders
            : []
        );
      } catch (error) {
        console.error(
          "Admin orders loading error:",
          error
        );

        setError(
          error instanceof Error
            ? error.message
            : "Unable to load orders."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [router]
  );

  // =========================================================
  // INITIAL LOAD
  // =========================================================

  useEffect(() => {
  let mounted = true;

  const initializeDashboard =
    async () => {
      try {
        setLoading(true);
        setError("");

        /*
         * STEP 1
         * Verify admin session first.
         */

        const authResponse =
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

        let authData: {
          authenticated?: boolean;
        } = {};

        try {
          authData =
            await authResponse.json();
        } catch {
          authData = {};
        }

        /*
         * Only redirect when the server
         * explicitly says unauthenticated.
         */

        if (
          !authResponse.ok ||
          authData.authenticated !== true
        ) {
          window.location.replace(
            "/admin/orders/login"
          );

          return;
        }

        /*
         * STEP 2
         * Session is valid.
         * Now load orders.
         */

        const ordersResponse =
          await fetch(
            "/api/orders",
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

        if (
          ordersResponse.status ===
          401
        ) {
          window.location.replace(
            "/admin/orders/login"
          );

          return;
        }

        const text =
          await ordersResponse.text();

        let data: {
          success?: boolean;
          orders?: Order[];
          message?: string;
        } = {};

        if (text.trim()) {
          try {
            data =
              JSON.parse(text);
          } catch {
            throw new Error(
              `Invalid server response (HTTP ${ordersResponse.status}).`
            );
          }
        }

        if (!ordersResponse.ok) {
          throw new Error(
            data.message ||
              `Failed to load orders (HTTP ${ordersResponse.status}).`
          );
        }

        if (
          data.success !== true
        ) {
          throw new Error(
            data.message ||
              "Failed to load orders."
          );
        }

        setOrders(
          Array.isArray(
            data.orders
          )
            ? data.orders
            : []
        );
      } catch (error) {
        if (!mounted) {
          return;
        }

        console.error(
          "Admin dashboard initialization error:",
          error
        );

        setError(
          error instanceof Error
            ? error.message
            : "Unable to load admin dashboard."
        );
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

  initializeDashboard();

  return () => {
    mounted = false;
  };
}, []);
  // =========================================================
  // UPDATE ORDER STATUS
  // =========================================================

  const updateOrderStatus = async (
    orderId: string,
    status: "VERIFIED" | "REJECTED"
  ) => {
    try {
      setActionLoading(`${orderId}-${status}`);
      setError("");
      setSuccess("");

      const response = await fetch("/api/orders", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        cache: "no-store",
        body: JSON.stringify({
          orderId,
          status,
        }),
      });

      if (response.status === 401) {
        window.location.replace(
          "/admin/orders/login"
        );
        return;
      }

      const text = await response.text();

      let data: {
        success?: boolean;
        message?: string;
        order?: Order;
      } = {};

      if (text.trim()) {
        try {
          data = JSON.parse(text);
        } catch {
          throw new Error(
            `Invalid server response (HTTP ${response.status}).`
          );
        }
      }

      if (!response.ok) {
        throw new Error(
          data.message ||
            `Unable to update order (HTTP ${response.status}).`
        );
      }

      if (data.success !== true) {
        throw new Error(
          data.message ||
            "Unable to update order."
        );
      }

      if (data.order) {
        setOrders((currentOrders) =>
          currentOrders.map((order) =>
            order.id === orderId
              ? data.order!
              : order
          )
        );
      } else {
        await loadOrders(true);
      }

      setSuccess(
        status === "VERIFIED"
          ? "Payment verified successfully."
          : "Payment rejected successfully."
      );
    } catch (error) {
      console.error(
        "Order status update error:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Unable to update order."
      );
    } finally {
      setActionLoading("");
    }
  };

  // =========================================================
  // LOGOUT
  // =========================================================

 const handleLogout = async () => {
  if (actionLoading === "logout") {
    return;
  }

  try {
    setActionLoading("logout");
    setError("");
    setSuccess("");

    const response = await fetch(
      "/api/orders/admin/logout",
      {
        method: "POST",
        credentials: "include",
        cache: "no-store",
      }
    );

    const text = await response.text();

    let data: {
      success?: boolean;
      message?: string;
    } = {};

    if (text.trim()) {
      try {
        data = JSON.parse(text);
      } catch {
        console.error(
          "Invalid logout response:",
          text
        );
      }
    }

    if (!response.ok) {
      throw new Error(
        data.message ||
          `Logout failed (HTTP ${response.status}).`
      );
    }

    if (data.success !== true) {
      throw new Error(
        data.message ||
          "Unable to logout."
      );
    }

    // Remove any client-side payment/session
    // information that should not affect admin auth.
    try {
      sessionStorage.clear();
    } catch (error) {
      console.error(
        "Session storage clear error:",
        error
      );
    }

    // IMPORTANT:
    // Force a real navigation to the login page.
    // This prevents the dashboard from remaining
    // in the browser history/state.
    window.location.replace(
      "/admin/orders/login"
    );
  } catch (error) {
    console.error(
      "Admin logout error:",
      error
    );

    setError(
      error instanceof Error
        ? error.message
        : "Unable to logout."
    );

    setActionLoading("");
  }
};

  // =========================================================
  // COPY TEXT
  // =========================================================

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setSuccess("Copied to clipboard.");
      
      setTimeout(() => {
        setSuccess("");
      }, 1500);
    } catch (error) {
      console.error(
        "Clipboard error:",
        error
      );
    }
  };

  // =========================================================
  // STATISTICS
  // =========================================================

  const pendingOrders = useMemo(
    () =>
      orders.filter(
        (order) =>
          order.status ===
          "PENDING_VERIFICATION"
      ).length,
    [orders]
  );

  const verifiedOrders = useMemo(
    () =>
      orders.filter(
        (order) =>
          order.status === "VERIFIED"
      ).length,
    [orders]
  );

  const rejectedOrders = useMemo(
    () =>
      orders.filter(
        (order) =>
          order.status === "REJECTED"
      ).length,
    [orders]
  );

  const verifiedAmount = useMemo(
    () =>
      orders
        .filter(
          (order) =>
            order.status === "VERIFIED"
        )
        .reduce(
          (total, order) =>
            total + Number(order.amount || 0),
          0
        ),
    [orders]
  );

  // =========================================================
  // DATE FORMAT
  // =========================================================

  const formatDate = (date: string) => {
    try {
      return new Date(date).toLocaleString(
        "en-IN",
        {
          dateStyle: "medium",
          timeStyle: "short",
        }
      );
    } catch {
      return date;
    }
  };

  // =========================================================
  // STATUS BADGE
  // =========================================================

  const StatusBadge = ({
    status,
  }: {
    status: OrderStatus;
  }) => {
    if (status === "VERIFIED") {
      return (
        <span className="inline-flex items-center gap-2 rounded-full border border-green-900 bg-green-950/40 px-3 py-1.5 text-xs font-semibold text-green-300">
          <CheckCircle2 size={14} />
          VERIFIED
        </span>
      );
    }

    if (status === "REJECTED") {
      return (
        <span className="inline-flex items-center gap-2 rounded-full border border-red-900 bg-red-950/40 px-3 py-1.5 text-xs font-semibold text-red-300">
          <XCircle size={14} />
          REJECTED
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-2 rounded-full border border-yellow-900 bg-yellow-950/40 px-3 py-1.5 text-xs font-semibold text-yellow-300">
        <Clock3 size={14} />
        PENDING
      </span>
    );
  };

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center px-6">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-zinc-800">
            <ShieldCheck
              size={32}
              className="animate-pulse text-white"
            />
          </div>

          <p className="mt-5 text-gray-500">
            Loading admin dashboard...
          </p>
        </div>
      </main>
    );
  }

  // =========================================================
  // DASHBOARD
  // =========================================================

  return (
    <main className="min-h-screen bg-black text-white">
      {/* =====================================================
          HEADER
      ===================================================== */}

      <header className="border-b border-zinc-900 bg-black/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-800">
              <ShieldCheck size={23} />
            </div>

            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-gray-500">
                NOVYRA
              </p>

              <h1 className="mt-1 text-xl font-bold">
                Admin Dashboard
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() =>
                loadOrders(true)
              }
              disabled={refreshing}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 px-4 py-2.5 text-sm font-semibold transition hover:border-zinc-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={
                  refreshing
                    ? "animate-spin"
                    : ""
                }
              />

              {refreshing
                ? "Refreshing..."
                : "Refresh"}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              disabled={
                actionLoading === "logout"
              }
              className="inline-flex items-center gap-2 rounded-xl border border-red-900 px-4 py-2.5 text-sm font-semibold text-red-300 transition hover:bg-red-950/40 disabled:opacity-50"
            >
              <LogOut size={17} />

              {actionLoading === "logout"
                ? "Logging out..."
                : "Logout"}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-8">
        {/* ===================================================
            TITLE
        =================================================== */}

        <div className="mb-8">
          <p className="text-sm text-gray-500">
            Welcome to the NOVYRA order management
            panel.
          </p>

          <h2 className="mt-2 text-3xl font-bold">
            Orders & Payment Verification
          </h2>
        </div>

        {/* ===================================================
            ERROR
        =================================================== */}

        {error && (
          <div className="mb-6 rounded-2xl border border-red-900 bg-red-950/30 p-4">
            <div className="flex items-start gap-3">
              <XCircle
                size={20}
                className="mt-0.5 text-red-400"
              />

              <div>
                <p className="font-semibold text-red-300">
                  Error
                </p>

                <p className="mt-1 text-sm text-red-400">
                  {error}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ===================================================
            SUCCESS
        =================================================== */}

        {success && (
          <div className="mb-6 rounded-2xl border border-green-900 bg-green-950/30 p-4">
            <div className="flex items-center gap-3">
              <CheckCircle2
                size={20}
                className="text-green-400"
              />

              <p className="text-sm font-semibold text-green-300">
                {success}
              </p>
            </div>
          </div>
        )}

        {/* ===================================================
            STAT CARDS
        =================================================== */}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">
                  Total Orders
                </p>

                <p className="mt-2 text-3xl font-bold">
                  {orders.length}
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-800">
                <Package size={21} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-yellow-900/60 bg-yellow-950/10 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-yellow-500">
                  Pending Verification
                </p>

                <p className="mt-2 text-3xl font-bold text-yellow-300">
                  {pendingOrders}
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-yellow-900">
                <Clock3
                  size={21}
                  className="text-yellow-400"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-green-900/60 bg-green-950/10 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-500">
                  Verified
                </p>

                <p className="mt-2 text-3xl font-bold text-green-300">
                  {verifiedOrders}
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-green-900">
                <CheckCircle2
                  size={21}
                  className="text-green-400"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-blue-900/60 bg-blue-950/10 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-400">
                  Verified Amount
                </p>

                <p className="mt-2 text-2xl font-bold text-blue-300">
                  ₹
                  {verifiedAmount.toLocaleString(
                    "en-IN"
                  )}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  {rejectedOrders} rejected
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-blue-900">
                <CreditCard
                  size={21}
                  className="text-blue-400"
                />
              </div>
            </div>
          </div>
        </div>

        {/* ===================================================
            ORDERS
        =================================================== */}

        <section className="mt-8">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold">
                All Orders
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Review UPI payment details and
                verify or reject customer payments.
              </p>
            </div>

            <span className="rounded-full border border-zinc-800 px-3 py-1 text-xs text-gray-400">
              {orders.length} orders
            </span>
          </div>

          {orders.length === 0 ? (
            <div className="rounded-3xl border border-zinc-800 bg-zinc-950 px-6 py-16 text-center">
              <Package
                size={40}
                className="mx-auto text-gray-700"
              />

              <h4 className="mt-5 text-lg font-semibold">
                No orders yet
              </h4>

              <p className="mt-2 text-sm text-gray-500">
                Customer orders will appear here
                once they are submitted.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {orders.map((order) => {
                const isPending =
                  order.status ===
                  "PENDING_VERIFICATION";

                const verifyLoading =
                  actionLoading ===
                  `${order.id}-VERIFIED`;

                const rejectLoading =
                  actionLoading ===
                  `${order.id}-REJECTED`;

                return (
                  <article
                    key={order.id}
                    className="overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950"
                  >
                    {/* ORDER HEADER */}

                    <div className="flex flex-col gap-4 border-b border-zinc-800 p-5 md:flex-row md:items-center md:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-3">
                          <h4 className="font-bold">
                            {order.id}
                          </h4>

                          <StatusBadge
                            status={
                              order.status
                            }
                          />
                        </div>

                        <p className="mt-2 text-xs text-gray-600">
                          Created:{" "}
                          {formatDate(
                            order.createdAt
                          )}
                        </p>
                      </div>

                      <div className="text-left md:text-right">
                        <p className="text-xs text-gray-500">
                          Order Amount
                        </p>

                        <p className="mt-1 text-2xl font-bold">
                          ₹
                          {Number(
                            order.amount
                          ).toLocaleString(
                            "en-IN"
                          )}
                        </p>
                      </div>
                    </div>

                    {/* ORDER CONTENT */}

                    <div className="grid gap-6 p-5 lg:grid-cols-3">
                      {/* CUSTOMER */}

                      <div className="rounded-2xl border border-zinc-800 p-5">
                        <div className="mb-4 flex items-center gap-2">
                          <User
                            size={18}
                            className="text-gray-400"
                          />

                          <h5 className="font-semibold">
                            Customer
                          </h5>
                        </div>

                        <div className="space-y-3 text-sm">
                          <p className="font-semibold">
                            {
                              order.customer
                                ?.firstName
                            }{" "}
                            {
                              order.customer
                                ?.lastName
                            }
                          </p>

                          <div className="flex gap-2 text-gray-400">
                            <Mail
                              size={16}
                              className="mt-0.5 shrink-0"
                            />

                            <span className="break-all">
                              {
                                order.customer
                                  ?.email
                              }
                            </span>
                          </div>

                          <div className="flex gap-2 text-gray-400">
                            <Phone
                              size={16}
                              className="mt-0.5 shrink-0"
                            />

                            <span>
                              {
                                order.customer
                                  ?.phone
                              }
                            </span>
                          </div>

                          <div className="flex gap-2 text-gray-400">
                            <MapPin
                              size={16}
                              className="mt-0.5 shrink-0"
                            />

                            <span>
                              {
                                order.customer
                                  ?.address
                              }
                              <br />
                              {
                                order.customer
                                  ?.city
                              }
                              ,{" "}
                              {
                                order.customer
                                  ?.state
                              }{" "}
                              -{" "}
                              {
                                order.customer
                                  ?.pincode
                              }
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* PAYMENT */}

                      <div className="rounded-2xl border border-zinc-800 p-5">
                        <div className="mb-4 flex items-center gap-2">
                          <CreditCard
                            size={18}
                            className="text-gray-400"
                          />

                          <h5 className="font-semibold">
                            Payment Details
                          </h5>
                        </div>

                        <div className="space-y-4 text-sm">
                          <div>
                            <p className="text-xs text-gray-600">
                              UPI ID
                            </p>

                            <div className="mt-1 flex items-center justify-between gap-2">
                              <p className="break-all text-gray-300">
                                {
                                  order.upiId
                                }
                              </p>

                              <button
                                type="button"
                                onClick={() =>
                                  copyText(
                                    order.upiId
                                  )
                                }
                                className="shrink-0 rounded-lg border border-zinc-800 p-2 hover:border-zinc-600"
                                title="Copy UPI ID"
                              >
                                <Copy
                                  size={14}
                                />
                              </button>
                            </div>
                          </div>

                          <div>
                            <p className="text-xs text-gray-600">
                              UTR / Transaction ID
                            </p>

                            <div className="mt-1 flex items-center justify-between gap-2">
                              <p className="break-all font-mono text-gray-300">
                                {order.utr}
                              </p>

                              <button
                                type="button"
                                onClick={() =>
                                  copyText(
                                    order.utr
                                  )
                                }
                                className="shrink-0 rounded-lg border border-zinc-800 p-2 hover:border-zinc-600"
                                title="Copy UTR"
                              >
                                <Copy
                                  size={14}
                                />
                              </button>
                            </div>
                          </div>

                          <div>
                            <p className="text-xs text-gray-600">
                              Amount
                            </p>

                            <p className="mt-1 font-semibold text-white">
                              ₹
                              {Number(
                                order.amount
                              ).toLocaleString(
                                "en-IN"
                              )}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* ACTIONS */}

                      <div className="rounded-2xl border border-zinc-800 p-5">
                        <h5 className="font-semibold">
                          Payment Verification
                        </h5>

                        <p className="mt-2 text-sm leading-6 text-gray-500">
                          Verify the payment using
                          your payment records before
                          approving the order.
                        </p>

                        {isPending ? (
                          <div className="mt-6 space-y-3">
                            <button
                              type="button"
                              onClick={() =>
                                updateOrderStatus(
                                  order.id,
                                  "VERIFIED"
                                )
                              }
                              disabled={
                                !!actionLoading
                              }
                              className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 font-semibold text-black transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <CheckCircle2
                                size={18}
                              />

                              {verifyLoading
                                ? "Verifying..."
                                : "Verify Payment"}
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                updateOrderStatus(
                                  order.id,
                                  "REJECTED"
                                )
                              }
                              disabled={
                                !!actionLoading
                              }
                              className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-900 px-4 py-3 font-semibold text-red-300 transition hover:bg-red-950/40 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <XCircle
                                size={18}
                              />

                              {rejectLoading
                                ? "Rejecting..."
                                : "Reject Payment"}
                            </button>
                          </div>
                        ) : (
                          <div className="mt-6 rounded-xl border border-zinc-800 bg-black p-4">
                            <div className="flex items-center gap-2">
                              {order.status ===
                              "VERIFIED" ? (
                                <CheckCircle2
                                  size={18}
                                  className="text-green-400"
                                />
                              ) : (
                                <XCircle
                                  size={18}
                                  className="text-red-400"
                                />
                              )}

                              <p className="text-sm font-semibold">
                                Payment{" "}
                                {order.status ===
                                "VERIFIED"
                                  ? "verified"
                                  : "rejected"}
                              </p>
                            </div>

                            {order.updatedAt && (
                              <p className="mt-2 text-xs text-gray-600">
                                Updated:{" "}
                                {formatDate(
                                  order.updatedAt
                                )}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}