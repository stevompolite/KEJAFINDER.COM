import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { Building2, ShieldCheck, Users, Wallet } from "lucide-react";
import { connection } from "next/server";

export const instant = false;

export default async function AdminPage() {
  await connection();
  const { supabase } = await requireRole(["admin"]);

  const [{ count: properties }, { count: bookings }, { count: users }, { data: audit }] =
    await Promise.all([
      supabase.from("properties").select("*", { count: "exact", head: true }),
      supabase.from("bookings").select("*", { count: "exact", head: true }),
      supabase.from("profiles").select("*", { count: "exact", head: true }),
      supabase.from("admin_audit").select("*").order("created_at", { ascending: false }).limit(8),
    ]);

  return (
    <main className="min-h-screen bg-[#f4f6f3] text-[#17231d]">
      <header className="border-b border-[#dde4dc] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold"><span className="grid size-9 place-items-center rounded-full bg-[#17231d] text-white">S</span>Smart Keja Admin</Link>
          <span className="flex items-center gap-2 rounded-full bg-[#edf4ed] px-3 py-1.5 text-xs font-bold text-[#1d5638]"><ShieldCheck size={14} /> Protected session</span>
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
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="rounded-2xl border border-[#dde4dc] bg-white p-5">
              <Icon className="text-[#1d5638]" />
              <p className="mt-8 text-sm text-[#718078]">{label}</p>
              <p className="mt-1 text-3xl font-bold">{value}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-[#dde4dc] bg-white">
            <div className="border-b px-5 py-4 font-semibold">Security controls</div>
            <div className="space-y-3 p-5 text-sm">
              <div className="flex justify-between"><span>Role escalation protection</span><strong className="text-[#1d5638]">Enabled</strong></div>
              <div className="flex justify-between"><span>Row-level security</span><strong className="text-[#1d5638]">Enabled</strong></div>
              <div className="flex justify-between"><span>Admin actions audited</span><strong className="text-[#1d5638]">Enabled</strong></div>
              <div className="flex justify-between"><span>Payment writes</span><strong className="text-[#1d5638]">Server-only</strong></div>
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
    </main>
  );
}
