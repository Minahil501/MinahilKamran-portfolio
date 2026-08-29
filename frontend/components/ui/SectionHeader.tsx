interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  /** Smaller bottom margin, for a header sitting directly above body text
   * rather than a grid/list of cards. */
  tight?: boolean;
}

export function SectionHeader({ eyebrow, title, description, align = "left", tight = false }: SectionHeaderProps) {
  return (
    <div className={`${tight ? "mb-4" : "mb-10"} max-w-2xl ${align === "center" ? "mx-auto text-center" : ""}`}>
      {eyebrow && (
        <p className="mb-4 mt-10 font-mono text-sm font-medium uppercase tracking-[0.15em] text-accent">{eyebrow}</p>
      )}
      <h2 className="text-3xl font-semibold sm:text-4xl">{title}</h2>
      {description && <p className="mt-4 text-base text-text-secondary">{description}</p>}
    </div>
  );
}
