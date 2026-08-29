import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono, Playfair_Display, Archivo } from "next/font/google";
import { Providers } from "@/app/providers";
import { SmoothScroll } from "@/components/public/SmoothScroll";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });
// Hero name treatment only — not the sitewide display font.
const playfairDisplay = Playfair_Display({ subsets: ["latin"], variable: "--font-serif", display: "swap" });
// Featured Work deck only — not the sitewide display/body font.
const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo", display: "swap" });

export const metadata: Metadata = {
  title: {
    default: "Minahil Kamran",
    template: "%s | Portfolio",
  },
  description:
    "Personal portfolio showcasing AI/ML engineering, generative AI, full-stack development, research, and technical leadership.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  openGraph: {
    type: "website",
    title: "Minahil Kamran",
    description: "Projects, research, and experience in AI/ML, GenAI, and software engineering.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} ${playfairDisplay.variable} ${archivo.variable}`}
    >
      <body className="font-body antialiased">
        <SmoothScroll />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
