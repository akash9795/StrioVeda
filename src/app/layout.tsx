import type { Metadata } from "next";
import "./globals.css";
import { getCurrentUser } from "@/lib/auth";
import { getAnnouncementBanner } from "@/services/catalog.service";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppSupportFab } from "@/components/layout/WhatsAppSupportFab";

export const metadata: Metadata = {
  title: "STRIOVEDA — Holistic Women's Health, Fitness, Nutrition & Wellness",
  description:
    "Expert-guided women's wellness programs for PCOS/PCOD, thyroid care, weight management, postpartum fitness, live yoga & strength classes, and personalized diet plans.",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let user = null;
  let announcement = null;
  try {
    [user, announcement] = await Promise.all([
      getCurrentUser(),
      getAnnouncementBanner(),
    ]);
  } catch {
    // Allows initial shell render even before DB is initialized
  }

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,600;0,9..144,700;1,9..144,600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body className="min-h-screen font-sans antialiased">
        <AnnouncementBar
          title={announcement?.title}
          ctaText={announcement?.ctaText}
          ctaLink={announcement?.ctaLink}
        />
        <Navbar
          user={
            user
              ? {
                  id: user.id,
                  fullName: user.fullName,
                  phone: user.phone,
                  role: user.role,
                  heightCm: user.heightCm,
                  weightKg: user.weightKg,
                }
              : null
          }
        />
        <main>{children}</main>
        <Footer />
        <WhatsAppSupportFab />
      </body>
    </html>
  );
}
