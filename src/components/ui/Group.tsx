import type { ReactNode } from "react";

/** Abschnitt im Stil der iOS "Inset Grouped" Listen. */
export function Group({
  header,
  footer,
  children,
  className = "",
}: {
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={className}>
      {header && (
        <h3 className="mb-1.5 px-4 text-[13px] uppercase tracking-[-0.08px] text-label-2">
          {header}
        </h3>
      )}
      {children}
      {footer && <p className="mt-1.5 px-4 text-[13px] text-label-2">{footer}</p>}
    </section>
  );
}
