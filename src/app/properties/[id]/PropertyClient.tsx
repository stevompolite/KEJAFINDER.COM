"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bath, BedDouble, BookmarkCheck, Eye, MapPin, MessageCircle, ShieldCheck, Star } from "lucide-react";
import { createClient } from "@/lib/supabase/browser";

export default function PropertyClient({ id }: { id: string }) {
  const [message, setMessage] = useState("");
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState(5);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [viewCount, setViewCount] = useState(0);
  const [comments, setComments] = useState<Array<{
    id: string;
    rating: number;
    comment: string;
    created_at: string;
  }>>([]);
  const [property, setProperty] = useState({
    title: "The Grove Apartments",
    area: "Westlands, Nairobi",
    rent: 65000,
    beds: 2,
    baths: 2,
    image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1600&q=85",
    images: [] as string[],
    description: "",
    status: "published",
    videos: [] as string[],
  });
  const [selectedImage, setSelectedImage] = useState("");

  useEffect(() => {
    async function loadProperty() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("properties")
          .select("title,address,county,monthly_rent,beds,baths,images,videos,description,status")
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
            images: data.images ?? [],
            description: data.description ?? "",
            status: data.status ?? "published",
            videos: data.videos ?? [],
          });
          setSelectedImage(data.images?.[0] ?? "");
        }

        await supabase.from("property_views").insert({ property_id: id });
        const [{ count: views }, { data: propertyComments }] = await Promise.all([
          supabase
            .from("property_views")
            .select("*", { count: "exact", head: true })
            .eq("property_id", id),
          supabase
            .from("property_comments")
            .select("id,rating,comment,created_at")
            .eq("property_id", id)
            .order("created_at", { ascending: false })
            .limit(30),
        ]);
        setViewCount(views ?? 0);
        setComments(propertyComments ?? []);
      } catch {
        // Demo property fallback remains visible when Supabase is unavailable.
      }
    }
    loadProperty();
  }, [id]);

  async function submitComment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmittingComment(true);
    setMessage("");
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Sign in to leave a client comment.");
      const cleanComment = comment.trim();
      if (cleanComment.length < 2) throw new Error("Write a comment before submitting.");

      const { data, error } = await supabase
        .from("property_comments")
        .insert({
          property_id: id,
          user_id: user.id,
          rating,
          comment: cleanComment,
        })
        .select("id,rating,comment,created_at")
        .single();
      if (error) throw error;
      setComments((current) => [data, ...current]);
      setComment("");
      setRating(5);
      setMessage("Your comment was published.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Comment could not be published.");
    } finally {
      setSubmittingComment(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f8f5] text-[#17231d]">
      <header className="border-b border-[#dde4dc] bg-white"><div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4"><Link href="/" className="flex items-center gap-2 text-xl font-bold"><span className="grid size-9 place-items-center rounded-full bg-[#1d5638] text-white">S</span>Smart Rent</Link><Link href="/login" className="rounded-full border px-5 py-2.5 text-sm font-semibold">Sign in</Link></div></header>
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:grid-cols-[1fr_380px]">
        <div>
          <div className="relative overflow-hidden rounded-3xl">
            <img className="h-[520px] w-full object-cover" src={selectedImage || property.image} alt={property.title} />
            {property.status !== "published" && (
              <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full bg-[#17231d] px-4 py-2 text-sm font-bold text-white shadow-lg">
                <BookmarkCheck size={16} />
                {property.status === "reserved" ? "Reserved" : property.status === "picked" ? "Picked" : property.status === "unavailable" ? "Unavailable" : "Pending"}
              </div>
            )}
          </div>
          {(property.images.length > 1 || property.videos.length > 0) && (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {property.images.map((image, index) => (
                <button
                  key={image}
                  type="button"
                  onClick={() => setSelectedImage(image)}
                  className={`overflow-hidden rounded-2xl border-2 ${selectedImage === image ? "border-[#1d5638]" : "border-transparent"}`}
                  aria-label={`View photo ${index + 1} of ${property.title}`}
                >
                  <img src={image} alt={`${property.title} photo ${index + 1}`} className="h-28 w-full object-cover" />
                </button>
              ))}
            </div>
          )}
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
            <div className="mt-5 flex flex-wrap gap-6 text-sm text-[#66756d]"><span className="flex items-center gap-2"><BedDouble size={18} /> {property.beds} bedrooms</span><span className="flex items-center gap-2"><Bath size={18} /> {property.baths} bathrooms</span><span className="flex items-center gap-2"><ShieldCheck size={18} /> Verified</span><span className="flex items-center gap-2"><Eye size={18} /> {viewCount} views</span></div>
            <p className="mt-8 max-w-2xl leading-7 text-[#59685f]">{property.description || "A bright, modern rental with secure parking, reliable utilities and convenient access to shopping, schools and public transport."}</p>
          </div>
        </div>
        <aside className="h-fit rounded-3xl border border-[#dfe5de] bg-white p-6 shadow-[0_12px_35px_rgba(28,73,48,0.08)]">
          <p className="text-sm text-[#718078]">Monthly rent</p>
          <p className="mt-1 text-3xl font-bold">KSh {property.rent.toLocaleString()}</p>
          <div className="my-6 border-t border-[#edf0ec]" />
          <p className="text-sm text-[#718078]">Contact the property manager or sign in to send a booking request.</p>
          {property.status === "reserved" || property.status === "picked" || property.status === "unavailable" ? (
            <button type="button" disabled className="mt-4 w-full rounded-xl bg-[#9aa79e] px-5 py-3.5 text-center font-semibold text-white">
              {property.status === "reserved" ? "Reserved" : property.status === "picked" ? "Picked" : "Unavailable"}
            </button>
          ) : (
            <button type="button" onClick={() => setMessage("Sign in to send a booking request. No payment is required from clients.")} className="mt-4 w-full rounded-xl bg-[#1d5638] px-5 py-3.5 text-center font-semibold text-white">Request to book</button>
          )}
          <div className="mt-3 grid grid-cols-2 gap-3">
            <a href="tel:+254714051790" className="rounded-xl border border-[#1d5638] px-3 py-3 text-center text-sm font-semibold text-[#1d5638]">Call 0714 051 790</a>
            <a href="https://wa.me/254714051790" target="_blank" rel="noreferrer" className="rounded-xl border border-[#1d5638] px-3 py-3 text-center text-sm font-semibold text-[#1d5638]">WhatsApp</a>
          </div>
          {message && <p className="mt-3 rounded-xl bg-[#eef4ef] p-3 text-sm text-[#31533e]" role="status">{message}</p>}
        </aside>
      </div>
      <section className="mx-auto max-w-7xl px-6 pb-12">
        <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
          <form onSubmit={submitComment} className="h-fit rounded-3xl border border-[#dfe5de] bg-white p-6">
            <div className="flex items-center gap-2"><MessageCircle size={20} className="text-[#1d5638]" /><h2 className="text-xl font-semibold">Leave a client comment</h2></div>
            <fieldset className="mt-5">
              <legend className="text-sm font-semibold">Rating</legend>
              <div className="mt-2 flex gap-1">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-label={`${value} star${value === 1 ? "" : "s"}`}
                    onClick={() => setRating(value)}
                    className="rounded-lg p-1"
                  >
                    <Star size={24} fill={value <= rating ? "#d5a83a" : "none"} className="text-[#d5a83a]" />
                  </button>
                ))}
              </div>
            </fieldset>
            <label className="mt-4 block text-sm font-semibold">
              Comment
              <textarea
                required
                minLength={2}
                maxLength={1000}
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                rows={5}
                placeholder="Share your experience with this property..."
                className="mt-2 w-full resize-y rounded-xl border border-[#ccd6cf] px-4 py-3 font-normal outline-none"
              />
            </label>
            <button disabled={submittingComment} type="submit" className="mt-4 w-full rounded-xl bg-[#1d5638] px-5 py-3 font-semibold text-white disabled:opacity-60">
              {submittingComment ? "Publishing..." : "Publish comment"}
            </button>
          </form>
          <div className="rounded-3xl border border-[#dfe5de] bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Client comments</h2>
              <span className="rounded-full bg-[#edf4ed] px-3 py-1 text-sm font-bold text-[#1d5638]">{comments.length}</span>
            </div>
            {comments.length === 0 ? (
              <p className="mt-5 rounded-2xl bg-[#f7f8f5] p-5 text-sm text-[#718078]">No comments yet. Be the first client to share an experience.</p>
            ) : (
              <div className="mt-5 divide-y divide-[#edf0ec]">
                {comments.map((item) => (
                  <article key={item.id} className="py-5 first:pt-0">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((value) => (
                        <Star key={value} size={16} fill={value <= item.rating ? "#d5a83a" : "none"} className="text-[#d5a83a]" />
                      ))}
                    </div>
                    <p className="mt-3 leading-7 text-[#59685f]">{item.comment}</p>
                    <p className="mt-2 text-xs text-[#718078]">{new Date(item.created_at).toLocaleDateString()}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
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
