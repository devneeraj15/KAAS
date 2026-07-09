import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/navbar";
import { getCurrentUser } from "@/lib/auth";
import { Plus_Jakarta_Sans } from "next/font/google";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta"
});

export const metadata: Metadata = {
  title: "Karma - Mentorship as a Service",
  description: "Mentorship sessions that fund NGO donations directly via Stripe Connect."
};

export default async function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();

  return (
    <html lang="en" className="dark">
      <body className={`${plusJakarta.variable} font-sans antialiased min-h-screen flex flex-col bg-zinc-950 text-zinc-100`}>
        <Navbar user={user} />
        <div className="flex-1">
          {children}
        </div>
        <footer className="border-t border-zinc-900 bg-zinc-950 py-8 text-center text-xs text-zinc-500">
          <div className="mx-auto max-w-6xl px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p>© {new Date().getFullYear()} Karma. All rights reserved.</p>
            <div className="flex gap-4">
              <span className="hover:text-zinc-300 transition-colors">Privacy Policy</span>
              <span className="hover:text-zinc-300 transition-colors">Terms of Service</span>
              <span className="hover:text-zinc-300 transition-colors">Contact Support</span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
