"use client";

import Link from "next/link";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useCart } from "../cart/CartContext";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const { cartCount } = useCart();
  const router = useRouter();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    const query = searchQuery.trim();

    if (!query) return;

    router.push(
      `/search?q=${encodeURIComponent(query)}`
    );

    setSearchOpen(false);
    setSearchQuery("");
  };

  return (
    <>
      <header className="fixed top-0 left-0 w-full z-50 bg-black/80 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto h-20 px-6 flex items-center justify-between">

          {/* Logo */}
          <Link
            href="/"
            className="text-white text-3xl font-bold tracking-[0.35em]"
          >
            NOVYRA
          </Link>

          {/* Desktop Menu */}
          <nav className="hidden md:flex items-center gap-10 uppercase text-sm tracking-[0.2em] text-white">
            <Link
              href="/#home"
              className="hover:text-gray-400 transition"
            >
              Home
            </Link>

            <Link
              href="/#categories"
              className="hover:text-gray-400 transition"
            >
              Collection
            </Link>

            <Link
              href="/#about"
              className="hover:text-gray-400 transition"
            >
              About
            </Link>
          </nav>

          {/* Desktop Icons */}
          <div className="hidden md:flex items-center gap-5 text-white">

            {/* Search */}
            <button
              type="button"
              aria-label="Search"
              onClick={() => setSearchOpen(true)}
              className="hover:text-gray-400 transition"
            >
              <Search size={20} />
            </button>

            {/* User */}
            <button
              type="button"
              aria-label="Account"
              onClick={() => router.push("/account")}
              className="hover:text-gray-400 transition"
            >
              <User size={20} />
            </button>

            {/* Cart */}
            <Link
              href="/cart"
              className="relative hover:text-gray-400 transition"
              aria-label="Shopping cart"
            >
              <ShoppingBag size={20} />

              {cartCount > 0 && (
                <span className="absolute -top-3 -right-3 min-w-[18px] h-[18px] px-1 rounded-full bg-white text-black text-[10px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

          </div>

          {/* Mobile */}
          <div className="md:hidden flex items-center gap-4">

            {/* Mobile Search */}
            <button
              type="button"
              aria-label="Search"
              onClick={() => setSearchOpen(true)}
              className="text-white"
            >
              <Search size={22} />
            </button>

            {/* Mobile Cart */}
            <Link
              href="/cart"
              className="relative text-white"
              aria-label="Shopping cart"
            >
              <ShoppingBag size={22} />

              {cartCount > 0 && (
                <span className="absolute -top-3 -right-3 min-w-[18px] h-[18px] px-1 rounded-full bg-white text-black text-[10px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Menu */}
            <button
              type="button"
              className="text-white"
              aria-label="Open menu"
            >
              <Menu size={28} />
            </button>

          </div>

        </div>
      </header>

      {/* Search Overlay */}
      {searchOpen && (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex items-start justify-center pt-32 px-6">

          <div className="w-full max-w-3xl">

            <div className="flex items-center justify-between mb-8">

              <div>
                <p className="text-gray-500 uppercase tracking-[0.4em] text-xs">
                  NOVYRA SEARCH
                </p>

                <h2 className="text-4xl font-bold text-white mt-3">
                  Find Your Style
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="text-white hover:text-gray-400 transition"
                aria-label="Close search"
              >
                <X size={28} />
              </button>

            </div>

            <form onSubmit={handleSearch}>

              <div className="flex items-center border-b border-white/30 pb-4">

                <Search
                  size={24}
                  className="text-gray-500 mr-4"
                />

                <input
                  autoFocus
                  type="search"
                  value={searchQuery}
                  onChange={(e) =>
                    setSearchQuery(e.target.value)
                  }
                  placeholder="Search products..."
                  className="flex-1 bg-transparent text-white text-xl outline-none placeholder:text-gray-600"
                />

              </div>

              <p className="text-gray-600 text-sm mt-4">
                Press Enter to search
              </p>

            </form>

          </div>

        </div>
      )}
    </>
  );
}