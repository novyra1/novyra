import Link from "next/link";

export default function VantaPage() {
  return (
    <main className="min-h-screen bg-black text-white pt-32 pb-20 px-6">

      <div className="max-w-7xl mx-auto">

        <Link
          href="/"
          className="text-gray-500 hover:text-white transition text-sm uppercase tracking-widest"
        >
          ← Back to NOVYRA
        </Link>

        <div className="mt-16">
          <p className="text-gray-500 uppercase tracking-[0.4em] text-sm">
            Collection 03
          </p>

          <h1 className="text-7xl md:text-9xl font-bold mt-4">
            VANTA
          </h1>

          <p className="text-gray-400 max-w-xl mt-6 text-lg">
            The Future Standard.
          </p>
        </div>

        <div className="mt-20 border border-white/10 rounded-3xl p-10 text-center">
          <p className="text-gray-500 uppercase tracking-widest text-sm">
            First Drop
          </p>

          <h2 className="text-3xl font-semibold mt-4">
            VANTA — Coming Soon
          </h2>

          <p className="text-gray-500 mt-4">
            The first oversized NOVYRA piece from VANTA is arriving soon.
          </p>
        </div>

      </div>

    </main>
  );
}