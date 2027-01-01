"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bath, BedDouble, MapPin, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/browser";

export default function PropertyClient({ id }: { id: string }) {
  const [message, setMessage] = useState("");
  const [property, setProperty] = useState({
    title: "The Grove Apartments",
    area: "Westlands, Nairobi",
    rent: 65000,
    beds: 2,
    baths: 2,
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1600&q=85",
    videos: [] as string[],
  });

  useEffect(() => {
    async function loadProperty() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("properties")
          .select("title,address,county,monthly_rent,beds,baths,images,videos")
          .eq("id", id)
          .maybeSingle();
        if (!error && data) {
          setProperty({
            title: data.title,
            area: `${data.address}, ${data.county}`,
            rent: Number(data.monthly_rent),
            beds: data.beds,
            baths: data.baths,
            image: data.images?.[0] ?? "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1600&q=85",
            videos: data.videos ?? [],
          });
        }
      } catch {
        // Demo property fallback remains visible when Supabase is unavailable.
      }
    }
    loadProperty();
  }, [id]);

  return (
    <main className="min-h-screen bg-[#f7f8f5] text-[#17231d]">
      <header className="border-b border-[#dde4dc] bg-white"><div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4"><Link href="/" className="flex items-center gap-2 text-xl font-bold"><span className="grid size-9 place-items-center rounded-full bg-[#1d5638] text-white">S</span>Smart Rent</Link><Link href="/login" className="rounded-full border px-5 py-2.5 text-sm font-semibold">Sign in</Link></div></header>
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:grid-cols-[1fr_380px]">
        <div>
          <div className="overflow-hidden rounded-3xl"><img className="h-[520px] w-full object-cover" src={property.image} alt={property.title} /></div>
          {property.videos.length > 0 && (
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {property.videos.map((video) => (
                <video key={video} src={video} controls preload="metadata" className="h-64 w-full rounded-2xl bg-black object-cover" />
              ))}
            </div>
          )}
          <div className="mt-7">
            <p className="flex items-center gap-1 text-sm text-[#718078]"><MapPin size={16} /> {property.area}</p>
            <h1 className="mt-2 text-4xl font-semibold">{property.title}</h1>
            <div className="mt-5 flex gap-6 text-sm text-[#66756d]"><span className="flex items-center gap-2"><BedDouble size={18} /> {property.beds} bedrooms</span><span className="flex items-center gap-2"><Bath size={18} /> {property.baths} bathrooms</span><span className="flex items-center gap-2"><ShieldCheck size={18} /> Verified</span></div>
            <p className="mt-8 max-w-2xl leading-7 text-[#59685f]">A bright, modern apartment with secure parking, reliable utilities and convenient access to shopping, schools and public transport.</p>
          </div>
        </div>
        <aside className="h-fit rounded-3xl border border-[#dfe5de] bg-white p-6 shadow-[0_12px_35px_rgba(28,73,48,0.08)]">
          <p className="text-sm text-[#718078]">Monthly rent</p>
          <p className="mt-1 text-3xl font-bold">KSh {property.rent.toLocaleString()}</p>
          <div className="my-6 border-t border-[#edf0ec]" />
          <p className="text-sm text-[#718078]">Contact the property manager or sign in to send a booking request.</p>
          <button type="button" onClick={() => setMessage("Sign in to send a booking request. No payment is required from clients.")} className="mt-4 w-full rounded-xl bg-[#1d5638] px-5 py-3.5 text-center font-semibold text-white">Request to book</button>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <a href="tel:+254714051790" className="rounded-xl border border-[#1d5638] px-3 py-3 text-center text-sm font-semibold text-[#1d5638]">Call 0714 051 790</a>
            <a href="https://wa.me/254714051790" target="_blank" rel="noreferrer" className="rounded-xl border border-[#1d5638] px-3 py-3 text-center text-sm font-semibold text-[#1d5638]">WhatsApp</a>
          </div>
          {message && <p className="mt-3 rounded-xl bg-[#eef4ef] p-3 text-sm text-[#31533e]" role="status">{message}</p>}
        </aside>
      </div>
    </main>
  );
}
