"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Lock, ShoppingBag } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCart } from "../components/cart/CartContext";

type Customer = {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
};

type CheckoutForm = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
};

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, cartTotal } = useCart();

  const [loadingProfile, setLoadingProfile] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState<CheckoutForm>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  /*
   * ========================================================
   * LOAD CUSTOMER PROFILE
   * ========================================================
   */

  useEffect(() => {
    async function loadCustomer() {
      try {
        const response = await fetch(
          "/api/customer/profile",
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          }
        );

        const data = await response.json();

        /*
         * User must be logged in
         */

        if (
          !response.ok ||
          !data.success ||
          !data.user
        ) {
          router.replace(
            "/login?redirect=/checkout"
          );
          return;
        }

        const customer: Customer = data.user;

        /*
         * Fill EVERYTHING from MongoDB.
         */

        setForm({
          firstName:
            customer.firstName || "",

          lastName:
            customer.lastName || "",

          email:
            customer.email || "",

          phone:
            customer.phone || "",

          address:
            customer.address || "",

          city:
            customer.city || "",

          state:
            customer.state || "",

          pincode:
            customer.pincode || "",
        });
      } catch (error) {
        console.error(
          "Checkout profile error:",
          error
        );

        router.replace(
          "/login?redirect=/checkout"
        );
      } finally {
        setLoadingProfile(false);
      }
    }

    loadCustomer();
  }, [router]);

  /*
   * ========================================================
   * HANDLE INPUT
   * ========================================================
   */

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  /*
   * ========================================================
   * SUBMIT CHECKOUT
   * ========================================================
   */

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (submitting) return;

    try {
      setSubmitting(true);

      /*
       * Save customer information temporarily
       * for payment page.
       */

      localStorage.setItem(
        "novyra-customer",
        JSON.stringify(form)
      );

      /*
       * Save current order amount.
       */

      localStorage.setItem(
        "novyra-order-total",
        cartTotal.toString()
      );

      /*
       * Go to payment page.
       */

      window.location.href = "/payment";
    } catch (error) {
      console.error(
        "Checkout error:",
        error
      );

      setSubmitting(false);
    }
  }

  /*
   * ========================================================
   * EMPTY CART
   * ========================================================
   */

  if (cart.length === 0) {
    return (
      <main className="min-h-screen bg-black text-white pt-32 pb-20">
        <div className="max-w-4xl mx-auto px-6 text-center">

          <ShoppingBag
            size={55}
            className="mx-auto text-gray-500"
          />

          <h1 className="text-4xl font-bold mt-8">
            Your Cart Is Empty
          </h1>

          <p className="text-gray-500 mt-4">
            Add something to your cart before
            checking out.
          </p>

          <Link
            href="/"
            className="inline-flex items-center gap-2 mt-8 bg-white text-black px-8 py-4 font-semibold hover:bg-gray-200 transition"
          >
            <ArrowLeft size={18} />
            Continue Shopping
          </Link>

        </div>
      </main>
    );
  }

  /*
   * ========================================================
   * LOADING PROFILE
   * ========================================================
   */

  if (loadingProfile) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center">

        <div className="text-center">

          <p className="text-3xl font-bold tracking-[0.35em]">
            NOVYRA
          </p>

          <div className="mt-6 flex justify-center">
            <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          </div>

          <p className="text-gray-500 mt-4 text-sm">
            Loading your account...
          </p>

        </div>

      </main>
    );
  }

  /*
   * ========================================================
   * CHECKOUT PAGE
   * ========================================================
   */

  return (
    <main className="min-h-screen bg-black text-white pt-32 pb-20">

      <div className="max-w-7xl mx-auto px-6">

        {/* Header */}

        <div className="mb-12">

          <Link
            href="/cart"
            className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition mb-8"
          >
            <ArrowLeft size={18} />
            Back To Cart
          </Link>

          <p className="uppercase tracking-[0.4em] text-gray-500 text-sm">
            NOVYRA CHECKOUT
          </p>

          <h1 className="text-5xl md:text-6xl font-bold mt-4">
            Checkout
          </h1>

        </div>

        <div className="grid lg:grid-cols-[1fr_400px] gap-12">

          {/* ==================================================
              CUSTOMER FORM
          ================================================== */}

          <form
            onSubmit={handleSubmit}
            className="border border-zinc-800 rounded-3xl p-8"
          >

            <h2 className="text-2xl font-semibold">
              Contact Information
            </h2>

            <p className="text-sm text-gray-500 mt-2">
              Your saved account information has been
              filled automatically.
            </p>

            <div className="grid md:grid-cols-2 gap-5 mt-8">

              {/* First Name */}

              <div>
                <label className="block text-sm text-gray-500 mb-2">
                  First Name
                </label>

                <input
                  required
                  name="firstName"
                  value={form.firstName}
                  onChange={handleChange}
                  placeholder="First Name"
                  autoComplete="given-name"
                  className="w-full bg-zinc-900 border border-zinc-800 px-5 py-4 rounded-xl outline-none focus:border-white"
                />
              </div>

              {/* Last Name */}

              <div>
                <label className="block text-sm text-gray-500 mb-2">
                  Last Name
                </label>

                <input
                  required
                  name="lastName"
                  value={form.lastName}
                  onChange={handleChange}
                  placeholder="Last Name"
                  autoComplete="family-name"
                  className="w-full bg-zinc-900 border border-zinc-800 px-5 py-4 rounded-xl outline-none focus:border-white"
                />
              </div>

              {/* Email */}

              <div>
                <label className="block text-sm text-gray-500 mb-2">
                  Email Address
                </label>

                <input
                  required
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Email Address"
                  autoComplete="email"
                  className="w-full bg-zinc-900 border border-zinc-800 px-5 py-4 rounded-xl outline-none focus:border-white"
                />
              </div>

              {/* Phone */}

              <div>
                <label className="block text-sm text-gray-500 mb-2">
                  Phone Number
                </label>

                <input
                  required
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Phone Number"
                  autoComplete="tel"
                  className="w-full bg-zinc-900 border border-zinc-800 px-5 py-4 rounded-xl outline-none focus:border-white"
                />
              </div>

            </div>

            {/* ==================================================
                SHIPPING ADDRESS
            ================================================== */}

            <h2 className="text-2xl font-semibold mt-12">
              Shipping Address
            </h2>

            <p className="text-sm text-gray-500 mt-2">
              Your saved shipping address has been
              filled automatically.
            </p>

            <div className="space-y-5 mt-8">

              {/* Address */}

              <div>
                <label className="block text-sm text-gray-500 mb-2">
                  Full Address
                </label>

                <input
                  required
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Full Address"
                  autoComplete="street-address"
                  className="w-full bg-zinc-900 border border-zinc-800 px-5 py-4 rounded-xl outline-none focus:border-white"
                />
              </div>

              {/* City / State / PIN */}

              <div className="grid md:grid-cols-3 gap-5">

                {/* City */}

                <div>
                  <label className="block text-sm text-gray-500 mb-2">
                    City
                  </label>

                  <input
                    required
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    placeholder="City"
                    autoComplete="address-level2"
                    className="w-full bg-zinc-900 border border-zinc-800 px-5 py-4 rounded-xl outline-none focus:border-white"
                  />
                </div>

                {/* State */}

                <div>
                  <label className="block text-sm text-gray-500 mb-2">
                    State
                  </label>

                  <input
                    required
                    name="state"
                    value={form.state}
                    onChange={handleChange}
                    placeholder="State"
                    autoComplete="address-level1"
                    className="w-full bg-zinc-900 border border-zinc-800 px-5 py-4 rounded-xl outline-none focus:border-white"
                  />
                </div>

                {/* PIN */}

                <div>
                  <label className="block text-sm text-gray-500 mb-2">
                    PIN Code
                  </label>

                  <input
                    required
                    name="pincode"
                    value={form.pincode}
                    onChange={handleChange}
                    placeholder="PIN Code"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    maxLength={6}
                    className="w-full bg-zinc-900 border border-zinc-800 px-5 py-4 rounded-xl outline-none focus:border-white"
                  />
                </div>

              </div>

            </div>

            {/* ==================================================
                PAYMENT BUTTON
            ================================================== */}

            <button
              type="submit"
              disabled={submitting}
              className="mt-10 w-full bg-white text-black py-5 font-semibold uppercase tracking-[0.2em] hover:bg-gray-200 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting
                ? "Processing..."
                : "Proceed To Payment"}
            </button>

            <div className="flex items-center justify-center gap-2 text-gray-500 text-sm mt-6">
              <Lock size={15} />
              Secure checkout
            </div>

          </form>

          {/* ==================================================
              ORDER SUMMARY
          ================================================== */}

          <div className="lg:sticky lg:top-32 h-fit border border-zinc-800 rounded-3xl p-8">

            <h2 className="text-2xl font-semibold">
              Your Order
            </h2>

            <div className="mt-8 space-y-6">

              {cart.map((item) => (
                <div
                  key={`${item.id}-${item.size}`}
                  className="flex gap-4"
                >

                  <div className="relative w-20 h-24 bg-zinc-900 rounded-xl overflow-hidden shrink-0">

                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />

                  </div>

                  <div className="flex-1">

                    <h3 className="font-semibold">
                      {item.name}
                    </h3>

                    <p className="text-gray-500 text-sm mt-1">
                      Size: {item.size}
                    </p>

                    <p className="text-gray-500 text-sm">
                      Qty: {item.quantity}
                    </p>

                    <p className="mt-2">
                      ₹
                      {(
                        item.price *
                        item.quantity
                      ).toLocaleString("en-IN")}
                    </p>

                  </div>

                </div>
              ))}

            </div>

            <div className="border-t border-zinc-800 mt-8 pt-6 space-y-4">

              <div className="flex justify-between text-gray-400">

                <span>
                  Subtotal
                </span>

                <span>
                  ₹
                  {cartTotal.toLocaleString(
                    "en-IN"
                  )}
                </span>

              </div>

              <div className="flex justify-between text-gray-400">

                <span>
                  Shipping
                </span>

                <span>
                  FREE
                </span>

              </div>

            </div>

            <div className="border-t border-zinc-800 mt-6 pt-6 flex justify-between text-xl font-semibold">

              <span>
                Total
              </span>

              <span>
                ₹
                {cartTotal.toLocaleString(
                  "en-IN"
                )}
              </span>

            </div>

          </div>

        </div>

      </div>

    </main>
  );
}