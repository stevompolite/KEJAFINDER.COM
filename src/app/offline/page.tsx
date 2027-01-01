import Link from "next/link";

export default function OfflinePage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f7f8f5] px-6 text-center text-[#17231d]">
      <div className="max-w-md">
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-[#1d5638] text-2xl font-bold text-white">S</div>
        <h1 className="mt-6 text-3xl font-semibold">You are offline</h1>
        <p className="mt-3 text-[#718078]">Reconnect to the internet to search rentals and services on Smart Rent.</p>
        <Link href="/" className="mt-6 inline-block rounded-xl bg-[#1d5638] px-5 py-3 font-semibold text-white">Try again</Link>
      </div>
    </main>
  );
}
