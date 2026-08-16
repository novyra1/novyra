"use client";

import Link from "next/link";
import {
  Phone,
  Mail,
  MapPin,
  Globe,
  Share2,
  Camera,
} from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-black border-t border-zinc-800 mt-24">
      <div className="max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-4 md:grid-cols-2 gap-12">

        {/* Logo */}
        <div>
          <h2 className="text-3xl font-bold tracking-[8px] text-white mb-5">
            NOVYRA
          </h2>

          <p className="text-gray-400 leading-7">
            Premium streetwear built for people who love luxury,
            minimalism and modern fashion.
          </p>

          <div className="flex gap-4 mt-8">

            <a
              href="#"
              className="text-gray-400 hover:text-white transition"
            >
              <Camera size={20} />
            </a>

            <a
              href="#"
              className="text-gray-400 hover:text-white transition"
            >
              <Share2 size={20} />
            </a>

            <a
              href="#"
              className="text-gray-400 hover:text-white transition"
            >
              <Globe size={20} />
            </a>

          </div>
        </div>

        {/* Shop */}
        <div>
          <h3 className="text-white font-semibold mb-6">
            Shop
          </h3>

          <ul className="space-y-3 text-gray-400">
            <li><Link href="/">Oversized Tees</Link></li>
            <li><Link href="/">Hoodies</Link></li>
            <li><Link href="/">Cargo Pants</Link></li>
            <li><Link href="/">Accessories</Link></li>
          </ul>
        </div>

        {/* Company */}
        <div>
          <h3 className="text-white font-semibold mb-6">
            Company
          </h3>

          <ul className="space-y-3 text-gray-400">
            <li><Link href="/">About</Link></li>
            <li><Link href="/">Contact</Link></li>
            <li><Link href="/">Privacy Policy</Link></li>
            <li><Link href="/">Terms & Conditions</Link></li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="text-white font-semibold mb-6">
            Contact
          </h3>

          <div className="space-y-5 text-gray-400">

            <div className="flex gap-3">
              <MapPin size={18} />
              <span>Buxar, Bihar, India</span>
            </div>

            <div className="flex gap-3">
              <Phone size={18} />
              <span>+91 9234769092</span>
            </div>

            <div className="flex gap-3">
              <Mail size={18} />
              <span>supportnovyra1@gmail.com</span>
            </div>

          </div>
        </div>

      </div>

      <div className="border-t border-zinc-800 py-6">
        <p className="text-center text-gray-500 text-sm">
          © 2026 NOVYRA. All Rights Reserved.
        </p>
      </div>
    </footer>
  );
}