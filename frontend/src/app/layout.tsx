import type { Metadata } from "next";
import "@/styles/globals.css";
import StoreProvider from "@/store/StoreProvider";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import AuthModal from "@/components/common/AuthModal";

export const metadata: Metadata = {
  title: "MakeMyTour — Flights, Hotels & Live Flight Status",
  description: "Professional travel booking platform with real-time flight status tracking.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <StoreProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <AuthModal />
        </StoreProvider>
      </body>
    </html>
  );
}
