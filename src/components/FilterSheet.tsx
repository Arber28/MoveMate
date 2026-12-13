import { COUNTRIES, PRIORITIES, ROOMS, STATUSES } from "../lib/catalog";
import { activeFilterCount } from "../lib/items";
import { EMPTY_FILTERS, type Filters } from "../lib/types";
import { Sheet, SheetTextButton } from "./ui/Sheet";
import { Chip } from "./ui/Chip";
import { Group } from "./ui/Group";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: Filters;
  onChange: (next: Filters) => void;
  resultCount: number;
};

function toggle<T>(list: T[], v: T): T[] {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

export default function FilterSheet({ open, onOpenChange, value, onChange, resultCount }: Props) {
  const count = activeFilterCount(value);

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title="Filter"
      size="auto"
      leading={
        <SheetTextButton disabled={count === 0} onClick={() => onChange(EMPTY_FILTERS)}>
          Zurücksetzen
        </SheetTextButton>
      }
      trailing={
        <SheetTextButton bold onClick={() => onOpenChange(false)}>
          Fertig
        </SheetTextButton>
      }
      footer={
        <p className="py-3 text-center text-[13px] text-label-2">
          {resultCount} {resultCount === 1 ? "Produkt" : "Produkte"}
        </p>
      }
    >
      <div className="space-y-6 px-4 pb-4 pt-2">
        <Group header="Raum">
          <div className="grid grid-cols-2 gap-2">
            {ROOMS.map((r) => (
              <Chip
                key={r.name}
                selected={value.rooms.includes(r.name)}
                onClick={() => onChange({ ...value, rooms: toggle(value.rooms, r.name) })}
              >
                <span>{r.emoji}</span>
                <span className="truncate">{r.name}</span>
              </Chip>
            ))}
          </div>
        </Group>

        <Group header="Priorität">
          <div className="grid grid-cols-4 gap-2">
            {PRIORITIES.map((p) => (
              <Chip
                key={p}
                selected={value.priorities.includes(p)}
                onClick={() => onChange({ ...value, priorities: toggle(value.priorities, p) })}
              >
                {p}
              </Chip>
            ))}
          </div>
        </Group>

        <Group header="Status">
          <div className="grid grid-cols-2 gap-2">
            {STATUSES.map((s) => (
              <Chip
                key={s.value}
                selected={value.statuses.includes(s.value)}
                onClick={() => onChange({ ...value, statuses: toggle(value.statuses, s.value) })}
              >
                {s.name}
              </Chip>
            ))}
          </div>
        </Group>

        <Group header="Kaufort">
          <div className="grid grid-cols-2 gap-2">
            {COUNTRIES.map((c) => (
              <Chip
                key={c.value}
                selected={value.countries.includes(c.value)}
                onClick={() => onChange({ ...value, countries: toggle(value.countries, c.value) })}
              >
                <span>{c.flag}</span>
                {c.name}
              </Chip>
            ))}
          </div>
        </Group>
      </div>
    </Sheet>
  );
}
