"use client";

import Link from "next/link";
import { useState } from "react";

const navItems = [
  { label: "Plan Trip", href: "/plan-trip" },
  { label: "Packages", href: "/#packages" },
  { label: "Dashboard", href: "/dashboard" }
];

const mobileNavItems = [
  { label: "Home", href: "/" },
  { label: "Plan", href: "/plan-trip" },
  { label: "Trips", href: "/#packages" },
  { label: "Board", href: "/dashboard" }
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/30 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 md:py-4 lg:px-8">
        <Link href="/" className="text-lg font-black text-travel-deep sm:text-xl">
          SmartTravel BD
        </Link>

        <button
          type="button"
          className="rounded-full bg-travel-ocean px-4 py-2 text-xs font-bold text-white shadow-sm md:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-label="Toggle navigation"
        >
          {open ? "Close" : "Menu"}
        </button>

        <div className="hidden items-center gap-7 md:flex">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className="text-sm font-medium text-slate-700 hover:text-travel-ocean">
              {item.label}
            </Link>
          ))}
          <Link
            href="/plan-trip"
            className="rounded-full bg-travel-ocean px-5 py-2.5 text-sm font-semibold text-white shadow-soft hover:bg-teal-800"
          >
            Plan a Trip
          </Link>
        </div>
      </nav>

      {open ? (
        <div className="border-t border-slate-100 bg-white px-4 py-4 md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-3">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-md px-2 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/plan-trip"
              className="rounded-xl bg-travel-ocean px-3 py-3 text-center text-sm font-bold text-white"
              onClick={() => setOpen(false)}
            >
              Start AI Trip Planner
            </Link>
          </div>
        </div>
      ) : null}

      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 px-3 pb-[calc(0.6rem+env(safe-area-inset-bottom))] pt-2 shadow-[0_-12px_30px_rgba(15,23,42,0.08)] backdrop-blur md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-4 gap-2">
          {mobileNavItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-2xl px-2 py-2 text-center text-[11px] font-black text-slate-600 hover:bg-teal-50 hover:text-travel-ocean"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}
