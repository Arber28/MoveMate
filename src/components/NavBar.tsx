import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * iOS Navigationsleiste mit großem Titel: Der große Titel scrollt weg,
 * dann erscheint der kleine Titel in der durchscheinenden Leiste.
 */
export function NavBar({
  title,
  trailing,
  largeTrailing,
}: {
  title: string;
  trailing?: ReactNode;
  largeTrailing?: ReactNode;
}) {
  const sentinel = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setCompact(!entry.isIntersecting), {
      rootMargin: "-52px 0px 0px 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 pt-safe transition-[background-color,box-shadow,backdrop-filter] duration-200 ${
          compact ? "glass hairline-b" : "bg-bg"
        }`}
      >
        <div className="mx-auto grid h-11 max-w-xl grid-cols-[1fr_auto_1fr] items-center px-4">
          <span />
          <span
            className={`text-[17px] font-semibold transition-opacity duration-200 ${
              compact ? "opacity-100" : "opacity-0"
            }`}
          >
            {title}
          </span>
          <div className="flex justify-end">{trailing}</div>
        </div>
      </header>

      <div style={{ height: "calc(env(safe-area-inset-top) + 44px)" }} />
      <div className="mx-auto flex max-w-xl items-end justify-between px-4 pb-2 pt-0.5">
        <h1 className="font-display text-[34px] font-bold leading-[41px] tracking-[0.37px]">
          {title}
        </h1>
        {largeTrailing}
      </div>
      <div ref={sentinel} aria-hidden className="h-0" />
    </>
  );
}

export function NavIconButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full text-accent-text transition-opacity active:opacity-40"
    >
      {children}
    </button>
  );
}
