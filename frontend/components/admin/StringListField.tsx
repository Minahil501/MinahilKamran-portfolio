"use client";

interface Props {
  value: string[];
  onChange: (items: string[]) => void;
  placeholder?: string;
}

// Comma-separated input for simple list[str] fields (keywords, coursework) —
// intentionally lighter-weight than ObjectListField since there's no
// sub-structure to edit.
export function StringListField({ value, onChange, placeholder }: Props) {
  return (
    <input
      type="text"
      value={value.join(", ")}
      onChange={(e) =>
        onChange(
          e.target.value
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean)
        )
      }
      placeholder={placeholder || "Comma-separated values"}
      className="w-full rounded-lg border border-border bg-bg-elevated px-4 py-2.5 text-sm focus-ring"
    />
  );
}
