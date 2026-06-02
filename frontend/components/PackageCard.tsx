import Link from "next/link";
import type { TravelPackage } from "@/data/packages";

type PackageCardProps = {
  travelPackage: TravelPackage;
};

export default function PackageCard({ travelPackage }: PackageCardProps) {
  return (
    <article className="overflow-hidden rounded-2xl bg-white shadow-soft ring-1 ring-slate-100 transition hover:-translate-y-1 hover:shadow-lg">
      <div className="aspect-[4/3] overflow-hidden">
        <img
          src={travelPackage.image}
          alt={travelPackage.title}
          className="h-full w-full object-cover transition duration-500 hover:scale-105"
        />
      </div>
      <div className="p-5">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-950">{travelPackage.title}</h3>
            <p className="mt-1 text-sm text-slate-500">{travelPackage.location}</p>
          </div>
          <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-travel-ocean">
            {travelPackage.type}
          </span>
        </div>

        <p className="min-h-[72px] text-sm leading-6 text-slate-600">{travelPackage.description}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          {travelPackage.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-400">Starts from</p>
            <p className="text-xl font-extrabold text-travel-deep">৳{travelPackage.price.toLocaleString()}</p>
          </div>
          <p className="text-sm font-semibold text-slate-600">{travelPackage.duration}</p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <Link
            href={`/packages/${travelPackage.id}`}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-center text-sm font-bold text-slate-700 hover:bg-slate-50"
          >
            Details
          </Link>
          <Link
            href={`/booking?destination=${encodeURIComponent(travelPackage.title)}`}
            className="rounded-xl bg-travel-ocean px-4 py-2.5 text-center text-sm font-bold text-white hover:bg-teal-800"
          >
            Book
          </Link>
        </div>
      </div>
    </article>
  );
}
