import type { Metadata } from "next";
import BookingForm from "@/components/BookingForm";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Booking Inquiry | SmartTravel BD",
  description: "Submit a detailed booking inquiry for a Bangladesh travel package."
};

type BookingPageProps = {
  searchParams: Promise<{ destination?: string }>;
};

export default async function BookingPage({ searchParams }: BookingPageProps) {
  const params = await searchParams;
  const destination = params.destination ? decodeURIComponent(params.destination) : "";

  return (
    <main className="min-h-screen bg-slate-50">
      <Navbar />
      <section className="bg-travel-deep px-4 py-14 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-amber-200">Dedicated booking page</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">Request a Custom Travel Plan</h1>
          <p className="mt-4 max-w-2xl text-slate-200">
            Share your destination, travel date, group size, and preferences. The backend validates the request and
            stores it as a real booking inquiry.
          </p>
        </div>
      </section>
      <BookingForm
        defaultDestination={destination}
        pageTitle={destination ? `Book ${destination}` : "Complete your booking inquiry"}
        pageDescription="Use this dedicated form for a cleaner booking workflow with validation, destination prefill, and backend submission."
      />
      <Footer />
    </main>
  );
}
