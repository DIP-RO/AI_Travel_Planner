import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import PackageCard from "@/components/PackageCard";
import { packages } from "@/data/packages";

type PackageDetailsPageProps = {
  params: Promise<{ id: string }>;
};

function findPackage(id: string) {
  return packages.find((travelPackage) => travelPackage.id === Number(id));
}

export async function generateStaticParams() {
  return packages.map((travelPackage) => ({ id: String(travelPackage.id) }));
}

export async function generateMetadata({ params }: PackageDetailsPageProps): Promise<Metadata> {
  const { id } = await params;
  const travelPackage = findPackage(id);

  if (!travelPackage) {
    return { title: "Package Not Found | SmartTravel BD" };
  }

  return {
    title: `${travelPackage.title} | SmartTravel BD`,
    description: travelPackage.description
  };
}

export default async function PackageDetailsPage({ params }: PackageDetailsPageProps) {
  const { id } = await params;
  const travelPackage = findPackage(id);

  if (!travelPackage) {
    notFound();
  }

  const relatedPackages = packages
    .filter((item) => item.id !== travelPackage.id && (item.type === travelPackage.type || item.tags.some((tag) => travelPackage.tags.includes(tag))))
    .slice(0, 3);

  return (
    <main className="min-h-screen bg-slate-50">
      <Navbar />

      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
          <div className="overflow-hidden rounded-3xl shadow-soft">
            <img src={travelPackage.image} alt={travelPackage.title} className="h-full min-h-[360px] w-full object-cover" />
          </div>

          <div className="flex flex-col justify-center">
            <Link href="/#packages" className="text-sm font-bold text-travel-ocean hover:text-teal-800">
              Back to packages
            </Link>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-travel-ocean">{travelPackage.type}</span>
              {travelPackage.tags.map((tag) => (
                <span key={tag} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                  {tag}
                </span>
              ))}
            </div>
            <h1 className="mt-5 text-4xl font-bold leading-tight text-slate-950 sm:text-5xl">{travelPackage.title}</h1>
            <p className="mt-4 text-lg text-slate-600">{travelPackage.description}</p>

            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Info label="Location" value={travelPackage.location} />
              <Info label="Duration" value={travelPackage.duration} />
              <Info label="Type" value={travelPackage.type} />
              <Info label="Price" value={`৳${travelPackage.price.toLocaleString()}`} />
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href={`/booking?destination=${encodeURIComponent(travelPackage.title)}`}
                className="rounded-full bg-travel-ocean px-6 py-3 text-center text-sm font-bold text-white hover:bg-teal-800"
              >
                Book This Package
              </Link>
              <Link
                href="/#assistant"
                className="rounded-full border border-slate-300 px-6 py-3 text-center text-sm font-bold text-slate-700 hover:bg-slate-100"
              >
                Ask AI for Alternatives
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl bg-white p-6 shadow-soft ring-1 ring-slate-100">
              <h2 className="text-xl font-bold text-slate-950">Package Highlights</h2>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
                <li>Curated Bangladesh travel experience for quick interview-demo booking.</li>
                <li>AI assistant can compare packages by type, destination, keyword, and budget.</li>
                <li>Booking inquiry is validated on the frontend and backend before storage.</li>
              </ul>
            </div>
            <div className="rounded-2xl bg-white p-6 shadow-soft ring-1 ring-slate-100">
              <h2 className="text-xl font-bold text-slate-950">Good For</h2>
              <p className="mt-4 text-sm leading-6 text-slate-600">
                Travelers looking for a {travelPackage.type.toLowerCase()} focused trip in {travelPackage.location} with
                a simple inquiry-based booking flow.
              </p>
            </div>
            <div className="rounded-2xl bg-white p-6 shadow-soft ring-1 ring-slate-100">
              <h2 className="text-xl font-bold text-slate-950">AI Recommendation Tip</h2>
              <p className="mt-4 text-sm leading-6 text-slate-600">
                Try asking the floating assistant: “Suggest similar {travelPackage.type.toLowerCase()} packages under{" "}
                {travelPackage.price + 3000} taka”.
              </p>
            </div>
          </div>
        </div>
      </section>

      {relatedPackages.length > 0 ? (
        <section className="bg-white px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-travel-ocean">Recommended packages</p>
            <h2 className="mt-3 text-3xl font-bold text-slate-950">You may also like</h2>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {relatedPackages.map((item) => (
                <PackageCard key={item.id} travelPackage={item} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <Footer />
    </main>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-2 text-sm font-bold text-slate-800">{value}</p>
    </div>
  );
}
