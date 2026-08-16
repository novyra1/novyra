"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useCart } from "../components/cart/CartContext";

export default function CartPage() {
  const {
    cart,
    cartTotal,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  return (
    <main className="min-h-screen bg-black text-white pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-6">

        {/* Header */}
        <div className="mb-12">
          <p className="uppercase tracking-[0.4em] text-gray-500 text-sm">
            Your Selection
          </p>

          <h1 className="text-5xl md:text-6xl font-bold mt-4">
            Shopping Cart
          </h1>
        </div>

        {/* Empty Cart */}
        {cart.length === 0 ? (
          <div className="min-h-[400px] flex flex-col items-center justify-center text-center border border-zinc-800 rounded-3xl">

            <ShoppingBag size={50} className="text-gray-500" />

            <h2 className="text-3xl font-semibold mt-6">
              Your cart is empty
            </h2>

            <p className="text-gray-500 mt-3">
              Discover something from the NOVYRA collection.
            </p>

            <Link
              href="/"
              className="mt-8 bg-white text-black px-8 py-4 font-semibold hover:bg-gray-200 transition"
            >
              Continue Shopping
            </Link>

          </div>
        ) : (
          <div className="grid lg:grid-cols-[1fr_380px] gap-12">

            {/* Products */}
            <div className="space-y-6">

              {cart.map((item) => (
                <div
                  key={`${item.id}-${item.size}`}
                  className="border border-zinc-800 rounded-2xl p-5 flex flex-col sm:flex-row gap-6"
                >

                  {/* Image */}
                  <div className="relative w-full sm:w-40 h-52 sm:h-48 rounded-xl overflow-hidden bg-zinc-900 shrink-0">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="(max-width: 640px) 100vw, 160px"
                      className="object-cover"
                    />
                  </div>

                  {/* Product Details */}
                  <div className="flex-1 flex flex-col">

                    <div className="flex justify-between gap-4">

                      <div>
                        <p className="text-gray-500 text-xs uppercase tracking-[0.25em]">
                          NOVYRA
                        </p>

                        <h2 className="text-2xl font-semibold mt-2">
                          {item.name}
                        </h2>

                        <p className="text-gray-400 mt-2">
                          Size:{" "}
                          <span className="text-white">
                            {item.size}
                          </span>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          removeFromCart(item.id, item.size)
                        }
                        className="text-gray-500 hover:text-white transition"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 size={20} />
                      </button>

                    </div>

                    <div className="mt-auto pt-8 flex flex-col sm:flex-row sm:items-end justify-between gap-5">

                      {/* Quantity */}
                      <div>
                        <p className="text-gray-500 text-sm mb-2">
                          Quantity
                        </p>

                        <div className="flex items-center border border-zinc-700 w-fit">

                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.id,
                                item.size,
                                item.quantity - 1
                              )
                            }
                            className="w-10 h-10 flex items-center justify-center hover:bg-zinc-800 transition"
                            aria-label="Decrease quantity"
                          >
                            <Minus size={15} />
                          </button>

                          <span className="w-12 text-center">
                            {item.quantity}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.id,
                                item.size,
                                item.quantity + 1
                              )
                            }
                            className="w-10 h-10 flex items-center justify-center hover:bg-zinc-800 transition"
                            aria-label="Increase quantity"
                          >
                            <Plus size={15} />
                          </button>

                        </div>
                      </div>

                      {/* Price */}
                      <div className="text-left sm:text-right">
                        <p className="text-gray-500 text-sm">
                          ₹{item.price.toLocaleString("en-IN")} ×{" "}
                          {item.quantity}
                        </p>

                        <p className="text-xl font-semibold mt-1">
                          ₹
                          {(item.price * item.quantity).toLocaleString(
                            "en-IN"
                          )}
                        </p>
                      </div>

                    </div>
                  </div>

                </div>
              ))}

              {/* Clear Cart */}
              <button
                type="button"
                onClick={clearCart}
                className="text-gray-500 hover:text-white text-sm underline transition"
              >
                Clear Cart
              </button>

            </div>

            {/* Summary */}
            <div className="lg:sticky lg:top-32 h-fit border border-zinc-800 rounded-3xl p-8">

              <h2 className="text-2xl font-semibold">
                Order Summary
              </h2>

              <div className="border-t border-zinc-800 mt-8 pt-6 space-y-4">

                <div className="flex justify-between text-gray-400">
                  <span>Subtotal</span>

                  <span>
                    ₹{cartTotal.toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="flex justify-between text-gray-400">
                  <span>Shipping</span>

                  <span>FREE</span>
                </div>

              </div>

              <div className="border-t border-zinc-800 mt-6 pt-6 flex justify-between text-xl font-semibold">
                <span>Total</span>

                <span>
                  ₹{cartTotal.toLocaleString("en-IN")}
                </span>
              </div>

              {/* Proceed To Checkout */}
              <Link
                href="/checkout"
                className="mt-8 w-full bg-white text-black py-5 font-semibold uppercase tracking-[0.2em] hover:bg-gray-200 transition flex items-center justify-center"
              >
                Proceed To Checkout
              </Link>

              <Link
                href="/"
                className="mt-5 flex items-center justify-center gap-2 text-gray-400 hover:text-white transition"
              >
                <ArrowLeft size={17} />
                Continue Shopping
              </Link>

            </div>

          </div>
        )}

      </div>
    </main>
  );
}