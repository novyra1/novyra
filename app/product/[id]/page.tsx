"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Star,
} from "lucide-react";

import { useCart } from "../../components/cart/CartContext";
import { useWishlist } from "../../components/wishlist/WishlistContext";

const products = [
  {
    id: "1",
    name: "Oversized T-Shirt",
    price: 1499,
    image: "/images/product1.jpg",
    description:
      "A premium oversized silhouette designed for a clean and modern streetwear look.",
  },
  {
    id: "2",
    name: "Premium Hoodie",
    price: 2299,
    image: "/images/product2.jpg",
    description:
      "A premium hoodie designed for comfort, minimalism and everyday streetwear.",
  },
  {
    id: "3",
    name: "Cargo Pants",
    price: 1999,
    image: "/images/product3.jpg",
    description:
      "Modern cargo pants designed for everyday comfort and contemporary styling.",
  },
];

export default function ProductPage() {
  const params = useParams();

  const productId = String(params.id);

  const product = products.find(
    (item) => item.id === productId
  );

  const { addToCart } = useCart();

  const {
    toggleWishlist,
    isInWishlist,
  } = useWishlist();

  const [selectedSize, setSelectedSize] =
    useState("M");

  const [quantity, setQuantity] =
    useState(1);

  const [added, setAdded] =
    useState(false);

  if (!product) {
    return (
      <main className="min-h-screen bg-black text-white flex flex-col items-center justify-center px-6">
        <h1 className="text-4xl font-bold">
          Product Not Found
        </h1>

        <Link
          href="/"
          className="mt-8 border border-white px-8 py-3 hover:bg-white hover:text-black transition"
        >
          Back To Home
        </Link>
      </main>
    );
  }

  const wishlistActive =
    isInWishlist(product.id);

  const handleWishlist = () => {
    toggleWishlist({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
    });
  };

  const handleAddToCart = () => {
    console.log("ADD TO CART CLICKED");

    addToCart(
      {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        size: selectedSize,
      },
      quantity
    );

    setAdded(true);

    setTimeout(() => {
      setAdded(false);
    }, 2000);
  };

  return (
    <main className="min-h-screen bg-black text-white pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-6">

        {/* Back */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition mb-12"
        >
          <ArrowLeft size={18} />
          Back To Shop
        </Link>

        <div className="grid lg:grid-cols-2 gap-14">

          {/* Product Image */}
          <div className="relative h-[650px] rounded-3xl overflow-hidden bg-zinc-900">

            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />

            {/* Wishlist */}
            <button
              type="button"
              onClick={handleWishlist}
              className={`absolute top-6 right-6 w-12 h-12 rounded-full backdrop-blur flex items-center justify-center transition ${
                wishlistActive
                  ? "bg-white text-black"
                  : "bg-black/70 text-white hover:bg-white hover:text-black"
              }`}
              aria-label={
                wishlistActive
                  ? "Remove from wishlist"
                  : "Add to wishlist"
              }
            >
              <Heart
                size={21}
                fill={
                  wishlistActive
                    ? "currentColor"
                    : "none"
                }
              />
            </button>

          </div>

          {/* Product Details */}
          <div className="flex flex-col justify-center">

            <p className="uppercase tracking-[0.35em] text-gray-500 text-sm">
              NOVYRA COLLECTION
            </p>

            <h1 className="text-5xl md:text-6xl font-bold mt-4">
              {product.name}
            </h1>

            {/* Rating */}
            <div className="flex items-center gap-2 mt-6">

              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map(
                  (star) => (
                    <Star
                      key={star}
                      size={17}
                      fill="white"
                    />
                  )
                )}
              </div>

              <span className="text-gray-400 text-sm">
                5.0 (24 Reviews)
              </span>

            </div>

            {/* Price */}
            <p className="text-3xl mt-8 font-semibold">
              ₹
              {product.price.toLocaleString(
                "en-IN"
              )}
            </p>

            {/* Description */}
            <p className="text-gray-400 leading-7 mt-6 max-w-xl">
              {product.description}
            </p>

            {/* Size */}
            <div className="mt-10">

              <div className="flex justify-between mb-4">

                <p className="font-semibold">
                  Select Size
                </p>

                <button
                  type="button"
                  className="text-gray-400 text-sm underline hover:text-white transition"
                >
                  Size Guide
                </button>

              </div>

              <div className="flex gap-3">

                {[
                  "S",
                  "M",
                  "L",
                  "XL",
                ].map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() =>
                      setSelectedSize(size)
                    }
                    className={`w-14 h-14 border transition ${
                      selectedSize === size
                        ? "bg-white text-black border-white"
                        : "border-zinc-700 hover:border-white"
                    }`}
                  >
                    {size}
                  </button>
                ))}

              </div>

            </div>

            {/* Quantity */}
            <div className="mt-8">

              <p className="font-semibold mb-4">
                Quantity
              </p>

              <div className="flex items-center border border-zinc-700 w-fit">

                <button
                  type="button"
                  onClick={() =>
                    setQuantity(
                      (current) =>
                        Math.max(
                          1,
                          current - 1
                        )
                    )
                  }
                  className="w-12 h-12 flex items-center justify-center hover:bg-zinc-800 transition"
                  aria-label="Decrease quantity"
                >
                  <Minus size={17} />
                </button>

                <span className="w-12 text-center">
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setQuantity(
                      (current) =>
                        current + 1
                    )
                  }
                  className="w-12 h-12 flex items-center justify-center hover:bg-zinc-800 transition"
                  aria-label="Increase quantity"
                >
                  <Plus size={17} />
                </button>

              </div>

            </div>

            {/* Add To Cart */}
            <button
              type="button"
              onClick={handleAddToCart}
              className="mt-10 w-full bg-white text-black py-5 flex items-center justify-center gap-3 font-semibold uppercase tracking-[0.2em] hover:bg-gray-200 transition cursor-pointer"
            >
              <ShoppingBag size={20} />

              {added
                ? "Added To Cart ✓"
                : "Add To Cart"}
            </button>

            {/* Product Information */}
            <div className="mt-10 border-t border-zinc-800 pt-8 space-y-4 text-gray-400">

              <p>
                ✓ Premium quality materials
              </p>

              <p>
                ✓ Easy returns
              </p>

              <p>
                ✓ Secure checkout
              </p>

            </div>

          </div>

        </div>
      </div>
    </main>
  );
}