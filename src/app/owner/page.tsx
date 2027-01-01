"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Building2, Eye, Plus, Upload, Wallet, X } from "lucide-react";
import { createClient } from "@/lib/supabase/browser";

const counties = [
  "Baringo","Bomet","Bungoma","Busia","Elgeyo-Marakwet","Embu","Garissa","Homa Bay","Isiolo","Kajiado","Kakamega","Kericho","Kiambu","Kilifi","Kirinyaga","Kisii","Kisumu","Kitui","Kwale","Laikipia","Lamu","Machakos","Makueni","Mandera","Marsabit","Meru","Migori","Mombasa","Murang'a","Nairobi","Nakuru","Nandi","Narok","Nyamira","Nyandarua","Nyeri","Samburu","Siaya","Taita-Taveta","Tana River","Tharaka-Nithi","Trans Nzoia","Turkana","Uasin Gishu","Vihiga","Wajir","West Pokot",
];

export default function OwnerPage() {
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [postingFee, setPostingFee] = useState(50);
  const [propertyCount, setPropertyCount] = useState(0);
  const [serviceCount, setServiceCount] = useState(0);
  const [propertyViews, setPropertyViews] = useState(0);
  const [ownerProperties, setOwnerProperties] = useState<Array<{ id: string; title: string; status: string }>>([]);
  const [ownerServices, setOwnerServices] = useState<Array<{ id: string; name: string; status: string }>>([]);
  const [previews, setPreviews] = useState<Array<{ url: string; kind: "image" | "video"; name: string }>>([]);
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [servicePreviews, setServicePreviews] = useState<Array<{ url: string; kind: "image" | "video"; name: string }>>([]);
  const [serviceForm, setServiceForm] = useState({
    name: "",
    category: "Moving",
    area: "",
    phone: "",
    price: "",
    description: "",
  });
  const [form, setForm] = useState({
    title: "",
    description: "",
    address: "",
    county: "",
    rent: "",
    beds: "1",
    baths: "1",
  });

  useEffect(() => {
    async function loadRole() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();
      setIsAdmin(profile?.role === "admin");
      const [propertiesResult, servicesResult] = await Promise.all([
        supabase
          .from("properties")
          .select("id,title,status")
          .eq("owner_id", user.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("service_companies")
          .select("id,name,status")
          .eq("owner_id", user.id)
          .order("created_at", { ascending: false }),
      ]);
      const properties = propertiesResult.data ?? [];
      const services = servicesResult.data ?? [];
      setPropertyCount(properties.length);
      setServiceCount(services.length);
      setOwnerProperties(properties);
      setOwnerServices(services);
      if (properties.length) {
        const { count } = await supabase
          .from("property_views")
          .select("*", { count: "exact", head: true })
          .in("property_id", properties.map((item) => item.id));
        setPropertyViews(count ?? 0);
      }
      if (profile?.role !== "admin") {
        const { count } = await supabase
          .from("mpesa_requests")
          .select("*", { count: "exact", head: true })
          .eq("user_id", user.id)
          .eq("status", "PAID");
        setPostingFee(50 + (count ?? 0) * 100);
      }
    }
    loadRole();
  }, []);

  function updateField(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function selectMedia(files: FileList | null) {
    if (!files) return;
    const selected = Array.from(files).slice(0, 12);
    setPreviews(selected.map((file) => ({
      url: URL.createObjectURL(file),
      kind: file.type.startsWith("video/") ? "video" : "image",
      name: file.name,
    })));
  }

  function selectServiceMedia(files: FileList | null) {
    if (!files) return;
    const selected = Array.from(files).slice(0, 12);
    setServicePreviews(selected.map((file) => ({
      url: URL.createObjectURL(file),
      kind: file.type.startsWith("video/") ? "video" : "image",
      name: file.name,
    })));
  }

  async function submitService(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Sign in to post a service company.");

      const mediaInput = event.currentTarget.elements.namedItem("serviceMedia") as HTMLInputElement;
      const files = Array.from(mediaInput.files ?? []);
      if (!files.length) throw new Error("Add at least one service photo or video.");

      const postingId = crypto.randomUUID();
      const images: string[] = [];
      const videos: string[] = [];

      for (const file of files.slice(0, 12)) {
        const isImage = file.type.startsWith("image/");
        const isVideo = file.type.startsWith("video/");
        if (!isImage && !isVideo) throw new Error("Only images and videos can be uploaded.");
        if (isImage && file.size > 10 * 1024 * 1024) throw new Error("Each photo must be smaller than 10 MB.");
        if (isVideo && file.size > 100 * 1024 * 1024) throw new Error("Each video must be smaller than 100 MB.");

        const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
        const path = `${user.id}/services/${postingId}/${crypto.randomUUID()}.${extension}`;
        const { error: uploadError } = await supabase.storage.from("property-images").upload(path, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });
        if (uploadError) throw uploadError;

        const { data: publicUrl } = supabase.storage.from("property-images").getPublicUrl(path);
        if (isImage) images.push(publicUrl.publicUrl);
        if (isVideo) videos.push(publicUrl.publicUrl);
      }

      if (isAdmin) {
        const response = await fetch("/api/admin/zero-fee-post", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            kind: "service",
            service: { ...serviceForm, id: postingId, images, videos },
          }),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Admin service posting failed.");
        setMessage("Admin posting completed without a payment fee.");
        setShowServiceForm(false);
        setServicePreviews([]);
        setServiceForm({ name: "", category: "Moving", area: "", phone: "", price: "", description: "" });
        return;
      }

      const phone = window.prompt(
        `Enter M-Pesa phone number for the KSh ${postingFee} posting fee:`,
      );
      if (!phone) throw new Error("M-Pesa phone number is required.");

      const response = await fetch("/api/mpesa/service-post/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, service: { ...serviceForm, id: postingId, images, videos } }),
      });
      const payment = await response.json();
      if (!response.ok) throw new Error(payment.error || "Service posting fee payment could not be started.");

      setMessage(
        `Check M-Pesa and approve the KSh ${postingFee} posting fee. The service will be submitted after payment.`,
      );
      setShowServiceForm(false);
      setServicePreviews([]);
      setServiceForm({ name: "", category: "Moving", area: "", phone: "", price: "", description: "" });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Service could not be submitted.");
    } finally {
      setLoading(false);
    }
  }

  async function submitProperty(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Sign in as an owner or manager before posting a property.");

      const fileInput = (event.currentTarget.elements.namedItem("media") as HTMLInputElement);
      const files = Array.from(fileInput.files ?? []);
      if (!files.length) throw new Error("Add at least one property photo or video.");

      const propertyId = crypto.randomUUID();
      const imagePaths: string[] = [];
      const videoPaths: string[] = [];

      for (const file of files.slice(0, 12)) {
        const isImage = file.type.startsWith("image/");
        const isVideo = file.type.startsWith("video/");
        if (!isImage && !isVideo) throw new Error("Only images and videos can be uploaded.");
        if (isImage && file.size > 10 * 1024 * 1024) throw new Error("Each photo must be smaller than 10 MB.");
        if (isVideo && file.size > 100 * 1024 * 1024) throw new Error("Each video must be smaller than 100 MB.");
        const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
        const path = `${user.id}/${propertyId}/${crypto.randomUUID()}.${extension}`;
        const { error } = await supabase.storage.from("property-images").upload(path, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });
        if (error) throw error;

        const { data: publicUrl } = supabase.storage.from("property-images").getPublicUrl(path);
        if (isImage) imagePaths.push(publicUrl.publicUrl);
        if (isVideo) videoPaths.push(publicUrl.publicUrl);
      }

      if (isAdmin) {
        const response = await fetch("/api/admin/zero-fee-post", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            kind: "property",
            property: {
              id: propertyId,
              title: form.title,
              description: form.description,
              address: form.address,
              county: form.county,
              monthly_rent: Number(form.rent),
              deposit: 0,
              beds: Number(form.beds),
              baths: Number(form.baths),
              images: imagePaths,
              videos: videoPaths,
            },
          }),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Admin property posting failed.");
        setMessage("Admin posting completed without a payment fee.");
        setPreviews([]);
        setShowForm(false);
        setForm({ title: "", description: "", address: "", county: "", rent: "", beds: "1", baths: "1" });
        return;
      }

      const phone = window.prompt(`Enter M-Pesa phone number for the KSh ${postingFee} posting fee:`);
      if (!phone) throw new Error("M-Pesa phone number is required.");

      const response = await fetch("/api/mpesa/posting/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone,
          property: {
            id: propertyId,
            title: form.title,
            description: form.description,
            address: form.address,
            county: form.county,
            monthly_rent: Number(form.rent),
            deposit: 0,
            beds: Number(form.beds),
            baths: Number(form.baths),
            images: imagePaths,
            videos: videoPaths,
          },
        }),
      });
      const payment = await response.json();
      if (!response.ok) throw new Error(payment.error || "Posting fee payment could not be started.");

      setMessage(`Check M-Pesa and approve the KSh ${postingFee} posting fee. The property will be submitted after payment.`);
      setPreviews([]);
      setShowForm(false);
      setForm({ title: "", description: "", address: "", county: "", rent: "", beds: "1", baths: "1" });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Property could not be submitted.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f8f5] text-[#17231d]">
      <header className="border-b border-[#dde4dc] bg-white"><div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4"><Link href="/" className="flex items-center gap-2 text-xl font-bold"><span className="grid size-9 place-items-center rounded-full bg-[#1d5638] text-white">S</span>Smart Rent</Link><button className="rounded-full border px-4 py-2 text-sm font-semibold">Owner account</button></div></header>
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm text-[#718078]">Owner dashboard</p><h1 className="mt-1 text-4xl font-semibold">My properties & services</h1></div><div className="flex gap-3"><button onClick={() => setShowServiceForm(true)} className="flex items-center gap-2 rounded-xl border border-[#ccd6cf] bg-white px-5 py-3 font-semibold"><Plus size={18} /> Add service</button><button onClick={() => setShowForm(true)} className="flex items-center gap-2 rounded-xl bg-[#1d5638] px-5 py-3 font-semibold text-white"><Plus size={18} /> Add property</button></div></div>
        {message && <p className="mt-5 rounded-xl border border-[#dfe5de] bg-white p-4 text-sm" role="status">{message}</p>}
        <div className="mt-8 grid gap-4 sm:grid-cols-3"><div className="rounded-2xl border border-[#dde4dc] bg-white p-5"><Building2 className="text-[#1d5638]" /><p className="mt-8 text-sm text-[#718078]">Properties</p><p className="mt-1 text-3xl font-bold">{propertyCount}</p></div><div className="rounded-2xl border border-[#dde4dc] bg-white p-5"><Eye className="text-[#1d5638]" /><p className="mt-8 text-sm text-[#718078]">Property views</p><p className="mt-1 text-3xl font-bold">{propertyViews}</p></div><div className="rounded-2xl border border-[#dde4dc] bg-white p-5"><Wallet className="text-[#1d5638]" /><p className="mt-8 text-sm text-[#718078]">Services</p><p className="mt-1 text-3xl font-bold">{serviceCount}</p></div></div>
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="overflow-hidden rounded-2xl border border-[#dde4dc] bg-white"><div className="border-b px-5 py-4 font-semibold">All listed homes</div>{ownerProperties.length ? ownerProperties.map((item) => <div key={item.id} className="flex items-center justify-between border-b px-5 py-4 last:border-0"><div><p className="font-semibold">{item.title}</p><p className="mt-1 text-sm capitalize text-[#718078]">{item.status}</p></div><Link href={`/properties/${item.id}`} className="rounded-lg border px-4 py-2 text-sm font-semibold">View</Link></div>) : <p className="p-5 text-sm text-[#718078]">No properties posted yet.</p>}</div>
          <div className="overflow-hidden rounded-2xl border border-[#dde4dc] bg-white"><div className="border-b px-5 py-4 font-semibold">All listed services</div>{ownerServices.length ? ownerServices.map((item) => <div key={item.id} className="flex items-center justify-between border-b px-5 py-4 last:border-0"><div><p className="font-semibold">{item.name}</p><p className="mt-1 text-sm capitalize text-[#718078]">{item.status}</p></div><Link href="/services" className="rounded-lg border px-4 py-2 text-sm font-semibold">View</Link></div>) : <p className="p-5 text-sm text-[#718078]">No services posted yet.</p>}</div>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[#17231d]/45 p-4">
          <form onSubmit={submitProperty} className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between"><div><p className="text-sm font-bold uppercase tracking-[0.14em] text-[#718078]">Property submission</p><h2 className="mt-1 text-2xl font-semibold">Add a rental</h2></div><button type="button" onClick={() => setShowForm(false)} className="grid size-10 place-items-center rounded-full border"><X size={18} /></button></div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-semibold sm:col-span-2">Property title<input required value={form.title} onChange={(event) => updateField("title", event.target.value)} className="mt-2 w-full rounded-xl border border-[#ccd6cf] px-4 py-3 outline-none" placeholder="The Grove Apartments" /></label>
              <label className="text-sm font-semibold">County<select required value={form.county} onChange={(event) => updateField("county", event.target.value)} className="mt-2 w-full rounded-xl border border-[#ccd6cf] px-4 py-3"><option value="">Select county</option>{counties.map((county) => <option key={county}>{county}</option>)}</select></label>
              <label className="text-sm font-semibold">Address<input required value={form.address} onChange={(event) => updateField("address", event.target.value)} className="mt-2 w-full rounded-xl border border-[#ccd6cf] px-4 py-3 outline-none" placeholder="Westlands" /></label>
              <label className="text-sm font-semibold">Monthly rent (KSh)<input required min="1" type="number" value={form.rent} onChange={(event) => updateField("rent", event.target.value)} className="mt-2 w-full rounded-xl border border-[#ccd6cf] px-4 py-3 outline-none" /></label>
              <div className="grid grid-cols-2 gap-3"><label className="text-sm font-semibold">Bedrooms<select value={form.beds} onChange={(event) => updateField("beds", event.target.value)} className="mt-2 w-full rounded-xl border border-[#ccd6cf] px-3 py-3"><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option></select></label><label className="text-sm font-semibold">Bathrooms<select value={form.baths} onChange={(event) => updateField("baths", event.target.value)} className="mt-2 w-full rounded-xl border border-[#ccd6cf] px-3 py-3"><option>1</option><option>2</option><option>3</option><option>4</option></select></label></div>
              <label className="text-sm font-semibold sm:col-span-2">Description<textarea required rows={4} value={form.description} onChange={(event) => updateField("description", event.target.value)} className="mt-2 w-full rounded-xl border border-[#ccd6cf] px-4 py-3 outline-none" placeholder="Describe the house, security, utilities and nearby amenities..." /></label>
              <label className="sm:col-span-2">
                <span className="text-sm font-semibold">Property photos and videos</span>
                <span className="mt-2 flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#ccd6cf] bg-[#fafbf9] p-5 text-center"><Upload size={26} className="mb-2 text-[#718078]" /><b>Choose up to 12 photos or videos</b><small className="mt-1 text-[#718078]">Photos: 10 MB each · Videos: 100 MB each</small><input name="media" type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime" multiple onChange={(event) => selectMedia(event.target.files)} className="mt-4 block text-sm" /></span>
              </label>
              {previews.length > 0 && <div className="sm:col-span-2 grid grid-cols-2 gap-3 sm:grid-cols-4">{previews.map((preview) => preview.kind === "image" ? <img key={preview.url} src={preview.url} alt={preview.name} className="h-28 w-full rounded-xl object-cover" /> : <video key={preview.url} src={preview.url} controls preload="metadata" className="h-28 w-full rounded-xl object-cover" />)}</div>}
            </div>
            <button disabled={loading} type="submit" className="mt-6 w-full rounded-xl bg-[#1d5638] px-5 py-3.5 font-semibold text-white disabled:opacity-60">{loading ? "Processing..." : isAdmin ? "Submit property without payment" : `Pay KSh ${postingFee} & submit property`}</button>
          </form>
        </div>
      )}
      {showServiceForm && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[#17231d]/45 p-4">
          <form onSubmit={submitService} className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between"><div><p className="text-sm font-bold uppercase tracking-[0.14em] text-[#718078]">Company submission</p><h2 className="mt-1 text-2xl font-semibold">Post a service</h2></div><button type="button" onClick={() => setShowServiceForm(false)} className="grid size-10 place-items-center rounded-full border"><X size={18} /></button></div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-semibold sm:col-span-2">Company name<input required value={serviceForm.name} onChange={(event) => setServiceForm((current) => ({ ...current, name: event.target.value }))} className="mt-2 w-full rounded-xl border border-[#ccd6cf] px-4 py-3" placeholder="SwiftMove Kenya" /></label>
              <label className="text-sm font-semibold">Service type<select value={serviceForm.category} onChange={(event) => setServiceForm((current) => ({ ...current, category: event.target.value }))} className="mt-2 w-full rounded-xl border border-[#ccd6cf] px-3 py-3"><option>Moving</option><option>Cleaning</option></select></label>
              <label className="text-sm font-semibold">Starting price (KSh)<input required value={serviceForm.price} onChange={(event) => setServiceForm((current) => ({ ...current, price: event.target.value }))} className="mt-2 w-full rounded-xl border border-[#ccd6cf] px-4 py-3" placeholder="3500" /></label>
              <label className="text-sm font-semibold">Coverage county<select required value={serviceForm.area} onChange={(event) => setServiceForm((current) => ({ ...current, area: event.target.value }))} className="mt-2 w-full rounded-xl border border-[#ccd6cf] px-4 py-3"><option value="">Select county</option>{counties.map((county) => <option key={county}>{county}</option>)}</select></label>
              <label className="text-sm font-semibold">Phone number<input required value={serviceForm.phone} onChange={(event) => setServiceForm((current) => ({ ...current, phone: event.target.value }))} className="mt-2 w-full rounded-xl border border-[#ccd6cf] px-4 py-3" placeholder="0712 000 000" /></label>
              <label className="text-sm font-semibold sm:col-span-2">Description<textarea required rows={4} value={serviceForm.description} onChange={(event) => setServiceForm((current) => ({ ...current, description: event.target.value }))} className="mt-2 w-full rounded-xl border border-[#ccd6cf] px-4 py-3" placeholder="Describe your services, vehicles, equipment and coverage." /></label>
              <label className="sm:col-span-2">
                <span className="text-sm font-semibold">Service photos and videos</span>
                <span className="mt-2 flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#ccd6cf] bg-[#fafbf9] p-5 text-center"><Upload size={26} className="mb-2 text-[#718078]" /><b>Choose up to 12 photos or videos</b><small className="mt-1 text-[#718078]">Photos: 10 MB each · Videos: 100 MB each</small><input name="serviceMedia" type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime" multiple onChange={(event) => selectServiceMedia(event.target.files)} className="mt-4 block text-sm" /></span>
              </label>
              {servicePreviews.length > 0 && <div className="sm:col-span-2 grid grid-cols-2 gap-3 sm:grid-cols-4">{servicePreviews.map((preview) => preview.kind === "image" ? <img key={preview.url} src={preview.url} alt={preview.name} className="h-28 w-full rounded-xl object-cover" /> : <video key={preview.url} src={preview.url} controls preload="metadata" className="h-28 w-full rounded-xl object-cover" />)}</div>}
            </div>
            <button disabled={loading} type="submit" className="mt-6 w-full rounded-xl bg-[#1d5638] px-5 py-3.5 font-semibold text-white disabled:opacity-60">{loading ? "Submitting..." : isAdmin ? "Submit service without payment" : `Pay KSh ${postingFee} & submit service`}</button>
          </form>
        </div>
      )}
      <footer className="border-t border-[#dde4dc] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-center px-6 py-6 text-sm font-medium text-[#718078]">
          Copyright © 2027 Stephen Kiambuthi Chege. All rights reserved.
        </div>
      </footer>
    </main>
  );
}
