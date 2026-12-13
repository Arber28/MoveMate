import { NavLink } from "react-router-dom";
import { ListChecks, Table2 } from "lucide-react";
import { preloadPivot, preloadHome } from "../routes";

const tabs = [
  { to: "/home", label: "Liste", icon: ListChecks, preload: preloadHome },
  { to: "/pivot", label: "Pivot", icon: Table2, preload: preloadPivot },
];

export function TabBar() {
  return (
    <nav className="glass hairline-t fixed inset-x-0 bottom-0 z-40 pb-safe">
      <div className="mx-auto flex h-[50px] max-w-xl">
        {tabs.map(({ to, label, icon: Icon, preload }) => (
          <NavLink
            key={to}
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
        ))}
      </div>
    </nav>
  );
}

/** Platzhalter unten, damit Inhalt nicht hinter der Tab-Leiste verschwindet. */
export function TabBarSpacer() {
  return <div style={{ height: "calc(env(safe-area-inset-bottom) + 50px + 24px)" }} />;
}
