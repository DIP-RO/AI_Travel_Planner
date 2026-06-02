import type { Metadata } from "next";
import DashboardBookings from "@/components/DashboardBookings";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "User Dashboard | SmartTravel BD",
  description: "View booking inquiries for the demo travel recommendation website."
};

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <Navbar />
      <section className="bg-travel-deep px-4 py-14 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-amber-200">User dashboard</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">Booking Inquiry Dashboard</h1>
          <p className="mt-4 max-w-2xl text-slate-200">
            A simple dashboard view for the interview demo. It lists submitted inquiries from SQLite through FastAPI.
          </p>
        </div>
      </section>
      <DashboardBookings />
      <Footer />
    </main>
  );
}
