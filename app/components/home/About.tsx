"use client";

import { motion } from "framer-motion";

export default function About() {
  return (
    <section
      id="about"
      className="bg-zinc-950 text-white py-32 px-6"
    >
      <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-20 items-center">

        {/* Left */}
        <motion.div
          initial={{ opacity: 0, x: -80 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <p className="uppercase tracking-[0.4em] text-gray-400 mb-4">
            About Novyra
          </p>

          <h2 className="text-5xl md:text-6xl font-bold leading-tight">
            Fashion
            <br />
            Without Limits.
          </h2>
        </motion.div>

        {/* Right */}
        <motion.div
          initial={{ opacity: 0, x: 80 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <p className="text-gray-400 text-lg leading-9">
            NOVYRA is built for people who value confidence,
            simplicity and premium quality.

            Every collection is designed with modern streetwear
            aesthetics while maintaining timeless fashion that
            never goes out of style.
          </p>

          <button
            className="mt-10 border border-white px-8 py-4
            hover:bg-white hover:text-black transition duration-300"
          >
            Learn More
          </button>
        </motion.div>

      </div>
    </section>
  );
}