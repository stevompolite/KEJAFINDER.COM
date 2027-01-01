import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Rental Properties Across Kenya",
  description: "Explore verified houses and apartments for rent across Kenya. View property locations, monthly rent, bedrooms, bathrooms and amenities on Smart Rent.",
};

export default function PropertyLayout({ children }: LayoutProps<"/properties/[id]">) {
  return children;
}
