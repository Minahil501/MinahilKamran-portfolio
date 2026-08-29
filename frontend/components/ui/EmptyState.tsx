export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="rounded-xl border border-dashed border-border py-16 text-center">
      <p className="font-display text-lg font-medium text-text-primary">{title}</p>
      {description && <p className="mx-auto mt-2 max-w-sm text-sm text-text-secondary">{description}</p>}
    </div>
  );
}
