import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import HomeShowcase from "@/components/HomeShowcase";
import Navbar from "@/components/Navbar";
import PackageList from "@/components/PackageList";

export default function Home() {
  return (
    <main className="min-h-screen">
      <Navbar />
      <Hero />
      <HomeShowcase />
      <PackageList />
      <Footer />
    </main>
  );
}
