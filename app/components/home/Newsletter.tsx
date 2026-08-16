export default function Newsletter() {
  return (
    <section className="bg-black text-white py-28 border-t border-zinc-800">
      <div className="max-w-4xl mx-auto px-6 text-center">

        <p className="uppercase tracking-[6px] text-zinc-500 text-sm mb-4">
          Stay Updated
        </p>

        <h2 className="text-5xl font-bold mb-6">
          Join The NOVYRA Community
        </h2>

        <p className="text-zinc-400 max-w-2xl mx-auto mb-10">
          Get exclusive access to new drops, limited editions,
          premium collections and member-only offers.
        </p>

        <div className="flex flex-col md:flex-row gap-4 justify-center">

          <input
            type="email"
            placeholder="Enter your email"
            className="bg-zinc-900 border border-zinc-700 px-6 py-4 rounded-full w-full md:w-[420px] outline-none focus:border-white transition"
          />

          <button className="bg-white text-black px-10 py-4 rounded-full font-semibold hover:bg-zinc-200 transition">
            Subscribe
          </button>

        </div>

      </div>
    </section>
  );
}