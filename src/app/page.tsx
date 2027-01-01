"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Bath, BedDouble, MapPin, Search, SlidersHorizontal } from "lucide-react";

const listings = [
  { id: "1", title: "The Grove Apartments", area: "Westlands, Nairobi", beds: 2, baths: 2, rent: 65000, type: "Apartment", image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=85" },
  { id: "2", title: "Karen Garden Villa", area: "Karen, Nairobi", beds: 4, baths: 3, rent: 180000, type: "Villa", image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=85" },
  { id: "3", title: "Palm Court", area: "Kilimani, Nairobi", beds: 1, baths: 1, rent: 42000, type: "Apartment", image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=85" },
  { id: "4", title: "Riverside Duplex", area: "Riverside, Nairobi", beds: 3, baths: 3, rent: 95000, type: "Duplex", image: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=85" },
];

const counties = [
  "All counties",
  "Baringo","Bomet","Bungoma","Busia","Elgeyo-Marakwet","Embu","Garissa","Homa Bay","Isiolo","Kajiado","Kakamega","Kericho","Kiambu","Kilifi","Kirinyaga","Kisii","Kisumu","Kitui","Kwale","Laikipia","Lamu","Machakos","Makueni","Mandera","Marsabit","Meru","Migori","Mombasa","Murang'a","Nairobi","Nakuru","Nandi","Narok","Nyamira","Nyandarua","Nyeri","Samburu","Siaya","Taita-Taveta","Tana River","Tharaka-Nithi","Trans Nzoia","Turkana","Uasin Gishu","Vihiga","Wajir","West Pokot",
];

export default function Home() {
  const [location, setLocation] = useState("");
  const [type, setType] = useState("All");
  const [maxRent, setMaxRent] = useState("200000");
  const [beds, setBeds] = useState("0");
  const [baths, setBaths] = useState("0");
  const [county, setCounty] = useState("All counties");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filteredListings = useMemo(() => listings.filter((listing) => {
    const matchesLocation = `${listing.title} ${listing.area}`.toLowerCase().includes(location.trim().toLowerCase());
    const matchesType = type === "All" || listing.type === type;
    const matchesRent = listing.rent <= Number(maxRent);
    const matchesCounty = county === "All counties" || listing.area.toLowerCase().includes(county.toLowerCase());
    const matchesBeds = listing.beds >= Number(beds);
    const matchesBaths = listing.baths >= Number(baths);
    return matchesLocation && matchesType && matchesRent && matchesCounty && matchesBeds && matchesBaths;
  }), [location, type, maxRent, county, beds, baths]);

  return (
    <main className="min-h-screen bg-[#f7f8f5] text-[#17231d]">
      <header className="border-b border-[#dde4dc] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold tracking-tight">
            <span className="grid size-9 place-items-center rounded-full bg-[#1d5638] text-white">S</span>
            Smart Rent
          </Link>
          <nav className="hidden items-center gap-8 text-sm font-medium md:flex">
            <Link href="/">Homes</Link><Link href="/services">Services</Link><Link href="/dashboard">My bookings</Link><Link href="/owner">Post</Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login" className="rounded-full px-4 py-2 text-sm font-semibold">Sign in</Link>
            <Link href="/login" className="rounded-full bg-[#1d5638] px-5 py-2.5 text-sm font-semibold text-white">Get started</Link>
          </div>
        </div>
      </header>

      <section className="border-b border-[#dde4dc] bg-white">
        <div className="mx-auto max-w-7xl px-6 pb-10 pt-14">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.18em] text-[#8a9a90]">Kenya-wide rentals — all 47 counties</p>
          <h1 className="max-w-3xl text-5xl font-semibold leading-[1.05] tracking-tight md:text-6xl">A place that feels right.</h1>
          <div className="mt-8 flex max-w-5xl flex-col gap-3 rounded-2xl border border-[#dfe5de] bg-white p-2 shadow-[0_12px_35px_rgba(28,73,48,0.08)] md:flex-row">
            <label className="flex flex-1 items-center gap-3 rounded-xl px-4 py-3"><MapPin size={20} className="text-[#668072]" /><input value={location} onChange={(event) => setLocation(event.target.value)} className="w-full outline-none" placeholder="Location, county or property name" /></label>
            <button type="button" onClick={() => setFiltersOpen((open) => !open)} className="flex items-center justify-center gap-2 rounded-xl border border-[#ccd6cf] px-5 py-3 font-semibold"><SlidersHorizontal size={18} /> Filters</button>
            <button type="button" className="flex items-center justify-center gap-2 rounded-xl bg-[#1d5638] px-6 py-3 font-semibold text-white"><Search size={18} /> Search</button>
          </div>
          {filtersOpen && (
            <div className="mt-3 grid max-w-5xl gap-3 rounded-2xl border border-[#dfe5de] bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
              <label className="text-sm font-semibold">County<select value={county} onChange={(event) => setCounty(event.target.value)} className="mt-2 w-full rounded-lg border border-[#ccd6cf] px-3 py-2.5">{counties.map((item) => <option key={item}>{item}</option>)}</select></label>
              <label className="text-sm font-semibold">Property type<select value={type} onChange={(event) => setType(event.target.value)} className="mt-2 w-full rounded-lg border border-[#ccd6cf] px-3 py-2.5"><option>All</option><option>Apartment</option><option>Villa</option><option>Duplex</option></select></label>
              <label className="text-sm font-semibold">Maximum rent<select value={maxRent} onChange={(event) => setMaxRent(event.target.value)} className="mt-2 w-full rounded-lg border border-[#ccd6cf] px-3 py-2.5"><option value="50000">KSh 50,000</option><option value="100000">KSh 100,000</option><option value="200000">KSh 200,000</option></select></label>
              <label className="text-sm font-semibold">Minimum bedrooms<select value={beds} onChange={(event) => setBeds(event.target.value)} className="mt-2 w-full rounded-lg border border-[#ccd6cf] px-3 py-2.5"><option value="0">Any</option><option value="1">1+</option><option value="2">2+</option><option value="3">3+</option><option value="4">4+</option></select></label>
              <label className="text-sm font-semibold">Minimum bathrooms<select value={baths} onChange={(event) => setBaths(event.target.value)} className="mt-2 w-full rounded-lg border border-[#ccd6cf] px-3 py-2.5"><option value="0">Any</option><option value="1">1+</option><option value="2">2+</option><option value="3">3+</option></select></label>
            </div>
          )}
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-6 flex items-center justify-between">
          <div><h2 className="text-2xl font-semibold">Homes available</h2><p className="mt-1 text-sm text-[#718078]">{filteredListings.length} verified properties</p></div>
          <button type="button" onClick={() => setFiltersOpen((open) => !open)} className="flex items-center gap-2 rounded-full border border-[#ccd6cf] bg-white px-4 py-2 text-sm font-semibold"><SlidersHorizontal size={16} /> Filters</button>
        </div>
        {filteredListings.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredListings.map((listing) => (
              <Link key={listing.id} href={`/properties/${listing.id}`} className="group overflow-hidden rounded-2xl border border-[#e1e6df] bg-white transition hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(35,67,48,0.12)]">
                <div className="relative aspect-[4/3] overflow-hidden"><img src={listing.image} alt={listing.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /><span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold">{listing.type}</span></div>
                <div className="p-4">
                  <h3 className="font-semibold">{listing.title}</h3>
                  <p className="mt-1 flex items-center gap-1 text-sm text-[#748179]"><MapPin size={14} /> {listing.area}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-[#edf0ec] pt-3">
                    <div className="flex gap-3 text-sm text-[#66756d]"><span className="flex items-center gap-1"><BedDouble size={16} /> {listing.beds}</span><span className="flex items-center gap-1"><Bath size={16} /> {listing.baths}</span></div>
                    <p className="font-bold">KSh {listing.rent.toLocaleString()}<span className="text-xs font-normal text-[#7d8982]">/mo</span></p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#dfe5de] bg-white p-10 text-center"><h3 className="font-semibold">No homes match these filters</h3><button type="button" onClick={() => { setLocation(""); setCounty("All counties"); setType("All"); setMaxRent("200000"); setBeds("0"); setBaths("0"); }} className="mt-4 rounded-xl bg-[#1d5638] px-5 py-2.5 text-sm font-semibold text-white">Clear filters</button></div>
        )}
      </section>
      <footer className="border-t border-[#dde4dc] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-6 text-sm font-medium text-[#718078] sm:flex-row">
          <span>Published by Stephen Kiambuthi Chege</span>
          <div className="flex items-center gap-4">
            <a href="tel:+254714051790" className="font-semibold text-[#1d5638]">Call 0714 051 790</a>
            <a href="https://wa.me/254714051790" target="_blank" rel="noreferrer" className="font-semibold text-[#1d5638]">WhatsApp</a>
          </div>
        </div>
      </footer>
    </main>
  );
}
