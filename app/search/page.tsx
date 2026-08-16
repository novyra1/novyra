"use client";

import Link from "next/link";
import { Search, ArrowLeft } from "lucide-react";
import { useSearchParams } from "next/navigation";

const products = [
  {
    name: "Urban Oversized Tee",
    price: "₹1,499",
    category: "NOIR",
  },
  {
    name: "Premium Hoodie",
    price: "₹2,299",
    category: "ÉLAN",
  },
  {
    name: "Classic Oversized Tee",
    price: "₹1,599",
    category: "VANTA",
  },
  {
    name: "Luxury Cargo",
    price: "₹2,499",
    category: "NOIR",
  },
];

export default function SearchPage() {
  const searchParams = useSearchParams();

  const query =
    searchParams.get("q")?.toLowerCase() || "";

  const results = products.filter((product) =>
    `${product.name} ${product.category}`
      .toLowerCase()
      .includes(query)
  );

  return (
    <main className="min-h-screen bg-black text-white pt-32 pb-20 px-6">

      <div className="max-w-7xl mx-auto">

        <Link
          href="/"
          className="inline-flex items-center gap-2 text-gray-500 hover:text-white transition"
        >
          <ArrowLeft size={18} />
          Back
        </Link>

        <div className="mt-12">

          <p className="uppercase tracking-[0.4em] text-gray-500 text-sm">
            Search Results
          </p>

          <h1 className="text-5xl md:text-6xl font-bold mt-4">
            {query
              ? `Results for "${query}"`
              : "Search NOVYRA"}
          </h1>

        </div>

        {query && results.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-16">

            {results.map((product) => (
              <div
                key={product.name}
                className="border border-white/10 rounded-3xl p-8 bg-zinc-950"
              >

                <p className="text-xs uppercase tracking-[0.3em] text-gray-500">
                  {product.category}
                </p>

                <h2 className="text-2xl font-semibold mt-6">
                  {product.name}
                </h2>

                <p className="text-gray-400 mt-3">
                  {product.price}
                </p>

                <Link
                  href="/"
                  className="block text-center border border-white/20 py-3 mt-8 uppercase tracking-widest text-xs hover:bg-white hover:text-black transition"
                >
                  View Product
                </Link>

              </div>
            ))}

          </div>
        ) : query ? (
          <div className="mt-20 text-center">

            <Search
              size={50}
              className="mx-auto text-gray-700"
            />

            <h2 className="text-2xl font-semibold mt-6">
              No products found
            </h2>

            <p className="text-gray-500 mt-3">
              Try searching for another product or collection.
            </p>

          </div>
        ) : (
          <div className="mt-20 text-center text-gray-500">
            Search for a product to get started.
          </div>
        )}

      </div>

    </main>
  );
}