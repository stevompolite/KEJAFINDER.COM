import Link from "next/link";
import { CalendarDays, CheckCircle2, Home, Wallet } from "lucide-react";

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-[#f7f8f5] text-[#17231d]">
      <header className="border-b border-[#dde4dc] bg-white"><div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4"><Link href="/" className="flex items-center gap-2 text-xl font-bold"><span className="grid size-9 place-items-center rounded-full bg-[#1d5638] text-white">K</span>Keja Finder</Link><div className="size-9 rounded-full bg-[#dfe9df]" /></div></header>
      <div className="mx-auto max-w-7xl px-6 py-10">
        <p className="text-sm text-[#718078]">Client dashboard</p><h1 className="mt-1 text-4xl font-semibold">Welcome back</h1>
        <div className="mt-8 grid gap-4 sm:grid-cols-3"><div className="rounded-2xl border border-[#dde4dc] bg-white p-5"><Home className="text-[#1d5638]" /><p className="mt-8 text-sm text-[#718078]">Active bookings</p><p className="mt-1 text-3xl font-bold">1</p></div><div className="rounded-2xl border border-[#dde4dc] bg-white p-5"><Wallet className="text-[#1d5638]" /><p className="mt-8 text-sm text-[#718078]">Total paid</p><p className="mt-1 text-3xl font-bold">KSh 6,500</p></div><div className="rounded-2xl border border-[#dde4dc] bg-white p-5"><CalendarDays className="text-[#1d5638]" /><p className="mt-8 text-sm text-[#718078]">Move-in date</p><p className="mt-1 text-2xl font-bold">Feb 1, 2027</p></div></div>
        <section className="mt-8 overflow-hidden rounded-2xl border border-[#dde4dc] bg-white"><div className="border-b px-5 py-4 font-semibold">My booking</div><div className="flex flex-col gap-5 p-5 md:flex-row md:items-center"><img className="h-32 w-full rounded-xl object-cover md:w-48" src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80" alt="The Grove" /><div className="flex-1"><h2 className="font-semibold">The Grove Apartments</h2><p className="mt-1 text-sm text-[#718078]">Westlands, Nairobi</p><p className="mt-4 flex items-center gap-2 text-sm font-semibold text-[#1d5638]"><CheckCircle2 size={17} /> Deposit received</p></div><Link href="/properties/1" className="rounded-xl border px-4 py-2.5 text-center text-sm font-semibold">View property</Link></div></section>
      </div>
    </main>
  );
}
