import { NavLink, useLocation } from "react-router-dom";
import { ListChecks, Plus, Table2 } from "lucide-react";
import { preloadPivot, preloadHome } from "../routes";

function Tab({
  to,
  label,
  icon: Icon,
  preload,
}: {
  to: string;
  label: string;
  icon: typeof ListChecks;
  preload: () => void;
}) {
  return (
    <NavLink
      to={to}
      replace
      onPointerDown={preload}
      className={({ isActive }) =>
        `flex flex-1 flex-col items-center justify-center gap-[3px] pt-1 text-[10px] font-medium tracking-[0.1px] transition-colors ${
          isActive ? "text-accent-text" : "text-[#8e8e93]"
        }`
      }
    >
      <Icon size={24} strokeWidth={1.9} />
      {label}
    </NavLink>
  );
}

/** Tab-Leiste mit dem großen Plus-Knopf in der Mitte (wie bisher). */
export function TabBar({ onAdd }: { onAdd?: () => void }) {
  const { pathname } = useLocation();
  const onHome = pathname === "/home";

  return (
    <nav className="glass hairline-t fixed inset-x-0 bottom-0 z-40 pb-safe">
      <div className="mx-auto flex h-[54px] max-w-xl items-stretch">
        <Tab to="/home" label="Liste" icon={ListChecks} preload={preloadHome} />

        <div className="flex w-24 shrink-0 justify-center">
          {onHome && onAdd ? (
            <button
              type="button"
              aria-label="Produkt hinzufügen"
              onClick={onAdd}
              className="-mt-6 flex h-[60px] w-[60px] items-center justify-center rounded-full bg-gradient-to-b from-[#9b63ff] to-[#7433f0] text-white shadow-[0_8px_24px_rgb(139_77_255/0.45),inset_0_1px_0_rgb(255_255_255/0.25)] ring-4 ring-bg transition-transform duration-150 active:scale-90"
            >
              <Plus size={30} strokeWidth={2.4} />
            </button>
          ) : (
            <div
              aria-hidden
              className="-mt-6 flex h-[60px] w-[60px] flex-col items-center justify-center rounded-full bg-gradient-to-b from-[#9b63ff] to-[#7433f0] text-white shadow-[0_8px_24px_rgb(139_77_255/0.45)] ring-4 ring-bg"
            >
              <span className="text-[12px] font-extrabold leading-none">Move</span>
              <span className="text-[10px] font-semibold leading-none">Mate</span>
            </div>
          )}
        </div>

        <Tab to="/pivot" label="Pivot" icon={Table2} preload={preloadPivot} />
      </div>
    </nav>
  );
}

/** Platzhalter unten, damit Inhalt nicht hinter der Tab-Leiste verschwindet. */
export function TabBarSpacer() {
  return <div style={{ height: "calc(env(safe-area-inset-bottom) + 54px + 32px)" }} />;
}
