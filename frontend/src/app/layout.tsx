import type { Metadata } from "next";
import "./globals.css";
import { AppLayout } from "@/components/layout/AppLayout";

export const metadata: Metadata = {
  title: "CM Watchtower | Bihar Governance Command Platform",
  description:
    "Executive governance and decision-support command platform for Bihar State development monitoring.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased selection:bg-navy-900 selection:text-white">
        <AppLayout>{children}</AppLayout>
      </body>
    </html>
  );
}
