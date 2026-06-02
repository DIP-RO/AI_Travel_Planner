"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { createTripPlan, type TripPlanResponse } from "@/lib/api";

const prompts = [
  "Build a 3 day beach trip under 10000 taka for 2 people",
  "Plan a wildlife forest tour for my family",
  "I want a relaxing Sylhet nature trip",
  "Make an adventure trip plan for Sajek"
];

export default function AITripPlanner() {
  const [prompt, setPrompt] = useState("");
  const [plan, setPlan] = useState<TripPlanResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submitPlan(value: string) {
    const text = value.trim();
    if (!text) return;

    setLoading(true);
    setError("");

    try {
      const data = await createTripPlan(text);
      setPlan(data);
      setPrompt("");
    } catch {
      setError("Could not generate trip plan. Start the FastAPI backend and try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitPlan(prompt);
  }

  return (
    <section id="ai-trip-plan" className="bg-travel-deep px-4 py-16 text-white sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-amber-200">AI trip builder</p>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Generate a full Bangladesh trip plan</h2>
          <p className="mt-4 text-slate-200">
            Type plain text like budget, traveler count, destination, mood, or duration. The backend matches a database
            package and returns a day-by-day plan.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 rounded-2xl bg-white p-3">
            <textarea
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              rows={5}
              placeholder="Example: Build a 3 day wildlife forest tour for 2 people"
              className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-800 outline-none focus:border-travel-ocean"
            />
            <button
              type="submit"
              disabled={loading}
              className="mt-3 w-full rounded-xl bg-travel-sun px-5 py-3 text-sm font-bold text-travel-deep hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? "Building plan..." : "Generate Trip Plan"}
            </button>
          </form>

          <div className="mt-5 flex flex-wrap gap-2">
            {prompts.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => submitPlan(item)}
                className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white ring-1 ring-white/20 hover:bg-white/20"
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-3xl bg-slate-50 p-5 text-slate-800">
          {error ? <p className="rounded-xl bg-rose-50 p-4 text-sm font-bold text-rose-700">{error}</p> : null}

          {!plan ? (
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <p className="text-sm font-bold text-slate-950">Your generated plan will appear here.</p>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                It will include the matched package, image, estimated total, itinerary, and booking action.
              </p>
            </div>
          ) : null}

          {plan ? (
            <div className="space-y-5">
              <p className="rounded-xl bg-white p-4 text-sm font-semibold leading-6 shadow-sm">{plan.reply}</p>

              {plan.package ? (
                <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-100">
                  <img src={plan.package.image} alt={plan.package.title} className="h-56 w-full object-cover" />
                  <div className="p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wide text-travel-ocean">Matched package</p>
                        <h3 className="mt-1 text-2xl font-black text-slate-950">{plan.package.title}</h3>
                        <p className="mt-1 text-sm text-slate-500">
                          {plan.package.location} · {plan.package.duration} · {plan.package.type}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-teal-50 p-4 text-right">
                        <p className="text-xs font-bold uppercase tracking-wide text-travel-ocean">Estimated total</p>
                        <p className="mt-1 text-2xl font-black text-travel-deep">৳{plan.estimated_total.toLocaleString()}</p>
                        <p className="text-xs text-slate-500">{plan.travelers} traveler{plan.travelers > 1 ? "s" : ""}</p>
                      </div>
                    </div>
                    <p className="mt-4 text-sm leading-6 text-slate-600">{plan.package.description}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {plan.package.tags.map((tag) => (
                        <span key={tag} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}

              {plan.days.length > 0 ? (
                <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
                  <h3 className="text-xl font-black text-slate-950">Day-by-day itinerary</h3>
                  <div className="mt-5 space-y-4">
                    {plan.days.map((day) => (
                      <div key={day.day} className="rounded-xl bg-slate-50 p-4">
                        <p className="text-sm font-black text-travel-ocean">Day {day.day}: {day.title}</p>
                        <ul className="mt-2 space-y-1 text-sm text-slate-600">
                          {day.activities.map((activity) => (
                            <li key={activity}>- {activity}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {plan.booking_url ? (
                <Link
                  href={plan.booking_url}
                  className="block rounded-xl bg-travel-ocean px-5 py-3 text-center text-sm font-bold text-white hover:bg-teal-800"
                >
                  Continue to Booking
                </Link>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
