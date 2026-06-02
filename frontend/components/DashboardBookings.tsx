"use client";

import { useEffect, useState } from "react";
import { type BookingInquiry, getBookingInquiries } from "@/lib/api";

export default function DashboardBookings() {
  const [bookings, setBookings] = useState<BookingInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getBookingInquiries()
      .then(setBookings)
      .catch(() => setError("Could not load bookings. Start the FastAPI backend."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-5 md:grid-cols-3">
          <Metric label="Total inquiries" value={String(bookings.length)} />
          <Metric label="Pending checkout" value={String(bookings.filter((item) => item.payment_method !== "Pay Later").length)} />
          <Metric label="Pay later" value={String(bookings.filter((item) => item.payment_method === "Pay Later").length)} />
        </div>

        <div className="mt-8 rounded-3xl bg-white p-5 shadow-soft ring-1 ring-slate-100">
          <h2 className="text-2xl font-bold text-slate-950">Recent Booking Inquiries</h2>
          {loading ? <p className="mt-5 text-sm text-slate-600">Loading bookings...</p> : null}
          {error ? <p className="mt-5 rounded-xl bg-rose-50 p-4 text-sm font-semibold text-rose-700">{error}</p> : null}

          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Destination</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Travelers</th>
                  <th className="px-4 py-3">Hotel</th>
                  <th className="px-4 py-3">Payment</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.id} className="border-b border-slate-100 last:border-0">
                    <td className="px-4 py-4">
                      <p className="font-bold text-slate-950">{booking.full_name}</p>
                      <p className="text-xs text-slate-500">{booking.email}</p>
                    </td>
                    <td className="px-4 py-4 font-semibold text-slate-700">{booking.destination}</td>
                    <td className="px-4 py-4 text-slate-600">{booking.travel_date}</td>
                    <td className="px-4 py-4 text-slate-600">{booking.travelers}</td>
                    <td className="px-4 py-4 text-slate-600">{booking.hotel_category || "Not set"}</td>
                    <td className="px-4 py-4">
                      <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-travel-ocean">
                        {booking.payment_method || "Not set"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!loading && bookings.length === 0 && !error ? (
            <p className="mt-6 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">No booking inquiries yet.</p>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-soft ring-1 ring-slate-100">
      <p className="text-sm font-semibold text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-black text-travel-deep">{value}</p>
    </div>
  );
}
