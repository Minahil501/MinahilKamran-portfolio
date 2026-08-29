import { Card } from "@/components/ui/Card";

export function StatCard({ label, value, sublabel }: { label: string; value: number | string; sublabel?: string }) {
  return (
    <Card>
      <p className="font-display text-3xl font-semibold text-accent">{value}</p>
      <p className="mt-1 text-sm text-text-secondary">{label}</p>
      {sublabel && <p className="mt-0.5 text-xs text-text-secondary/70">{sublabel}</p>}
    </Card>
  );
}
