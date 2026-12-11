import type { Metadata } from "next";
import { Cairo, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700", "800"],
});

const ibmPlexSansArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-ibm-plex-arabic",
  subsets: ["arabic"],
  weight: ["100", "200", "300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://tlemcencc.vercel.app"),
  title: "نادي صنّاع المحتوى - تلمسان | فضاء الإبداع الرقمي",
  description:
    "نبدع بمسؤولية، نؤثر بإيجابية، نصنع التغيير - المنصة الرسمية لنادي صناع المحتوى بتلمسان وشبكة المبدعين عبر الجزائر",
  icons: {
    icon: [{ url: "/images/club-logo.png", type: "image/png" }],
    shortcut: "/images/club-logo.png",
    apple: "/images/club-logo.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${cairo.variable} ${ibmPlexSansArabic.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
