"use client";

import { useEffect, useMemo, useState } from "react";
import { packages as fallbackPackages, type TravelPackage } from "@/data/packages";
import { getPackages, getRecommendations } from "@/lib/api";
import PackageCard from "./PackageCard";

const typeFilters = ["All", "Beach", "Nature", "Adventure", "Hill", "Wildlife"];
const budgetOptions = [
  { label: "Any budget", value: "0" },
  { label: "Under ৳8,000", value: "8000" },
  { label: "Under ৳10,000", value: "10000" },
  { label: "Under ৳12,000", value: "12000" },
  { label: "Under ৳15,000", value: "15000" }
];
const durationFilters = ["Any", "1-2 days", "3 days", "4+ days"];
const interestTags = ["beach", "nature", "adventure", "forest", "wildlife", "tea garden", "island", "hill"];
const sortOptions = [
  { label: "Recommended", value: "recommended" },
  { label: "Price: low to high", value: "price-asc" },
  { label: "Price: high to low", value: "price-desc" },
  { label: "Duration: short first", value: "duration-asc" },
  { label: "Duration: long first", value: "duration-desc" }
];

function getDurationDays(duration: string) {
  const match = duration.match(/\d+/);
  return match ? Number(match[0]) : 0;
}

export default function PackageList() {
  const [packages, setPackages] = useState<TravelPackage[]>(fallbackPackages);
  const [aiPackages, setAiPackages] = useState<TravelPackage[] | null>(null);
  const [aiNote, setAiNote] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState("All");
  const [selectedLocation, setSelectedLocation] = useState("All");
  const [maxBudget, setMaxBudget] = useState("0");
  const [duration, setDuration] = useState("Any");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState("recommended");

  const locations = useMemo(() => ["All", ...Array.from(new Set(packages.map((item) => item.location)))], [packages]);

  useEffect(() => {
    getPackages()
      .then(setPackages)
      .catch(() => setPackages(fallbackPackages));
  }, []);

  const filteredPackages = useMemo(() => {
    const query = aiPackages ? "" : search.trim().toLowerCase();
    const sourcePackages = aiPackages || packages;

    const results = sourcePackages.filter((travelPackage) => {
      const searchableText = [
        travelPackage.title,
        travelPackage.location,
        travelPackage.type,
        travelPackage.description,
        ...travelPackage.tags
      ]
        .join(" ")
        .toLowerCase();

      const days = getDurationDays(travelPackage.duration);
      const matchesQuery = !query || searchableText.includes(query);
      const matchesType = selectedType === "All" || travelPackage.type === selectedType;
      const matchesLocation = selectedLocation === "All" || travelPackage.location === selectedLocation;
      const matchesBudget = maxBudget === "0" || travelPackage.price <= Number(maxBudget);
      const matchesDuration =
        duration === "Any" ||
        (duration === "1-2 days" && days <= 2) ||
        (duration === "3 days" && days === 3) ||
        (duration === "4+ days" && days >= 4);
      const matchesTags =
        selectedTags.length === 0 || selectedTags.every((tag) => searchableText.includes(tag.toLowerCase()));

      return matchesQuery && matchesType && matchesLocation && matchesBudget && matchesDuration && matchesTags;
    });

    return [...results].sort((a, b) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "duration-asc") return getDurationDays(a.duration) - getDurationDays(b.duration);
      if (sortBy === "duration-desc") return getDurationDays(b.duration) - getDurationDays(a.duration);
      return 0;
    });
  }, [aiPackages, duration, maxBudget, packages, search, selectedLocation, selectedTags, selectedType, sortBy]);

  const activeFilterCount = [
    search,
    selectedType !== "All",
    selectedLocation !== "All",
    maxBudget !== "0",
    duration !== "Any",
    selectedTags.length > 0
  ].filter(Boolean).length;

  function toggleTag(tag: string) {
    setSelectedTags((current) => (current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag]));
    if (aiPackages) clearAiResults();
  }

  async function handleAiRecommend() {
    const queryParts = [
      search.trim(),
      selectedType !== "All" ? selectedType : "",
      selectedLocation !== "All" ? selectedLocation : "",
      maxBudget !== "0" ? `under ${maxBudget} taka` : "",
      duration !== "Any" ? duration : "",
      selectedTags.join(" ")
    ].filter(Boolean);
    const query = queryParts.join(" ") || "recommend Bangladesh travel package";

    setAiLoading(true);
    setAiNote("AI is ranking matching database packages by destination, style, budget, duration, and interests...");

    try {
      const data = await getRecommendations(query);
      setAiPackages(data.recommendations);
      setAiNote(data.reply);
      setSelectedType("All");
      setSelectedLocation("All");
      setMaxBudget("0");
      setDuration("Any");
      setSelectedTags([]);
    } catch {
      setAiNote("Could not connect to the backend AI recommendation endpoint.");
    } finally {
      setAiLoading(false);
    }
  }

  function clearAiResults() {
    setAiPackages(null);
    setAiNote("");
  }

  function resetFilters() {
    setSearch("");
    setSelectedType("All");
    setSelectedLocation("All");
    setMaxBudget("0");
    setDuration("Any");
    setSelectedTags([]);
    setSortBy("recommended");
    clearAiResults();
  }

  return (
    <section id="packages" className="bg-slate-50 px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-travel-ocean">Roaming BD packages</p>
            <h2 className="mt-3 text-2xl font-bold text-slate-950 sm:text-4xl">Plan your Bangladesh trip properly</h2>
            <p className="mt-3 max-w-2xl text-slate-600">
              Use filters like destination, budget, duration, interests, and AI ranking to find only relevant packages.
            </p>
          </div>
          <div className="rounded-2xl bg-white px-5 py-4 text-sm shadow-soft ring-1 ring-slate-100 md:min-w-44">
            <p className="font-bold text-slate-950">{filteredPackages.length} packages found</p>
            <p className="mt-1 text-slate-500">{activeFilterCount} active filter{activeFilterCount === 1 ? "" : "s"}</p>
          </div>
        </div>

        <div className="mt-8 rounded-3xl bg-white p-5 shadow-soft ring-1 ring-slate-100 sm:p-6">
          <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr_0.8fr]">
            <label className="text-sm font-bold text-slate-700">
              Search destination, tag, or natural request
              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  if (aiPackages) clearAiResults();
                }}
                placeholder="Example: beach under 10000 taka, wildlife forest, Sylhet nature"
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-travel-ocean"
              />
            </label>

            <label className="text-sm font-bold text-slate-700">
              Destination
              <select
                value={selectedLocation}
                onChange={(event) => {
                  setSelectedLocation(event.target.value);
                  if (aiPackages) clearAiResults();
                }}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-travel-ocean"
              >
                {locations.map((location) => (
                  <option key={location} value={location}>
                    {location}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm font-bold text-slate-700">
              Sort
              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-travel-ocean"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <label className="text-sm font-bold text-slate-700">
              Max budget
              <select
                value={maxBudget}
                onChange={(event) => {
                  setMaxBudget(event.target.value);
                  if (aiPackages) clearAiResults();
                }}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-travel-ocean"
              >
                {budgetOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm font-bold text-slate-700">
              Duration
              <select
                value={duration}
                onChange={(event) => {
                  setDuration(event.target.value);
                  if (aiPackages) clearAiResults();
                }}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-travel-ocean"
              >
                {durationFilters.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-end">
              <button
                type="button"
                onClick={handleAiRecommend}
                disabled={aiLoading}
                className="w-full rounded-xl bg-travel-ocean px-4 py-3 text-sm font-bold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {aiLoading ? "AI ranking..." : "AI Recommend"}
              </button>
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="mt-6">
            <p className="text-sm font-bold text-slate-700">Travel interests</p>
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
              {interestTags.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                      active
                        ? "bg-travel-ocean text-white shadow-soft"
                        : "bg-slate-100 text-slate-700 hover:bg-teal-50 hover:text-travel-ocean"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6">
            <p className="text-sm font-bold text-slate-700">Package type</p>
            <div className="mt-3 flex gap-3 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
              {typeFilters.map((filter) => {
                const active = selectedType === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => {
                      setSelectedType(filter);
                      if (aiPackages) clearAiResults();
                    }}
                    className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                      active
                        ? "bg-travel-ocean text-white shadow-soft"
                        : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {filter}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {aiNote ? (
          <div className="mt-6 rounded-2xl bg-white p-5 text-sm font-semibold leading-6 text-slate-700 shadow-soft ring-1 ring-slate-100">
            {aiNote}
            {aiPackages ? (
              <button type="button" onClick={clearAiResults} className="ml-3 text-travel-ocean underline">
                Clear AI results
              </button>
            ) : null}
          </div>
        ) : null}

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredPackages.map((travelPackage) => (
            <PackageCard key={travelPackage.id} travelPackage={travelPackage} />
          ))}
        </div>

        {filteredPackages.length === 0 ? (
          <div className="mt-10 rounded-2xl bg-white p-8 text-center text-slate-600 shadow-soft">
            No packages found. Adjust filters or ask AI with a clearer destination, budget, or travel style.
          </div>
        ) : null}
      </div>
    </section>
  );
}
