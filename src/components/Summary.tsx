import { formatEuro } from "../lib/format";
import type { Stats } from "../lib/items";

function Ring({ value }: { value: number }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-[64px] w-[64px] shrink-0">
      <svg viewBox="0 0 64 64" className="h-full w-full -rotate-90">
        <circle cx="32" cy="32" r={r} fill="none" stroke="var(--color-fill)" strokeWidth="6" />
        <circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - value / 100)}
          style={{ transition: "stroke-dashoffset 600ms var(--ease-ios)" }}
        />
      </svg>
      <span className="tabular absolute inset-0 flex items-center justify-center text-[15px] font-semibold">
        {value}%
      </span>
    </div>
  );
}

function Metric({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[13px] text-label-2">{label}</p>
      <p className={`tabular mt-0.5 truncate text-[17px] font-semibold ${tone ?? ""}`}>{value}</p>
    </div>
  );
}

export function Summary({ stats, filtered }: { stats: Stats; filtered: boolean }) {
  return (
    <section className="rounded-[14px] bg-surface p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-label-2">
            Budget{filtered ? " · gefiltert" : ""}
          </p>
          <p className="tabular mt-0.5 truncate font-display text-[30px] font-bold leading-9 tracking-[0.2px]">
            {formatEuro(stats.budget)}
          </p>
        </div>
        <Ring value={stats.progress} />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t-[0.5px] border-separator pt-3.5">
        <Metric label="Ausgegeben" value={formatEuro(stats.spent)} />
        <Metric
          label="Gespart"
          value={formatEuro(stats.saved)}
          tone={stats.saved > 0 ? "text-green" : stats.saved < 0 ? "text-orange" : undefined}
        />
        <Metric label="Gekauft" value={`${stats.bought} von ${stats.total}`} />
        <Metric label="Offen" value={String(stats.open)} />
      </div>
    </section>
  );
}
