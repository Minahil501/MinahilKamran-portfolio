import { TopLinkBar } from "@/components/public/TopLinkBar";
import { Footer } from "@/components/public/Footer";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <TopLinkBar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
