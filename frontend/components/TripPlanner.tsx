import Link from "next/link";

const plans = [
  {
    title: "Weekend Beach Escape",
    text: "Quick Cox's Bazar or Saint Martin style beach planning for short holidays.",
    href: "/booking?destination=Cox%27s%20Bazar%20Beach%20Tour",
    meta: "Beach · 2-4 days"
  },
  {
    title: "Green Nature Reset",
    text: "Tea gardens, quiet views, easy transport, and relaxed family-friendly pacing.",
    href: "/booking?destination=Sylhet%20Tea%20Garden%20Tour",
    meta: "Nature · Budget friendly"
  },
  {
    title: "Roaming BD Adventure",
    text: "Sajek, Bandarban, hills, trekking, waterfalls, and scenic routes.",
    href: "/booking?destination=Sajek%20Valley%20Adventure",
    meta: "Adventure · Hills"
  }
];

export default function TripPlanner() {
  return (
    <section id="plan-trip" className="bg-white px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-travel-ocean">Plan trip</p>
            <h2 className="mt-3 text-3xl font-bold text-slate-950 sm:text-4xl">Roaming BD trip ideas</h2>
            <p className="mt-4 text-slate-600">
              Pick a trip style for quick booking, or use the AI planner below to generate a full itinerary first.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {plans.map((plan) => (
              <Link
                key={plan.title}
                href={plan.href}
                className="rounded-2xl bg-slate-50 p-5 ring-1 ring-slate-100 transition hover:-translate-y-1 hover:bg-teal-50 hover:ring-teal-100"
              >
                <p className="text-xs font-bold uppercase tracking-wide text-travel-ocean">{plan.meta}</p>
                <h3 className="mt-3 text-lg font-black text-slate-950">{plan.title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">{plan.text}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
