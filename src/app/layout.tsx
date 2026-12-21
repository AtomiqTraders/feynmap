import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { BackgroundJobBanner } from "@/components/BackgroundJobBanner";
import { RouteOpeningIndicator } from "@/components/RouteOpeningIndicator";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-jakarta",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAF6F0" },
    { media: "(prefers-color-scheme: dark)", color: "#191D2E" },
  ],
};

export const metadata: Metadata = {
  title: "FeynMap — Debug the Mental Model",
  description:
    "Concepts, math, science, and code made to click. Trace root misconceptions, play with interactive labs, and teach Milo.",
  applicationName: "FeynMap",
  appleWebApp: {
    capable: true,
    title: "FeynMap",
    statusBarStyle: "default",
  },
  icons: {
    apple: "/apple-touch-icon.png",
  },
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('feynmap-theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (saved === 'dark' || (!saved && prefersDark)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${jakarta.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen antialiased selection:bg-[#FF7A1A] selection:text-white">
        {children}
        <BackgroundJobBanner />
        <RouteOpeningIndicator />
      </body>
    </html>
  );
}
