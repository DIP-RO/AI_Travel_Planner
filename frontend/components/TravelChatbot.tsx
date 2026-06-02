"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { packages, type TravelPackage } from "@/data/packages";
import { getPackages, getRecommendations } from "@/lib/api";
import PackageCard from "./PackageCard";

export default function TravelChatbot() {
  const [allPackages, setAllPackages] = useState<TravelPackage[]>(packages);
  const [message, setMessage] = useState("");
  const [reply, setReply] = useState("Tell me your budget, destination, or travel style and I will recommend packages.");
  const [results, setResults] = useState<TravelPackage[]>(packages.slice(0, 3));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getPackages()
      .then((items) => {
        setAllPackages(items);
        setResults(items.slice(0, 3));
      })
      .catch(() => setAllPackages(packages));
  }, []);

  const examples = useMemo(
    () => [
      "I want a beach tour under 10000 taka",
      "Suggest a nature tour in Sylhet",
      "I need an adventure trip",
      "Show me forest tour"
    ],
    []
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = message.trim();

    if (!trimmed) return;

    setLoading(true);
    setReply("Analyzing destination, travel style, keywords, and budget...");

    try {
      const data = await getRecommendations(trimmed);
      setReply(data.reply);
      setResults(data.recommendations);
    } catch {
      setReply("Backend is unavailable, so I am showing popular packages from local fallback data.");
      setResults(allPackages.slice(0, 3));
    } finally {
      setLoading(false);
      setMessage("");
    }
  }

  return (
    <section id="assistant" className="bg-white px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="rounded-3xl bg-travel-deep p-5 shadow-soft sm:p-8 lg:p-10">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <div className="text-white">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-amber-200">AI travel assistant</p>
              <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Ask for a smart recommendation</h2>
              <p className="mt-4 text-slate-200">
                Type a natural request using destination, budget, or travel type. The assistant matches your words with
                local package data and uses OpenAI to write a short reply when your API key is available.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 rounded-2xl bg-white p-3">
                <textarea
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  rows={4}
                  placeholder="Example: I want a beach tour under 10000 taka"
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-800 outline-none focus:border-travel-ocean"
                />
                <button
                  type="submit"
                  className="mt-3 w-full rounded-xl bg-travel-sun px-5 py-3 text-sm font-bold text-travel-deep hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-70"
                  disabled={loading}
                >
                  {loading ? "Thinking..." : "Get Recommendations"}
                </button>
              </form>

              <div className="mt-5 flex flex-wrap gap-2">
                {examples.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => setMessage(example)}
                    className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white ring-1 ring-white/20 hover:bg-white/20"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4 sm:p-5">
              <div className="mb-5 rounded-xl bg-white p-4 text-sm font-medium leading-6 text-slate-700 shadow-sm">
                {reply}
              </div>
              {results.length > 0 ? (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {results.map((travelPackage) => (
                    <PackageCard key={travelPackage.id} travelPackage={travelPackage} />
                  ))}
                </div>
              ) : (
                <div className="rounded-xl bg-white p-5 text-sm font-semibold text-slate-600 shadow-sm">
                  No package cards to show yet. Try a clearer request like “beach under 10000 taka” or “book Sundarbans”.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
