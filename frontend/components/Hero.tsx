export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-travel-deep text-white">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-35"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1800&q=80')"
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-travel-deep via-travel-deep/80 to-travel-deep/20" />

      <div className="relative mx-auto grid min-h-[520px] max-w-7xl items-center px-4 py-14 sm:min-h-[560px] sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-3xl">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.24em] text-amber-200">
            Bangladesh travel packages
          </p>
          <h1 className="text-3xl font-bold leading-tight sm:text-5xl lg:text-6xl">
            Discover Bangladesh with Smart Travel Recommendations
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-100 sm:mt-6 sm:text-lg sm:leading-8">
            Search beach escapes, hill adventures, tea garden retreats, and wildlife trips. Use proper filters, AI
            recommendations, and Roaming BD trip ideas to plan clearly before booking.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href="/plan-trip"
              className="rounded-full bg-travel-sun px-6 py-3 text-center text-sm font-bold text-travel-deep hover:bg-amber-400"
            >
              Plan a Trip
            </a>
            <a
              href="#packages"
              className="rounded-full border border-white/60 px-6 py-3 text-center text-sm font-bold text-white hover:bg-white/10"
            >
              Browse Packages
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
