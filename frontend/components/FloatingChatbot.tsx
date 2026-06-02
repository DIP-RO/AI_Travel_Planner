"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { packages as fallbackPackages, type TravelPackage } from "@/data/packages";
import { getPackages, getRecommendations } from "@/lib/api";

type ChatMessage = {
  id: number;
  role: "user" | "assistant";
  text: string;
  packages?: TravelPackage[];
  bookingIntent?: boolean;
};

const examples = [
  "Suggest beach under 10000 taka",
  "I want wildlife forest tour",
  "Book Cox Bazar package for me",
  "Need adventure trip"
];

const contextualBookingPattern = /\b(book|booking|order|reserve|checkout)\b.*\b(this|that|first|recommended|package)\b|\b(this|that|first|recommended)\b.*\b(book|order|reserve|checkout)\b/i;
const greetingPattern = /^(hi|hello|hey|salam|assalamu|assalamualaikum|good morning|good evening)\b/i;
const guidePattern = /\b(help|guide|how|next|what should|complete|fill|process)\b/i;
const summaryPattern = /\b(what.*booking|what.*selected|selected package|booking summary|summary|what am i booking|details)\b/i;
const checkoutPattern = /\b(checkout|payment|pay|bkash|card|cash|submit|confirm)\b/i;
const planningPattern = /\b(plan|planner|itinerary|schedule|day by day|trip plan|build.*trip)\b/i;

export default function FloatingChatbot() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [allPackages, setAllPackages] = useState<TravelPackage[]>(fallbackPackages);
  const [pageContext, setPageContext] = useState({ path: "", destination: "" });
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: "assistant",
      text: "Tell me your destination, budget, travel type, or say “book Cox Bazar package”. I will show only matching database packages."
    }
  ]);
  const [loading, setLoading] = useState(false);
  const nextId = useRef(2);

  useEffect(() => {
    setPageContext({
      path: window.location.pathname,
      destination: new URLSearchParams(window.location.search).get("destination") || ""
    });

    getPackages()
      .then((items) => setAllPackages(items.length ? items : fallbackPackages))
      .catch(() => setAllPackages(fallbackPackages));
  }, []);

  const currentPackage = useMemo(() => {
    const selectedDestination = decodeURIComponent(pageContext.destination || "").toLowerCase();
    if (!selectedDestination) return null;

    return (
      allPackages.find((travelPackage) => travelPackage.title.toLowerCase() === selectedDestination) ||
      allPackages.find((travelPackage) => travelPackage.title.toLowerCase().includes(selectedDestination)) ||
      null
    );
  }, [allPackages, pageContext.destination]);

  useEffect(() => {
    if (!pageContext.path.includes("/booking")) return;

    const guideText = currentPackage
      ? `You are on the booking page for ${currentPackage.title}. This package is ${currentPackage.duration}, ${currentPackage.type}, ৳${currentPackage.price.toLocaleString()} per traveler. Fill your contact info, travel date, travelers, transport, hotel, budget, and payment option, then submit the inquiry.`
      : "You are on the booking page. First select a destination package, then fill contact info, travel dates, travelers, transport, hotel, budget, payment option, and submit the inquiry.";

    setMessages((current) => {
      if (current.length > 1) return current;
      return [
        {
          id: 1,
          role: "assistant",
          text: `${guideText} You can ask “what am I booking?”, “how do I complete booking?”, or “help me checkout”.`,
          packages: currentPackage ? [currentPackage] : undefined,
          bookingIntent: Boolean(currentPackage)
        }
      ];
    });
  }, [currentPackage, pageContext.path]);

  const lastPackages = useMemo(
    () => [...messages].reverse().find((item) => item.packages?.length)?.packages || [],
    [messages]
  );

  const activeExamples = useMemo(() => {
    if (pageContext.path.includes("/booking")) {
      return currentPackage
        ? ["What am I booking?", "Guide my booking", "Help me checkout", `Book ${currentPackage.title}`]
        : ["How do I book?", "Find my best trip", "Suggest beach under 10000 taka", "Need adventure trip"];
    }

    return examples;
  }, [currentPackage, pageContext.path]);

  function addUserMessage(text: string) {
    const userMessage: ChatMessage = {
      id: nextId.current++,
      role: "user",
      text
    };
    setMessages((current) => [...current, userMessage]);
  }

  function addAssistantMessage(chat: Omit<ChatMessage, "id" | "role">) {
    setMessages((current) => [
      ...current,
      {
        id: nextId.current++,
        role: "assistant",
        ...chat
      }
    ]);
  }

  function handleContextualBooking(text: string) {
    const selectedPackage = currentPackage || lastPackages[0];
    const directCurrentBooking = currentPackage && /\b(book|booking|order|reserve|checkout|confirm)\b/i.test(text);

    if (!selectedPackage || (!contextualBookingPattern.test(text) && !directCurrentBooking)) {
      return false;
    }

    addUserMessage(text);
    addAssistantMessage({
      text: pageContext.path.includes("/booking")
        ? `You are already booking ${selectedPackage.title}. Complete the required fields, choose a payment option, and submit. Estimated package cost starts from ৳${selectedPackage.price.toLocaleString()} per traveler.`
        : `Sure. I selected ${selectedPackage.title} for booking. Review the package below and click Book Now to continue with the prefilled booking form.`,
      packages: [selectedPackage],
      bookingIntent: true
    });
    setMessage("");
    return true;
  }

  function handleLocalGuide(text: string) {
    const onBookingPage = pageContext.path.includes("/booking");
    const selectedPackage = currentPackage || lastPackages[0];

    if (greetingPattern.test(text)) {
      addUserMessage(text);
      addAssistantMessage({
        text: onBookingPage
          ? selectedPackage
            ? `Hi, I am your trip coach for this booking. You are booking ${selectedPackage.title}. I can explain the package, tell you exactly what fields to fill, or guide checkout.`
            : "Hi, I am your SmartTravel coach. I can help you choose a package, compare options, and complete the booking form. Tell me beach, nature, adventure, hill, wildlife, or your budget."
          : "Hi, I am your SmartTravel coach. I can recommend database packages, build a trip direction, compare options, or send you to booking. Tell me your destination, budget, travel style, or number of travelers.",
        packages: selectedPackage && onBookingPage ? [selectedPackage] : undefined,
        bookingIntent: Boolean(selectedPackage && onBookingPage)
      });
      setMessage("");
      return true;
    }

    if (planningPattern.test(text) && !onBookingPage) {
      addUserMessage(text);
      addAssistantMessage({
        text: "For a full AI trip plan, open Plan Trip and write one plain prompt such as: “Build a 3 day Cox's Bazar trip for 2 people under 20000 taka”. I will match a database package, create a day-by-day plan, estimate cost, and give you a booking link."
      });
      setMessage("");
      return true;
    }

    if (onBookingPage && selectedPackage && (summaryPattern.test(text) || guidePattern.test(text))) {
      addUserMessage(text);
      addAssistantMessage({
        text: `You are booking ${selectedPackage.title}: ${selectedPackage.location}, ${selectedPackage.duration}, ${selectedPackage.type}, ৳${selectedPackage.price.toLocaleString()} per traveler. Next fill full name, phone, email, travel date, return date, travelers, pickup city, transport, hotel, budget, and payment option. After submit, the inquiry is saved in the backend and you can continue to checkout.`,
        packages: [selectedPackage],
        bookingIntent: true
      });
      setMessage("");
      return true;
    }

    if (onBookingPage && checkoutPattern.test(text)) {
      addUserMessage(text);
      addAssistantMessage({
        text: selectedPackage
          ? `For checkout, select a payment option such as bKash, card, bank transfer, or cash on arrival. Then submit the booking inquiry. The form will create a booking record and show the checkout link with your selected destination and estimated amount.`
          : "Select a destination first, then choose your payment option and submit the inquiry. After submission, the checkout link will be prepared from your booking details."
      });
      setMessage("");
      return true;
    }

    if (onBookingPage && guidePattern.test(text)) {
      addUserMessage(text);
      addAssistantMessage({
        text: "Booking flow: choose destination, fill contact information, set travel and return dates, enter traveler count, choose pickup city, transport, hotel category, budget range, and payment option, then submit. If you want recommendations, tell me a budget or travel type."
      });
      setMessage("");
      return true;
    }

    return false;
  }

  async function submitQuery(query: string) {
    const trimmed = query.trim();
    if (!trimmed) return;

    if (handleContextualBooking(trimmed)) return;
    if (handleLocalGuide(trimmed)) return;

    addUserMessage(trimmed);
    setLoading(true);

    try {
      const data = await getRecommendations(trimmed);
      const assistantMessage: ChatMessage = {
        id: nextId.current++,
        role: "assistant",
        text: data.reply,
        packages: data.recommendations,
        bookingIntent: data.booking_intent
      };
      setMessages((current) => [...current, assistantMessage]);
      setMessage("");
    } catch {
      setMessages((current) => [
        ...current,
        {
          id: nextId.current++,
          role: "assistant",
          text: "Backend is unavailable. Start FastAPI so I can recommend packages from the database."
        }
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitQuery(message);
  }

  return (
    <div className="fixed bottom-24 right-4 z-[60] md:bottom-5 md:right-5">
      {open ? (
        <div className="fixed inset-x-3 bottom-24 max-h-[calc(100dvh-8rem)] overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-slate-200 md:static md:mb-3 md:w-[calc(100vw-2.5rem)] md:max-w-md">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <div>
              <p className="text-sm font-bold text-slate-950">AI Travel Assistant</p>
              <p className="text-xs text-slate-500">Personal trip coach</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full border border-slate-200 px-3 py-1 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              Close
            </button>
          </div>

          <div className="max-h-[calc(100dvh-13rem)] overflow-y-auto p-4 md:max-h-[560px]">
            <div className="space-y-4">
              {messages.map((chat) => (
                <div key={chat.id} className={chat.role === "user" ? "ml-10 text-right" : "mr-4"}>
                  <div
                    className={`inline-block rounded-2xl px-4 py-3 text-sm leading-6 ${
                      chat.role === "user"
                        ? "bg-travel-ocean text-white"
                        : "bg-slate-50 text-slate-700"
                    }`}
                  >
                    {chat.text}
                  </div>

                  {chat.packages && chat.packages.length > 0 ? (
                    <div className="mt-3 space-y-3 text-left">
                      {chat.packages.map((travelPackage) => (
                        <ChatPackageCard
                          key={travelPackage.id}
                          travelPackage={travelPackage}
                          bookingIntent={chat.bookingIntent}
                          closeChat={() => setOpen(false)}
                        />
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {activeExamples.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => submitQuery(example)}
                  className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-teal-50 hover:text-travel-ocean"
                >
                  {example}
                </button>
              ))}
            </div>

            {lastPackages.length > 0 ? (
              <p className="mt-4 text-xs font-semibold text-slate-500">
                Showing {lastPackages.length} recommended database package{lastPackages.length > 1 ? "s" : ""}.
                {" "}You can type “book this” to continue with the first recommendation.
              </p>
            ) : null}

            <form onSubmit={handleSubmit} className="mt-4">
              <textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                rows={3}
                placeholder={
                  pageContext.path.includes("/booking")
                    ? "Ask: what am I booking, help me checkout, or suggest a package"
                    : "Ask or book: Book Sundarbans package for me"
                }
                className="w-full resize-none rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-travel-ocean"
              />
              <button
                type="submit"
                disabled={loading}
                className="mt-2 w-full rounded-xl bg-travel-ocean px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? "Thinking..." : "Send"}
              </button>
            </form>
          </div>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-travel-ocean text-sm font-black text-white shadow-2xl ring-4 ring-white hover:bg-teal-800 md:h-14 md:w-14"
        aria-label="Open AI travel assistant"
      >
        AI
      </button>
    </div>
  );
}

function ChatPackageCard({
  travelPackage,
  bookingIntent,
  closeChat
}: {
  travelPackage: TravelPackage;
  bookingIntent?: boolean;
  closeChat: () => void;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <img src={travelPackage.image} alt={travelPackage.title} className="h-32 w-full object-cover" />
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-bold text-slate-950">{travelPackage.title}</p>
            <p className="mt-1 text-xs text-slate-500">{travelPackage.location}</p>
          </div>
          <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-travel-ocean">
            {travelPackage.type}
          </span>
        </div>
        <p className="mt-3 text-xs leading-5 text-slate-600">{travelPackage.description}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {travelPackage.tags.map((tag) => (
            <span key={tag} className="rounded-full bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-600">
              {tag}
            </span>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="font-bold text-travel-deep">৳{travelPackage.price.toLocaleString()}</span>
          <span className="text-slate-500">{travelPackage.duration}</span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Link
            href={`/packages/${travelPackage.id}`}
            onClick={closeChat}
            className="rounded-xl border border-slate-200 px-3 py-2 text-center text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            Details
          </Link>
          <Link
            href={`/booking?destination=${encodeURIComponent(travelPackage.title)}`}
            onClick={closeChat}
            className={`rounded-xl px-3 py-2 text-center text-xs font-bold text-white ${
              bookingIntent ? "bg-emerald-600 hover:bg-emerald-700" : "bg-travel-ocean hover:bg-teal-800"
            }`}
          >
            {bookingIntent ? "Book Now" : "Book"}
          </Link>
        </div>
      </div>
    </div>
  );
}
