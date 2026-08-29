import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Card({ children, className, hover = false }: { children: ReactNode; className?: string; hover?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-bg-elevated p-6",
        hover && "transition-all duration-200 ease-confident hover:-translate-y-1 hover:border-accent/40 hover:shadow-[0_12px_40px_-12px_rgba(99,102,241,0.25)]",
        className
      )}
    >
      {children}
    </div>
  );
}
