import type { Metadata } from "next";
import AITripPlanner from "@/components/AITripPlanner";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import TripPlanner from "@/components/TripPlanner";

export const metadata: Metadata = {
  title: "Plan Trip | SmartTravel BD",
  description: "Generate an AI Bangladesh trip plan and choose Roaming BD package ideas."
};

export default function PlanTripPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <Navbar />
      <section className="bg-travel-deep px-4 py-16 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-amber-200">Plan trip</p>
          <h1 className="mt-3 max-w-4xl text-4xl font-bold leading-tight sm:text-5xl">
            Build a Bangladesh trip plan from one plain text prompt
          </h1>
          <p className="mt-4 max-w-2xl text-slate-200">
            Use AI to match a package from the database, generate a day-by-day itinerary, estimate total cost, and
            continue into booking with the package preselected.
          </p>
        </div>
      </section>
      <TripPlanner />
      <AITripPlanner />
      <Footer />
    </main>
  );
}
