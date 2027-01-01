"use client";

import { useState } from "react";
import Link from "next/link";

type PropertyRow = {
  id: string;
  title: string;
  address: string;
  county: string;
  status: string;
};

export default function PropertyStatusControl({
  properties,
}: {
  properties: PropertyRow[];
}) {
  const [rows, setRows] = useState(properties);
  const [savingId, setSavingId] = useState("");

  async function updateStatus(propertyId: string, status: string) {
    setSavingId(propertyId);
    try {
      const response = await fetch("/api/admin/property-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ propertyId, status }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Status could not be updated.");
      setRows((current) =>
        current.map((item) => item.id === propertyId ? { ...item, status } : item),
      );
    } finally {
      setSavingId("");
    }
  }

  return (
    <div className="divide-y divide-[#edf0ec] p-5">
      {rows.length ? rows.map((item) => (
        <div key={item.id} className="flex flex-col gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
          <Link href={`/properties/${item.id}`} className="min-w-0">
            <p className="truncate font-semibold hover:underline">{item.title}</p>
            <p className="mt-1 truncate text-sm text-[#718078]">{item.address}, {item.county}</p>
          </Link>
          <select
            value={item.status}
            disabled={savingId === item.id}
            onChange={(event) => updateStatus(item.id, event.target.value)}
            className="shrink-0 rounded-xl border border-[#ccd6cf] bg-white px-3 py-2 text-xs font-bold capitalize"
          >
            <option value="draft">Draft</option>
            <option value="pending">Pending</option>
            <option value="published">Available</option>
            <option value="reserved">Reserved</option>
            <option value="picked">Picked</option>
            <option value="unavailable">Unavailable</option>
          </select>
        </div>
      )) : <p className="text-sm text-[#718078]">No projects have been posted yet.</p>}
    </div>
  );
}
