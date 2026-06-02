import Link from "next/link";
import { packages } from "@/data/packages";

const categories = [
  { label: "Beach", href: "/#packages", text: "Cox's Bazar and Saint Martin escapes" },
  { label: "Nature", href: "/#packages", text: "Sylhet tea gardens and green routes" },
  { label: "Adventure", href: "/#packages", text: "Sajek, hills, trekking, and valleys" },
  { label: "Wildlife", href: "/#packages", text: "Sundarbans forest and river expedition" }
];

const reasons = [
  "Local Bangladesh package database",
  "AI recommendations from real package data",
  "Clear booking summary before checkout",
  "Fast demo backend with FastAPI and SQLite"
];

export default function HomeShowcase() {
  const cheapest = [...packages].sort((a, b) => a.price - b.price)[0];

  return (
    <section className="bg-white px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-3xl bg-slate-50 p-6 ring-1 ring-slate-100 sm:p-8">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-travel-ocean">OTA style search</p>
            <h2 className="mt-3 text-3xl font-bold text-slate-950">Start with destination, budget, or travel mood</h2>
            <p className="mt-4 text-slate-600">
              Browse ready-made Bangladesh packages, then use the dedicated planner page when you want an AI-generated
              itinerary and booking flow.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <Link href="/#packages" className="rounded-xl bg-white p-4 text-sm font-bold text-slate-800 shadow-sm ring-1 ring-slate-100 hover:bg-teal-50">
                Browse packages
              </Link>
              <Link href="/plan-trip" className="rounded-xl bg-travel-ocean p-4 text-sm font-bold text-white shadow-sm hover:bg-teal-800">
                Build AI trip plan
              </Link>
              <Link href={`/booking?destination=${encodeURIComponent(cheapest.title)}`} className="rounded-xl bg-white p-4 text-sm font-bold text-slate-800 shadow-sm ring-1 ring-slate-100 hover:bg-teal-50">
                Book from ৳{cheapest.price.toLocaleString()}
              </Link>
            </div>
          </div>

          <div className="rounded-3xl bg-travel-deep p-6 text-white sm:p-8">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-amber-200">Why SmartTravel BD</p>
            <div className="mt-5 space-y-3">
              {reasons.map((reason) => (
                <div key={reason} className="rounded-xl bg-white/10 px-4 py-3 text-sm font-semibold ring-1 ring-white/10">
                  {reason}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-travel-ocean">Travel categories</p>
              <h2 className="mt-3 text-3xl font-bold text-slate-950">Explore Bangladesh by style</h2>
            </div>
            <Link href="/plan-trip" className="text-sm font-bold text-travel-ocean hover:text-teal-800">
              Need help choosing? Generate a trip plan
            </Link>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {categories.map((category) => (
              <Link
                key={category.label}
                href={category.href}
                className="rounded-2xl bg-slate-50 p-5 ring-1 ring-slate-100 transition hover:-translate-y-1 hover:bg-teal-50 hover:ring-teal-100"
              >
                <p className="text-xl font-black text-slate-950">{category.label}</p>
                <p className="mt-3 text-sm leading-6 text-slate-600">{category.text}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
