import type { ReactNode } from "react";

export function Chip({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`pressable flex h-11 items-center justify-center gap-1.5 truncate rounded-[10px] px-3 text-[15px] ring-inset transition-colors ${
        selected
          ? "bg-accent-soft font-semibold text-accent-text ring-[1.5px] ring-accent"
          : "bg-surface-2 text-label ring-0"
      }`}
    >
      {children}
    </button>
  );
}
