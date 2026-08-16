"use client";

import Image from "next/image";
import { motion } from "framer-motion";

const products = [
  {
    name: "Oversized Tee",
    price: "₹1,999",
    image: "/images/product1.jpg",
  },
  {
    name: "Street Hoodie",
    price: "₹3,499",
    image: "/images/product2.jpg",
  },
  {
    name: "Premium Jacket",
    price: "₹4,999",
    image: "/images/product3.jpg",
  },
];

export default function ProductShowcase() {
  return (
    <section className="bg-black text-white py-32 px-6">
      <div className="max-w-7xl mx-auto">

        <motion.h2
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: .7 }}
          className="text-5xl font-bold tracking-[.25em] text-center mb-20"
        >
          BEST SELLERS
        </motion.h2>

        <div className="grid md:grid-cols-3 gap-10">

          {products.map((item, index) => (

            <motion.div
              key={index}
              whileHover={{ y: -12 }}
              transition={{ duration: .3 }}
              className="group cursor-pointer"
            >

              <div className="relative overflow-hidden rounded-2xl">

                <Image
                  src={item.image}
                  alt={item.name}
                  width={700}
                  height={900}
                  className="w-full h-[520px] object-cover group-hover:scale-110 transition duration-700"
                />

              </div>

              <div className="mt-6 text-center">

                <h3 className="text-2xl font-semibold">
                  {item.name}
                </h3>

                <p className="mt-2 text-gray-400">
                  {item.price}
                </p>

              </div>

            </motion.div>

          ))}

        </div>

      </div>
    </section>
  );
}