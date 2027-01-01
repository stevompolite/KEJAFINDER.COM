import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Moving & Cleaning Services Across Kenya",
  description:
    "Discover trusted moving and cleaning service providers across Kenya. Compare coverage areas, services and contact details to get reliable support for your home or rental.",
  alternates: {
    canonical: "/services",
  },
};

export default function ServicesLayout({ children }: LayoutProps<"/services">) {
  return children;
}
