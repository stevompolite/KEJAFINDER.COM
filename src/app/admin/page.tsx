import Link from "next/link";
import { requireRole } from "@/lib/auth";
import {
  Activity,
  Building2,
  Camera,
  ClipboardCheck,
  CreditCard,
  Eye,
  Plus,
  ShieldCheck,
  Users,
  Wrench,
  Wallet,
} from "lucide-react";
import { connection } from "next/server";
import { headers } from "next/headers";
import PropertyStatusControl from "./PropertyStatusControl";

export const instant = false;

export default async function AdminPage() {
  await connection();
  const { supabase, user } = await requireRole(["admin"]);
  const headersList = await headers();
  const hostname = headersList.get("host")?.split(":")[0].toLowerCase() ?? "";
  const isOwnerSubdomain = hostname.startsWith("owner.") || hostname === "owner.localhost";

  const [
    { count: properties },
    { count: bookings },
    { count: users },
    { count: pendingProperties },
    { count: services },
    { count: payments },
    { data: propertyList },
    { data: serviceList },
    { data: userList },
    { data: profile },
    { count: comments },
    { count: propertyViews },
    { data: audit },
  ] =
    await Promise.all([
      supabase.from("properties").select("*", { count: "exact", head: true }),
      supabase.from("bookings").select("*", { count: "exact", head: true }),
      supabase.from("profiles").select("*", { count: "exact", head: true }),
      supabase.from("properties").select("*", { count: "exact", head: true }).eq("status", "pending"),
      supabase.from("service_companies").select("*", { count: "exact", head: true }),
      supabase.from("mpesa_requests").select("*", { count: "exact", head: true }),
      supabase.from("properties").select("id,title,county,address,status,created_at,images").order("created_at", { ascending: false }),
      supabase.from("service_companies").select("id,name,category,area,status,phone,created_at").order("created_at", { ascending: false }),
      supabase.from("profiles").select("id,full_name,phone,avatar_url,role").order("created_at", { ascending: false }),
      supabase.from("profiles").select("full_name,phone,avatar_url,role").eq("id", user.id).maybeSingle(),
      supabase.from("property_comments").select("*", { count: "exact", head: true }),
      supabase.from("property_views").select("*", { count: "exact", head: true }),
      supabase.from("admin_audit").select("*").order("created_at", { ascending: false }).limit(8),
    ]);

  return (
    <main className="min-h-screen bg-[#f4f6f3] text-[#17231d]">
      <header className="border-b border-[#dde4dc] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold"><span className="grid size-9 place-items-center rounded-full bg-[#17231d] text-white">S</span>{isOwnerSubdomain ? "Smart Rent Owner" : "Smart Rent Admin"}</Link>
          <div className="flex items-center gap-2">
            <Link href="/owner" className="flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold"><Building2 size={14} /> Post without payment</Link>
            <Link href="/dashboard" className="flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold"><Users size={14} /> Client view</Link>
            <Link href="/admin/profile" className="flex items-center gap-2 rounded-full border px-2 py-1.5 pr-3 text-xs font-bold">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="Admin profile" className="size-8 rounded-full object-cover" />
              ) : (
                <span className="grid size-8 place-items-center rounded-full bg-[#edf4ed] text-[#1d5638]"><Camera size={15} /></span>
              )}
              Profile
            </Link>
            <span className="flex items-center gap-2 rounded-full bg-[#edf4ed] px-3 py-1.5 text-xs font-bold text-[#1d5638]"><ShieldCheck size={14} /> Protected session</span>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-10">
        <p className="text-sm text-[#718078]">Security console</p>
        <h1 className="mt-1 text-4xl font-semibold">System overview</h1>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Users", value: users ?? 0, icon: Users },
            { label: "Properties", value: properties ?? 0, icon: Building2 },
            { label: "Bookings", value: bookings ?? 0, icon: ShieldCheck },
            { label: "Risk alerts", value: 0, icon: Wallet },
            { label: "Pending properties", value: pendingProperties ?? 0, icon: ClipboardCheck },
            { label: "Services", value: services ?? 0, icon: Wrench },
            { label: "M-Pesa requests", value: payments ?? 0, icon: CreditCard },
            { label: "Property views", value: propertyViews ?? 0, icon: Eye },
            { label: "Client comments", value: comments ?? 0, icon: ClipboardCheck },
            { label: "System status", value: "Live", icon: Activity },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="rounded-2xl border border-[#dde4dc] bg-white p-5">
              <Icon className="text-[#1d5638]" />
              <p className="mt-8 text-sm text-[#718078]">{label}</p>
              <p className="mt-1 text-3xl font-bold">{value}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link href="/owner" className="flex items-center justify-between rounded-2xl border border-[#dfe5de] bg-white p-5 font-semibold transition hover:-translate-y-0.5 hover:shadow-md">
            <span className="flex items-center gap-3"><Plus size={19} className="text-[#1d5638]" /> Add project</span>
            <Building2 size={18} className="text-[#718078]" />
          </Link>
          <Link href="/services" className="flex items-center justify-between rounded-2xl border border-[#dfe5de] bg-white p-5 font-semibold transition hover:-translate-y-0.5 hover:shadow-md">
            <span className="flex items-center gap-3"><Wrench size={19} className="text-[#1d5638]" /> View all services</span>
            <Eye size={18} className="text-[#718078]" />
          </Link>
          <Link href="/admin/profile" className="flex items-center justify-between rounded-2xl border border-[#dfe5de] bg-white p-5 font-semibold transition hover:-translate-y-0.5 hover:shadow-md">
            <span className="flex items-center gap-3"><Camera size={19} className="text-[#1d5638]" /> Admin photo</span>
            <Users size={18} className="text-[#718078]" />
          </Link>
          <Link href="/dashboard" className="flex items-center justify-between rounded-2xl border border-[#dfe5de] bg-white p-5 font-semibold transition hover:-translate-y-0.5 hover:shadow-md">
            <span className="flex items-center gap-3"><Users size={19} className="text-[#1d5638]" /> Client dashboard</span>
            <Eye size={18} className="text-[#718078]" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-[#dde4dc] bg-white">
            <div className="flex items-center justify-between border-b px-5 py-4">
              <h2 className="font-semibold">Recent projects</h2>
              <Link href="/owner" className="text-sm font-semibold text-[#1d5638]">Add project</Link>
            </div>
            <PropertyStatusControl properties={(propertyList ?? []).map((item) => ({
              id: item.id,
              title: item.title,
              address: item.address,
              county: item.county,
              status: item.status,
            }))} />
          </section>

          <section className="rounded-2xl border border-[#dde4dc] bg-white">
            <div className="flex items-center justify-between border-b px-5 py-4">
              <h2 className="font-semibold">All services</h2>
              <Link href="/services" className="text-sm font-semibold text-[#1d5638]">View all</Link>
            </div>
            <div className="divide-y divide-[#edf0ec] p-5">
              {serviceList?.length ? serviceList.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{item.name}</p>
                    <p className="mt-1 text-sm text-[#718078]">{item.category} · {item.area}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#edf4ed] px-3 py-1 text-xs font-bold capitalize text-[#1d5638]">{item.status}</span>
                </div>
              )) : <p className="text-sm text-[#718078]">No services have been posted yet.</p>}
            </div>
          </section>
        </div>

        <section className="mt-8 rounded-2xl border border-[#dde4dc] bg-white">
          <div className="flex items-center justify-between border-b px-5 py-4">
            <h2 className="font-semibold">Registered users</h2>
            <span className="text-sm text-[#718078]">{users ?? 0} total</span>
          </div>
          <div className="divide-y divide-[#edf0ec] p-5">
            {userList?.length ? userList.map((item) => (
              <div key={item.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                {item.avatar_url ? (
                  <img src={item.avatar_url} alt="" className="size-10 rounded-full object-cover" />
                ) : (
                  <span className="grid size-10 place-items-center rounded-full bg-[#edf4ed] font-bold text-[#1d5638]">{item.full_name?.[0]?.toUpperCase() || "U"}</span>
                )}
                <div className="min-w-0">
                  <p className="truncate font-semibold">{item.full_name || "Unnamed user"}</p>
                  <p className="text-xs text-[#718078]">{item.phone || "No phone"} · {item.role}</p>
                </div>
              </div>
            )) : <p className="text-sm text-[#718078]">No registered users found.</p>}
          </div>
        </section>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-[#dde4dc] bg-white">
            <div className="border-b px-5 py-4 font-semibold">Security controls</div>
            <div className="space-y-3 p-5 text-sm">
              <div className="flex justify-between"><span>Role escalation protection</span><strong className="text-[#1d5638]">Enabled</strong></div>
              <div className="flex justify-between"><span>Row-level security</span><strong className="text-[#1d5638]">Enabled</strong></div>
              <div className="flex justify-between"><span>Admin actions audited</span><strong className="text-[#1d5638]">Enabled</strong></div>
              <div className="flex justify-between"><span>Payment writes</span><strong className="text-[#1d5638]">Server-only</strong></div>
              <div className="flex justify-between"><span>Admin zero-fee posting</span><strong className="text-[#1d5638]">Enabled</strong></div>
            </div>
          </section>

          <section className="rounded-2xl border border-[#dde4dc] bg-white">
            <div className="border-b px-5 py-4 font-semibold">Recent admin audit</div>
            <div className="p-5">
              {audit?.length ? audit.map((item) => (
                <div key={item.id} className="border-b py-3 text-sm last:border-0">
                  <p className="font-semibold">{item.action}</p>
                  <p className="mt-1 text-[#718078]">{item.entity} {item.entity_id}</p>
                </div>
              )) : <p className="text-sm text-[#718078]">No administrative actions recorded.</p>}
            </div>
          </section>
        </div>
      </div>
      <footer className="border-t border-[#dde4dc] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-center px-6 py-6 text-sm font-medium text-[#718078]">
          Copyright © 2027 Stephen Kiambuthi Chege. All rights reserved.
        </div>
      </footer>
    </main>
  );
}
