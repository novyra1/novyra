"use client";

import Image from "next/image";
import { motion } from "framer-motion";

export default function Hero() {
  return (
    <section
      id="home"
      className="relative min-h-screen bg-black text-white overflow-hidden"
    >
      {/* Background Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent z-10"></div>

      <div className="relative z-20 max-w-7xl mx-auto min-h-screen px-6 pt-28 pb-16 grid lg:grid-cols-2 items-center gap-12">

        {/* Left Content */}
        <div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="uppercase tracking-[0.5em] text-gray-400 text-sm"
          >
            Luxury Streetwear
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 80 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            className="mt-6 text-6xl md:text-8xl font-black leading-none"
          >
            NOVYRA
          </motion.h1>

          <motion.h2
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mt-6 text-2xl md:text-4xl font-light text-gray-300"
          >
            Wear The Future.
          </motion.h2>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-8 max-w-lg text-gray-400 leading-8"
          >
            Premium oversized fashion crafted for people who love
            luxury, minimalism and modern street culture.
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="flex flex-wrap gap-5 mt-12"
          >
            <a
              href="#collection"
              className="px-10 py-4 bg-white text-black font-semibold rounded-full hover:bg-gray-200 transition duration-300"
            >
              Shop Now
            </a>

            <a
              href="#about"
              className="px-10 py-4 border border-white rounded-full hover:bg-white hover:text-black transition duration-300"
            >
              Learn More
            </a>
          </motion.div>
        </div>

        {/* Right Image */}
        <motion.div
          initial={{ opacity: 0, x: 120 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1 }}
          className="relative h-[650px] lg:h-[780px]"
        >
          <Image
            src="/images/hero.jpg"
            alt="NOVYRA Fashion"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover rounded-3xl"
          />
        </motion.div>
      </div>

      {/* Bottom Gradient */}
      <div className="absolute bottom-0 left-0 w-full h-40 bg-gradient-to-t from-black to-transparent"></div>

      {/* Scroll Indicator */}
      <motion.div
        animate={{ y: [0, 12, 0] }}
        transition={{
          duration: 1.8,
          repeat: Infinity,
        }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30"
      >
        <a
          href="#collection"
          className="text-gray-400 text-sm tracking-[0.4em] uppercase"
        >
          Scroll
        </a>
      </motion.div>
    </section>
  );
}