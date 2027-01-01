import PropertyClient from "./PropertyClient";
import { Suspense } from "react";

export function generateStaticParams() {
  return [{ id: "1" }, { id: "2" }, { id: "3" }, { id: "4" }];
}

export default async function PropertyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<PropertyLoading />}>
      <PropertyPageContent params={params} />
    </Suspense>
  );
}

async function PropertyPageContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PropertyClient id={id} />;
}

function PropertyLoading() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f7f8f5] px-6 text-[#17231d]">
      <div className="text-sm font-semibold text-[#718078]">Loading property...</div>
    </main>
  );
}
