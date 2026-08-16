"use client";

import { motion } from "framer-motion";
import Link from "next/link";

const categories = [
  {
    name: "NOIR",
    subtitle: "The Dark Essential",
    description:
      "Refined silhouettes built around a darker state of mind.",
    href: "/collection/noir",
  },
  {
    name: "ÉLAN",
    subtitle: "The Signature Series",
    description:
      "Elevated essentials designed with confidence and character.",
    href: "/collection/elan",
  },
  {
    name: "VANTA",
    subtitle: "The Future Standard",
    description:
      "Modern oversized pieces made for those who move differently.",
    href: "/collection/vanta",
  },
];

export default function Categories() {
  return (
    <section
      id="categories"
      className="bg-black text-white py-28 px-6"
    >
      <div className="max-w-7xl mx-auto">

        <div className="text-center mb-20">
          <p className="uppercase tracking-[0.45em] text-gray-500 text-xs md:text-sm">
            NOVYRA COLLECTIONS
          </p>

          <h2 className="text-5xl md:text-6xl font-bold mt-5">
            Choose Your Identity
          </h2>

          <p className="max-w-2xl mx-auto text-gray-500 mt-5">
            Three distinct collections. One unmistakable NOVYRA identity.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {categories.map((category, index) => (
            <motion.div
              key={category.name}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.6,
                delay: index * 0.12,
              }}
              whileHover={{ y: -10 }}
              className="group relative overflow-hidden rounded-3xl border border-white/10 bg-zinc-950 min-h-[430px]"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-white/[0.07] via-transparent to-transparent" />

              <div className="absolute -right-5 -top-12 text-[180px] font-bold text-white/[0.025] select-none">
                0{index + 1}
              </div>

              <div className="relative z-10 flex min-h-[430px] flex-col justify-between p-8 md:p-10">

                <div>
                  <p className="text-xs uppercase tracking-[0.35em] text-gray-500">
                    COLLECTION 0{index + 1}
                  </p>

                  <h3 className="mt-8 text-5xl md:text-6xl font-bold">
                    {category.name}
                  </h3>

                  <p className="mt-4 text-sm uppercase tracking-[0.2em] text-white/60">
                    {category.subtitle}
                  </p>

                  <p className="mt-6 text-gray-500 leading-relaxed">
                    {category.description}
                  </p>
                </div>

                <Link
                  href={category.href}
                  className="mt-10 inline-flex w-full items-center justify-center border border-white/20 px-6 py-4 text-xs font-semibold uppercase tracking-[0.3em] transition duration-300 hover:bg-white hover:text-black"
                >
                  Explore {category.name}
                </Link>

              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}