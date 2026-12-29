import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import { StoreProvider } from "@/components/store";
import { AnnouncementBar, CartDrawer, Footer, Header, PromoPopup, QuickViewModal, RequestModal, WhatsAppButton } from "@/components/chrome";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", style: ["normal", "italic"] });

export const metadata: Metadata = {
  title: "Salma Signature — Genuine Leather, Crafted for a Timeless You",
  description: "Salma Signature — genuine leather shoes, bags, belts and wallets handmade in Hazaribagh, Zigatola, Dhaka. Cash on Delivery across Bangladesh.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  const body = (
    <StoreProvider>
      <AnnouncementBar />
      <Header />
      <main className="min-h-[70vh]">{children}</main>
      <Footer />
      <CartDrawer />
      <RequestModal />
      <WhatsAppButton />
      <QuickViewModal />
      <PromoPopup />
    </StoreProvider>
  );
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body>
        {clerkKey ? <ClerkProvider publishableKey={clerkKey}>{body}</ClerkProvider> : body}
      </body>
    </html>
  );
}
