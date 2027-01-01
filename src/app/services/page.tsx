"use client";

import { useMemo, useState } from "react";
import { useEffect } from "react";
import Link from "next/link";
import { MapPin, Search, Sparkles, Truck } from "lucide-react";
import { createClient } from "@/lib/supabase/browser";

type ServiceListing = {
  id: string;
  name: string;
  category: string;
  area: string;
  price: string;
  phone: string;
  description: string;
  image: string;
  images: string[];
  videos: string[];
};

const services: ServiceListing[] = [
  { id: "1", name: "SwiftMove Kenya", category: "Moving", area: "Nairobi", price: "From KSh 3,500", phone: "0712 000 111", description: "Packing, loading, transport and unloading for apartments and offices.", image: "https://images.unsplash.com/photo-1600518464441-9154a4dea21b?auto=format&fit=crop&w=1000&q=85", images: [], videos: [] },
  { id: "2", name: "Sparkle Home Cleaning", category: "Cleaning", area: "Nairobi & Kiambu", price: "From KSh 1,500", phone: "0712 000 222", description: "Move-in, move-out and regular residential cleaning services.", image: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1000&q=85", images: [], videos: [] },
];

const counties = [
  "All counties","Baringo","Bomet","Bungoma","Busia","Elgeyo-Marakwet","Embu","Garissa","Homa Bay","Isiolo","Kajiado","Kakamega","Kericho","Kiambu","Kilifi","Kirinyaga","Kisii","Kisumu","Kitui","Kwale","Laikipia","Lamu","Machakos","Makueni","Mandera","Marsabit","Meru","Migori","Mombasa","Murang'a","Nairobi","Nakuru","Nandi","Narok","Nyamira","Nyandarua","Nyeri","Samburu","Siaya","Taita-Taveta","Tana River","Tharaka-Nithi","Trans Nzoia","Turkana","Uasin Gishu","Vihiga","Wajir","West Pokot",
];

export default function ServicesPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [county, setCounty] = useState("All counties");
  const [postedServices, setPostedServices] = useState<ServiceListing[]>([]);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("service_companies")
      .select("id,name,category,area,phone,price,description,images,videos")
      .eq("status", "published")
      .then(({ data }) => {
        if (data) {
          setPostedServices(data.map((service) => ({
            id: service.id,
            name: service.name,
            category: service.category,
            area: service.area,
            phone: service.phone,
            price: service.price,
            description: service.description,
            image: service.images?.[0] ?? "",
            images: service.images ?? [],
            videos: service.videos ?? [],
          })));
        }
      });
  }, []);

  const filtered = useMemo(() => [...postedServices, ...services].filter((service) =>
    (category === "All" || service.category === category) &&
    (county === "All counties" || service.area.toLowerCase().includes(county.toLowerCase())) &&
    `${service.name} ${service.area} ${service.description}`.toLowerCase().includes(query.toLowerCase()),
  ), [postedServices, query, category, county]);

  return (
    <main className="min-h-screen bg-[#f7f8f5] text-[#17231d]">
      <header className="border-b border-[#dde4dc] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold"><span className="grid size-9 place-items-center rounded-full bg-[#1d5638] text-white">S</span>Smart Rent</Link>
          <nav className="flex items-center gap-6 text-sm font-semibold"><Link href="/">Homes</Link><Link href="/services">Services</Link></nav>
        </div>
      </header>
      <section className="mx-auto max-w-7xl px-6 py-12">
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#718078]">Open to all companies — trusted local services</p>
        <h1 className="mt-2 text-5xl font-semibold tracking-tight">Moving & cleaning</h1>
        <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-[#dfe5de] bg-white p-3 md:flex-row">
          <label className="flex flex-1 items-center gap-3 px-3"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} className="w-full outline-none" placeholder="Search companies or location" /></label>
          <select value={county} onChange={(event) => setCounty(event.target.value)} className="rounded-xl border border-[#ccd6cf] px-4 py-3">{counties.map((item) => <option key={item}>{item}</option>)}</select>
          <select value={category} onChange={(event) => setCategory(event.target.value)} className="rounded-xl border border-[#ccd6cf] px-4 py-3"><option>All</option><option>Moving</option><option>Cleaning</option></select>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {filtered.map((service) => (
            <article key={service.id} className="overflow-hidden rounded-3xl border border-[#dde4dc] bg-white">
              {service.image ? (
                <img src={service.image} alt={service.name} className="h-64 w-full object-cover" />
              ) : (
                <div className="h-64 w-full bg-[#e7ede8]" />
              )}
              {service.videos?.length > 0 && (
                <div className="grid gap-2 px-5 pt-5 sm:grid-cols-2">
                  {service.videos.map((video) => (
                    <video key={video} src={video} controls preload="metadata" className="h-40 w-full rounded-xl object-cover" />
                  ))}
                </div>
              )}
              <div className="p-5">
                <div className="flex items-center justify-between"><span className="flex items-center gap-2 rounded-full bg-[#edf4ed] px-3 py-1 text-xs font-bold text-[#1d5638]">{service.category === "Moving" ? <Truck size={14} /> : <Sparkles size={14} />} {service.category}</span><strong>{service.price}</strong></div>
                <h2 className="mt-4 text-2xl font-semibold">{service.name}</h2>
                <p className="mt-2 flex items-center gap-1 text-sm text-[#718078]"><MapPin size={15} /> {service.area}</p>
                <p className="mt-4 leading-7 text-[#59685f]">{service.description}</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <a href="tel:+254714051790" className="rounded-xl bg-[#1d5638] px-5 py-3 font-semibold text-white">Call for more information</a>
                  <a href="https://wa.me/254714051790" target="_blank" rel="noreferrer" className="rounded-xl border border-[#1d5638] px-5 py-3 font-semibold text-[#1d5638]">WhatsApp</a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
      <footer className="border-t border-[#dde4dc] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-center px-6 py-6 text-sm font-medium text-[#718078]">
          Copyright © 2027 Stephen Kiambuthi Chege. All rights reserved.
        </div>
      </footer>
    </main>
  );
}
