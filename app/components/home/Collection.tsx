"use client";

import Image from "next/image";

export default function Collection() {
  return (
    <section
      id="collection"
      className="bg-black text-white py-32 scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto px-6">

        {/* Heading */}

        <div className="text-center mb-20">
          <p className="uppercase tracking-[0.4em] text-gray-500 text-sm">
            New Arrival
          </p>

          <h2 className="text-5xl md:text-6xl font-bold mt-4">
            Discover The Collection
          </h2>
        </div>

        {/* Cards */}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

          {/* MEN */}

          <div className="relative h-[650px] rounded-3xl overflow-hidden group">

            <Image
              src="/images/product1.jpg"
              alt="Men Collection"
              fill
              sizes="(max-width:768px) 100vw, 50vw"
              className="object-cover group-hover:scale-110 transition duration-700"
            />

            <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition"></div>

            <div className="absolute bottom-10 left-10">

              <p className="uppercase tracking-[0.3em] text-gray-300">
                Men's Collection
              </p>

              <h3 className="text-5xl font-bold mt-2">
                Urban Streetwear
              </h3>

              <button className="mt-8 border border-white px-8 py-4 hover:bg-white hover:text-black transition">
                Shop Men
              </button>

            </div>

          </div>

          {/* PREMIUM */}

          <div className="relative h-[650px] rounded-3xl overflow-hidden group">

            <Image
              src="/images/product2.jpg"
              alt="Premium Collection"
              fill
              sizes="(max-width:768px) 100vw, 50vw"
              className="object-cover group-hover:scale-110 transition duration-700"
            />

            <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition"></div>

            <div className="absolute bottom-10 left-10">

              <p className="uppercase tracking-[0.3em] text-gray-300">
                Premium Collection
              </p>

              <h3 className="text-5xl font-bold mt-2">
                Luxury Essentials
              </h3>

              <button className="mt-8 border border-white px-8 py-4 hover:bg-white hover:text-black transition">
                Explore
              </button>

            </div>

          </div>

        </div>

      </div>
    </section>
  );
}