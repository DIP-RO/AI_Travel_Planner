import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Checkout | SmartTravel BD",
  description: "Demo checkout page for selected travel package payment option."
};

type CheckoutPageProps = {
  searchParams: Promise<{
    bookingId?: string;
    destination?: string;
    method?: string;
    amount?: string;
  }>;
};

export default async function CheckoutPage({ searchParams }: CheckoutPageProps) {
  const params = await searchParams;
  const destination = params.destination ? decodeURIComponent(params.destination) : "Selected package";
  const method = params.method ? decodeURIComponent(params.method) : "Pay Later";
  const amount = Number(params.amount || 0);

  return (
    <main className="min-h-screen bg-slate-50">
      <Navbar />
      <section className="px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_0.8fr]">
          <div className="rounded-3xl bg-white p-6 shadow-soft ring-1 ring-slate-100 sm:p-8">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-travel-ocean">Demo checkout</p>
            <h1 className="mt-3 text-4xl font-bold text-slate-950">Confirm Payment Option</h1>
            <p className="mt-4 text-slate-600">
              This is a checkout-style demo page. No real payment is processed, but it shows the selected payment method
              and package amount for the booking inquiry.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <Info label="Booking ID" value={params.bookingId || "N/A"} />
              <Info label="Destination" value={destination} />
              <Info label="Payment method" value={method} />
              <Info label="Estimated amount" value={amount > 0 ? `৳${amount.toLocaleString()}` : "Pending quote"} />
            </div>

            <div className="mt-8 rounded-2xl bg-slate-50 p-5">
              <p className="font-bold text-slate-950">Payment instructions</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                For a real OTA product, this page would connect to SSLCommerz, Stripe, bKash, Nagad, or a bank payment
                gateway. For this coding test, it remains a safe static checkout simulation.
              </p>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/dashboard" className="rounded-full bg-travel-ocean px-6 py-3 text-center text-sm font-bold text-white hover:bg-teal-800">
                View Dashboard
              </Link>
              <Link href="/#packages" className="rounded-full border border-slate-300 px-6 py-3 text-center text-sm font-bold text-slate-700 hover:bg-slate-100">
                Explore More Packages
              </Link>
            </div>
          </div>

          <div className="rounded-3xl bg-travel-deep p-6 text-white shadow-soft sm:p-8">
            <h2 className="text-2xl font-bold">Checkout Status</h2>
            <div className="mt-6 space-y-4">
              <Step title="Inquiry submitted" active />
              <Step title="Payment option selected" active />
              <Step title="Manual confirmation pending" />
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-5 ring-1 ring-slate-100">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-2 font-bold text-slate-900">{value}</p>
    </div>
  );
}

function Step({ title, active = false }: { title: string; active?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span className={`h-3 w-3 rounded-full ${active ? "bg-travel-sun" : "bg-white/30"}`} />
      <span className={active ? "font-bold text-white" : "text-slate-300"}>{title}</span>
    </div>
  );
}
