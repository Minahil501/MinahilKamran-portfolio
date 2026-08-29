import { cn } from "@/lib/utils";

const categoryColorVar: Record<string, string> = {
  education: "var(--cat-education)",
  experience: "var(--cat-experience)",
  research: "var(--cat-research)",
  project: "var(--cat-project)",
  leadership: "var(--cat-leadership)",
  achievement: "var(--cat-achievement)",
  certification: "var(--cat-certification)",
  volunteering: "var(--cat-volunteering)",
};

interface BadgeProps {
  children: React.ReactNode;
  category?: string;
  variant?: "default" | "featured" | "outline";
  className?: string;
}

export function Badge({ children, category, variant = "default", className }: BadgeProps) {
  const color = category ? categoryColorVar[category] : undefined;

  const base = "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium font-mono tracking-tight";

  if (color) {
    return (
      <span
        className={cn(base, className)}
        style={{ backgroundColor: `color-mix(in srgb, ${color} 16%, transparent)`, color }}
      >
        {children}
      </span>
    );
  }

  const variantClasses = {
    default: "bg-white/8 text-text-secondary",
    featured: "bg-featured/15 text-featured",
    outline: "border border-border text-text-secondary",
  }[variant];

  return <span className={cn(base, variantClasses, className)}>{children}</span>;
}
