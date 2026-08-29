"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FolderKanban,
  Briefcase,
  FileText,
  Award,
  Trophy,
  Clock,
  Sparkles,
  GraduationCap,
  Users,
  Quote,
  Image as ImageIcon,
  User,
  Link2,
  Settings,
  FileDown,
  LogOut,
} from "lucide-react";
import { useAuth } from "@/components/admin/AuthProvider";

const CONTENT_NAV = [
  { href: "/admin/projects", label: "Projects", icon: FolderKanban },
  { href: "/admin/experiences", label: "Experience", icon: Briefcase },
  { href: "/admin/publications", label: "Research", icon: FileText },
  { href: "/admin/certifications", label: "Certifications", icon: Award },
  { href: "/admin/achievements", label: "Achievements", icon: Trophy },
  { href: "/admin/timeline", label: "Timeline", icon: Clock },
  { href: "/admin/skills", label: "Skills", icon: Sparkles },
  { href: "/admin/education", label: "Education", icon: GraduationCap },
  { href: "/admin/leadership", label: "Leadership & Community", icon: Users },
  { href: "/admin/recommendations", label: "Recommendations", icon: Quote },
];

const SITE_NAV = [
  { href: "/admin/about", label: "About & Hero", icon: User },
  { href: "/admin/social-links", label: "Social Links", icon: Link2 },
  { href: "/admin/resume", label: "Resume", icon: FileDown },
  { href: "/admin/taxonomy", label: "Technologies & Tags", icon: Sparkles },
  { href: "/admin/settings", label: "Site Settings", icon: Settings },
  { href: "/admin/media", label: "Media Library", icon: ImageIcon },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { user, isLoading, logout } = useAuth();
  // usePathname()'s type is nullable pre-render/on some transitions; every
  // consumer below needs a plain string, so coalesce once here.
  const pathname = usePathname() ?? "";
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace(`/admin/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [isLoading, user, pathname, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg text-text-secondary">
        Loading admin panel...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg text-text-secondary">
        Redirecting to login...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-bg">
      <aside className="hidden w-64 shrink-0 border-r border-border bg-bg-elevated md:block">
        <div className="flex h-16 items-center border-b border-border px-6">
          <Link href="/admin" className="font-display text-base font-semibold">
            Admin
          </Link>
        </div>

        <nav className="space-y-6 p-4">
          <div>
            <Link
              href="/admin"
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                pathname === "/admin" ? "bg-accent/15 text-accent" : "text-text-secondary hover:bg-white/5 hover:text-text-primary"
              }`}
            >
              <LayoutDashboard size={16} /> Dashboard
            </Link>
          </div>

          <div>
            <p className="mb-2 px-3 font-mono text-xs uppercase tracking-wider text-text-secondary/60">Content</p>
            {CONTENT_NAV.map((item) => (
              <NavLink key={item.href} item={item} pathname={pathname} />
            ))}
          </div>

          <div>
            <p className="mb-2 px-3 font-mono text-xs uppercase tracking-wider text-text-secondary/60">Site</p>
            {SITE_NAV.map((item) => (
              <NavLink key={item.href} item={item} pathname={pathname} />
            ))}
          </div>
        </nav>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-border px-6">
          <p className="text-sm text-text-secondary">Signed in as {user.email}</p>
          <button
            onClick={() => logout().then(() => router.push("/admin/login"))}
            className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-sm text-text-secondary transition-colors hover:bg-white/5 hover:text-text-primary focus-ring"
          >
            <LogOut size={14} /> Log out
          </button>
        </header>
        <main className="flex-1 p-6 lg:p-10">{children}</main>
      </div>
    </div>
  );
}

function NavLink({ item, pathname }: { item: { href: string; label: string; icon: typeof LayoutDashboard }; pathname: string }) {
  const isActive = pathname.startsWith(item.href);
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
        isActive ? "bg-accent/15 text-accent" : "text-text-secondary hover:bg-white/5 hover:text-text-primary"
      }`}
    >
      <Icon size={16} /> {item.label}
    </Link>
  );
}
