export default function Loading() {
  return (
    <main className="fixed inset-0 z-[9999] flex min-h-screen items-center justify-center bg-black text-white">
      <div className="flex flex-col items-center">

        {/* N LOGO */}

        <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-950">

          <span className="text-4xl font-black tracking-tight">
            N
          </span>

          <div className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-white animate-pulse" />

        </div>

        {/* BRAND */}

        <p className="mt-6 text-xs uppercase tracking-[0.5em] text-gray-500">
          NOVYRA
        </p>

        {/* LOADING */}

        <div className="mt-6 flex items-center gap-2">

          <span className="h-1.5 w-1.5 rounded-full bg-white animate-bounce [animation-delay:-0.3s]" />

          <span className="h-1.5 w-1.5 rounded-full bg-white animate-bounce [animation-delay:-0.15s]" />

          <span className="h-1.5 w-1.5 rounded-full bg-white animate-bounce" />

        </div>

        <p className="mt-4 text-xs text-gray-600">
          Loading...
        </p>

      </div>
    </main>
  );
}