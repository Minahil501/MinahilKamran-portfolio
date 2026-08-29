import Link from "next/link";
import { Award, Github, Linkedin, Mail } from "lucide-react";
import { api } from "@/lib/api-client";
import { getAbout } from "@/lib/content-api";
import type { SocialLink } from "@/types/content";

const ICONS: Record<string, typeof Github> = {
  github: Github,
  linkedin: Linkedin,
  email: Mail,
  credly: Award,
};

async function getSocialLinks(): Promise<SocialLink[]> {
  try {
    return await api.get<SocialLink[]>("/social-links");
  } catch {
    return [];
  }
}

export async function Footer() {
  const [about, links] = await Promise.all([getAbout(), getSocialLinks()]);

  return (
    <footer className="border-t border-border" style={{ backgroundColor: "var(--color-bg-elevated)" }}>
      <div className="container-content grid w-full grid-cols-1 items-center gap-4 py-8 text-xs text-text-secondary sm:grid-cols-3">
        <p className="text-center sm:text-left" style={{ fontFamily: "var(--font-mono)" }}>
          &copy; {new Date().getFullYear()} {about.full_name || "Portfolio"}. All rights reserved.
        </p>

        {links.length > 0 && (
          <div className="flex items-center justify-center gap-4">
            {links.map((link) => {
              const Icon = ICONS[link.platform] ?? Github;
              return (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={link.label ?? link.platform}
                  className="text-text-secondary transition-colors hover:text-accent focus-ring"
                >
                  <Icon size={16} />
                </a>
              );
            })}
          </div>
        )}

        <div className="flex justify-center sm:justify-end">
          <Link href="/admin" className="transition-colors hover:text-text-primary">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
