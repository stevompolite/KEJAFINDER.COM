import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Rental property",
  description: "View rental property details, location, rent and amenities on Smart Rent.",
};

export default function PropertyLayout({ children }: LayoutProps<"/properties/[id]">) {
  return children;
}
