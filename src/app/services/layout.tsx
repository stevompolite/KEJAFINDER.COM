import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Moving and cleaning services",
  description:
    "Find moving companies and cleaning services serving homes and apartments across Kenya.",
  alternates: {
    canonical: "/services",
  },
};

export default function ServicesLayout({ children }: LayoutProps<"/services">) {
  return children;
}
