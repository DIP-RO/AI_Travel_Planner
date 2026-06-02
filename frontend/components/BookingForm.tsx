"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { packages } from "@/data/packages";
import { createBookingInquiry } from "@/lib/api";

const bookingSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  phone: z.string().min(6, "Phone number is required"),
  email: z.string().email("Enter a valid email"),
  destination: z.string().min(1, "Select a destination"),
  travelDate: z.string().min(1, "Travel date is required"),
  returnDate: z.string().optional(),
  travelers: z.coerce.number().min(1, "At least one traveler is required"),
  pickupCity: z.string().min(1, "Pickup city is required"),
  transportType: z.string().min(1, "Select transport type"),
  hotelCategory: z.string().min(1, "Select hotel category"),
  budgetRange: z.string().min(1, "Select budget range"),
  paymentMethod: z.string().min(1, "Select a payment method"),
  specialRequests: z.string().optional(),
  message: z.string().optional()
});

type BookingFormValues = z.infer<typeof bookingSchema>;

type BookingFormProps = {
  defaultDestination?: string;
  pageTitle?: string;
  pageDescription?: string;
};

const defaultValues = (destination: string): BookingFormValues => ({
  fullName: "",
  phone: "",
  email: "",
  destination,
  travelDate: "",
  returnDate: "",
  travelers: 1,
  pickupCity: "Dhaka",
  transportType: "",
  hotelCategory: "",
  budgetRange: "",
  paymentMethod: "",
  specialRequests: "",
  message: destination ? `I am interested in ${destination}. Please share availability and package details.` : ""
});

export default function BookingForm({
  defaultDestination = "",
  pageTitle = "Ready to plan your trip?",
  pageDescription = "Send your preferred destination, travel date, group size, hotel preference, and payment option."
}: BookingFormProps) {
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState("");
  const [checkoutUrl, setCheckoutUrl] = useState("");
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: defaultValues(defaultDestination)
  });

  const destination = watch("destination");
  const paymentMethod = watch("paymentMethod");
  const travelers = watch("travelers") || 1;
  const transportType = watch("transportType");
  const hotelCategory = watch("hotelCategory");
  const budgetRange = watch("budgetRange");
  const selectedPackage = useMemo(
    () => packages.find((travelPackage) => travelPackage.title === destination),
    [destination]
  );
  const totalEstimate = selectedPackage ? selectedPackage.price * travelers : 0;

  function selectPackage(title: string) {
    const travelPackage = packages.find((item) => item.title === title);
    setValue("destination", title, { shouldDirty: true, shouldValidate: true });
    setValue(
      "message",
      travelPackage ? `I am interested in ${travelPackage.title}. Please confirm availability and final quotation.` : "",
      { shouldDirty: true }
    );
  }

  async function onSubmit(values: BookingFormValues) {
    setSuccess(false);
    setServerError("");
    setCheckoutUrl("");

    try {
      const booking = await createBookingInquiry({
        full_name: values.fullName,
        phone: values.phone,
        email: values.email,
        destination: values.destination,
        travel_date: values.travelDate,
        travelers: values.travelers,
        return_date: values.returnDate,
        pickup_city: values.pickupCity,
        transport_type: values.transportType,
        hotel_category: values.hotelCategory,
        budget_range: values.budgetRange,
        payment_method: values.paymentMethod,
        special_requests: values.specialRequests,
        message: values.message
      });

      setCheckoutUrl(
        `/checkout?bookingId=${booking.id}&destination=${encodeURIComponent(values.destination)}&method=${encodeURIComponent(
          values.paymentMethod
        )}&amount=${totalEstimate}`
      );
      setSuccess(true);
      reset(defaultValues(defaultDestination));
    } catch {
      setServerError("Backend is not running. Start FastAPI, then submit again.");
    }
  }

  return (
    <section id="booking" className="bg-slate-50 px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.75fr_1.25fr] lg:items-start">
        <div className="min-w-0">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-travel-ocean">Booking inquiry</p>
          <h2 className="mt-3 text-2xl font-bold text-slate-950 sm:text-4xl">{pageTitle}</h2>
          <p className="mt-4 text-slate-600">{pageDescription}</p>

          <div className="mt-6 rounded-2xl bg-white p-5 shadow-soft ring-1 ring-slate-100">
            <p className="text-sm font-bold text-slate-950">Booking Summary</p>
            <div className="mt-4 space-y-3 text-sm text-slate-600">
              <Summary label="Destination" value={destination || "Not selected"} />
              <Summary label="Travelers" value={`${travelers} traveler${travelers > 1 ? "s" : ""}`} />
              <Summary label="Payment" value={paymentMethod || "Not selected"} />
              <Summary label="Transport" value={transportType || "Not selected"} />
              <Summary label="Hotel" value={hotelCategory || "Not selected"} />
              <Summary label="Budget" value={budgetRange || "Not selected"} />
              <Summary
                label="Estimated total"
                value={selectedPackage ? `৳${totalEstimate.toLocaleString()}` : "Select a package"}
              />
            </div>
          </div>

          {selectedPackage ? (
            <SelectedPackageCard travelPackage={selectedPackage} travelers={travelers} />
          ) : (
            <div className="mt-6 rounded-2xl bg-white p-5 shadow-soft ring-1 ring-slate-100">
              <p className="text-sm font-bold text-slate-950">Choose a package to book</p>
              <div className="mt-4 space-y-3">
                {packages.map((travelPackage) => (
                  <button
                    key={travelPackage.id}
                    type="button"
                    onClick={() => selectPackage(travelPackage.title)}
                    className="flex w-full gap-3 rounded-xl border border-slate-100 p-3 text-left hover:border-travel-ocean hover:bg-teal-50"
                  >
                    <img src={travelPackage.image} alt={travelPackage.title} className="h-16 w-20 rounded-lg object-cover" />
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-slate-950">{travelPackage.title}</span>
                      <span className="mt-1 block text-xs text-slate-500">
                        {travelPackage.type} · {travelPackage.duration} · ৳{travelPackage.price.toLocaleString()}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="min-w-0 rounded-3xl bg-white p-4 shadow-soft ring-1 ring-slate-100 sm:p-8">
          <div className={`mb-6 rounded-2xl p-5 ${selectedPackage ? "bg-teal-50 ring-1 ring-teal-100" : "bg-amber-50 ring-1 ring-amber-100"}`}>
            {selectedPackage ? (
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <img src={selectedPackage.image} alt={selectedPackage.title} className="h-24 w-full rounded-xl object-cover sm:w-32" />
                <div className="flex-1">
                  <p className="text-xs font-bold uppercase tracking-wide text-travel-ocean">You are booking</p>
                  <h3 className="mt-1 text-xl font-black text-slate-950">{selectedPackage.title}</h3>
                  <p className="mt-1 text-sm text-slate-600">
                    {selectedPackage.location} · {selectedPackage.duration} · {selectedPackage.type}
                  </p>
                  <p className="mt-2 text-sm font-bold text-slate-900">
                    ৳{selectedPackage.price.toLocaleString()} per person × {travelers} = ৳{totalEstimate.toLocaleString()}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm font-bold text-amber-800">
                Select a destination/package first so the booking and checkout summary can show exactly what you are ordering.
              </p>
            )}
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Full name" error={errors.fullName?.message}>
              <input {...register("fullName")} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-travel-ocean" />
            </Field>
            <Field label="Phone number" error={errors.phone?.message}>
              <input {...register("phone")} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-travel-ocean" />
            </Field>
            <Field label="Email" error={errors.email?.message}>
              <input {...register("email")} type="email" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-travel-ocean" />
            </Field>
            <Field label="Destination" error={errors.destination?.message}>
              <select {...register("destination")} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-travel-ocean">
                <option value="">Select destination</option>
                {packages.map((travelPackage) => (
                  <option key={travelPackage.id} value={travelPackage.title}>
                    {travelPackage.title}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Travel date" error={errors.travelDate?.message}>
              <input {...register("travelDate")} type="date" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-travel-ocean" />
            </Field>
            <Field label="Return date" error={errors.returnDate?.message}>
              <input {...register("returnDate")} type="date" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-travel-ocean" />
            </Field>
            <Field label="Number of travelers" error={errors.travelers?.message}>
              <input {...register("travelers", { valueAsNumber: true })} min="1" type="number" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-travel-ocean" />
            </Field>
            <Field label="Pickup city" error={errors.pickupCity?.message}>
              <input {...register("pickupCity")} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-travel-ocean" />
            </Field>
            <Field label="Transport type" error={errors.transportType?.message}>
              <select {...register("transportType")} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-travel-ocean">
                <option value="">Select transport</option>
                <option value="Bus">Bus</option>
                <option value="Train">Train</option>
                <option value="Air">Air</option>
                <option value="Private Car">Private Car</option>
              </select>
            </Field>
            <Field label="Hotel category" error={errors.hotelCategory?.message}>
              <select {...register("hotelCategory")} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-travel-ocean">
                <option value="">Select hotel</option>
                <option value="Budget">Budget</option>
                <option value="Standard">Standard</option>
                <option value="Premium">Premium</option>
                <option value="Luxury">Luxury</option>
              </select>
            </Field>
            <Field label="Budget range" error={errors.budgetRange?.message}>
              <select {...register("budgetRange")} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-travel-ocean">
                <option value="">Select budget</option>
                <option value="Under 10000">Under ৳10,000</option>
                <option value="10000-15000">৳10,000 - ৳15,000</option>
                <option value="15000-25000">৳15,000 - ৳25,000</option>
                <option value="Flexible">Flexible</option>
              </select>
            </Field>
            <Field label="Payment option" error={errors.paymentMethod?.message}>
              <select {...register("paymentMethod")} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-travel-ocean">
                <option value="">Select payment</option>
                <option value="Pay Later">Pay Later</option>
                <option value="bKash">bKash</option>
                <option value="Nagad">Nagad</option>
                <option value="Card">Card</option>
                <option value="Bank Transfer">Bank Transfer</option>
              </select>
            </Field>
          </div>

          <Field label="Special requests" error={errors.specialRequests?.message} className="mt-5 block">
            <textarea {...register("specialRequests")} rows={3} className="mt-2 w-full resize-none rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-travel-ocean" placeholder="Room preference, food preference, accessibility needs, guide requirement." />
          </Field>

          <Field label="Message" error={errors.message?.message} className="mt-5 block">
            <textarea {...register("message")} rows={4} className="mt-2 w-full resize-none rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-travel-ocean" placeholder="Tell us anything else about your trip." />
          </Field>

          {success ? (
            <div className="mt-5 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
              <p>Booking inquiry submitted successfully!</p>
              {checkoutUrl ? (
                <Link href={checkoutUrl} className="mt-3 inline-flex rounded-lg bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700">
                  Continue to checkout
                </Link>
              ) : null}
            </div>
          ) : null}

          {serverError ? <p className="mt-5 rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{serverError}</p> : null}

          <button type="submit" className="mt-6 w-full rounded-xl bg-travel-ocean px-5 py-3.5 text-sm font-bold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-70" disabled={isSubmitting}>
            {isSubmitting ? "Submitting..." : "Submit Inquiry"}
          </button>
        </form>
      </div>
    </section>
  );
}

function Field({
  label,
  error,
  className = "",
  children
}: {
  label: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`text-sm font-semibold text-slate-700 ${className}`}>
      {label}
      {children}
      {error ? <span className="mt-1 block text-xs font-semibold text-rose-600">{error}</span> : null}
    </label>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-2 last:border-b-0 last:pb-0">
      <span className="min-w-0">{label}</span>
      <span className="max-w-[55%] text-right font-bold text-slate-900">{value}</span>
    </div>
  );
}

function SelectedPackageCard({
  travelPackage,
  travelers
}: {
  travelPackage: (typeof packages)[number];
  travelers: number;
}) {
  const total = travelPackage.price * travelers;

  return (
    <div className="mt-6 overflow-hidden rounded-2xl bg-white shadow-soft ring-1 ring-slate-100">
      <img src={travelPackage.image} alt={travelPackage.title} className="h-44 w-full object-cover" />
      <div className="p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-travel-ocean">Selected package</p>
            <h3 className="mt-1 text-xl font-black text-slate-950">{travelPackage.title}</h3>
            <p className="mt-1 text-sm text-slate-500">{travelPackage.location}</p>
          </div>
          <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-travel-ocean">{travelPackage.type}</span>
        </div>

        <p className="mt-4 text-sm leading-6 text-slate-600">{travelPackage.description}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          {travelPackage.tags.map((tag) => (
            <span key={tag} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <PackageFact label="Duration" value={travelPackage.duration} />
          <PackageFact label="Per person" value={`৳${travelPackage.price.toLocaleString()}`} />
          <PackageFact label="Travelers" value={String(travelers)} />
          <PackageFact label="Estimated total" value={`৳${total.toLocaleString()}`} />
        </div>
      </div>
    </div>
  );
}

function PackageFact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 font-bold text-slate-900">{value}</p>
    </div>
  );
}
