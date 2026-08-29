export const metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  // Deliberately minimal — the auth guard and chrome live in
  // (dashboard)/layout.tsx so /admin/login can render standalone.
  // The real authorization boundary is the backend (see docs/SECURITY.md);
  // this guard is UX only.
  return <div className="min-h-screen bg-bg text-text-primary">{children}</div>;
}
