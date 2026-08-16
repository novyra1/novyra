"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";
import { useCart } from "../cart/CartContext";

const featuredProducts = [
  {
    id: "1",
    name: "Oversized T-Shirt",
    price: 1499,
    image: "/images/product1.jpg",
    badge: "NEW",
  },
  {
    id: "2",
    name: "Premium Hoodie",
    price: 2299,
    image: "/images/product2.jpg",
    badge: "BEST SELLER",
  },
  {
    id: "3",
    name: "Cargo Pants",
    price: 1999,
    image: "/images/product3.jpg",
    badge: "LIMITED",
  },
];

export default function Featured() {
  const { addToCart } = useCart();

  const handleAddToCart = (product: (typeof featuredProducts)[number]) => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      size: "M",
    });
  };

  return (
    <section className="bg-black text-white py-28">
      <div className="max-w-7xl mx-auto px-6">

        {/* Heading */}
        <div className="text-center mb-20">
          <p className="uppercase tracking-[0.4em] text-gray-500 text-sm">
            Featured Collection
          </p>

          <h2 className="text-5xl md:text-6xl font-bold mt-4">
            Luxury Essentials
          </h2>

          <p className="text-gray-400 mt-6 max-w-2xl mx-auto">
            Discover our newest premium pieces crafted for modern streetwear
            lovers.
          </p>
        </div>

        {/* Products */}
        <div className="grid md:grid-cols-3 gap-10">

          {featuredProducts.map((product) => (
            <div
              key={product.id}
              className="group bg-zinc-900 rounded-3xl overflow-hidden shadow-lg hover:shadow-white/20 transition duration-500"
            >

              {/* Image */}
              <div className="relative h-[500px] overflow-hidden">

                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover group-hover:scale-110 transition duration-700"
                />

                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/30 transition" />

                {/* Badge */}
                <span className="absolute top-5 left-5 bg-white text-black text-xs px-3 py-1 rounded-full font-semibold">
                  {product.badge}
                </span>

                {/* Wishlist */}
                <button
                  type="button"
                  className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/90 text-black flex items-center justify-center hover:scale-110 transition"
                  aria-label={`Add ${product.name} to wishlist`}
                >
                  <Heart size={18} />
                </button>

                {/* Quick View */}
                <Link
                  href={`/product/${product.id}`}
                  className="absolute bottom-5 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition duration-500 bg-white text-black px-8 py-3 rounded-full font-semibold"
                >
                  Quick View
                </Link>

              </div>

              {/* Product Details */}
              <div className="p-7">

                <h3 className="text-2xl font-semibold">
                  {product.name}
                </h3>

                <p className="text-gray-400 mt-3">
                  ₹{product.price.toLocaleString("en-IN")}
                </p>

                {/* Add To Cart */}
                <button
                  type="button"
                  onClick={() => handleAddToCart(product)}
                  className="mt-8 w-full bg-white text-black py-4 rounded-full font-semibold hover:bg-gray-200 transition cursor-pointer"
                >
                  Add To Cart
                </button>

              </div>

            </div>
          ))}

        </div>
      </div>
    </section>
  );
}