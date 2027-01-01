import Link from "next/link";

export function generateStaticParams() {
  return [{ id: "1" }, { id: "2" }];
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await params;
  return (
    <main className="min-h-screen bg-[#f7f8f5] px-6 py-12">
      <div className="mx-auto max-w-3xl rounded-3xl border border-[#dde4dc] bg-white p-8">
        <Link href="/services" className="text-sm font-semibold text-[#1d5638]">← All services</Link>
        <h1 className="mt-6 text-4xl font-semibold">Service company</h1>
        <p className="mt-4 text-[#718078]">Company details, coverage area, pricing, contact and customer reviews.</p>
      </div>
    </main>
  );
}
