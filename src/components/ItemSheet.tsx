import { useId, useRef, useState, type ReactNode } from "react";
import { Camera, ExternalLink, Loader2, MinusCircle, PlusCircle, X } from "lucide-react";
import { COUNTRIES, DEFAULT_ROOM, PRIORITIES, ROOMS, STATUSES, roomName } from "../lib/catalog";
import { joinLinks, parsePrice, priceToInput, splitLinks } from "../lib/format";
import { uploadImage } from "../lib/api";
import type { Country, Item, ItemInput, Status } from "../lib/types";
import { Sheet, SheetTextButton } from "./ui/Sheet";
import { Segmented } from "./ui/Segmented";
import { Chip } from "./ui/Chip";
import { Group } from "./ui/Group";
import { toast } from "./ui/toast";

type Props = {
  open: boolean;
  item: Item | null;
  onOpenChange: (open: boolean) => void;
  onSave: (input: ItemInput, id: number | null) => void;
  onDelete: (item: Item) => void;
};

function Field({
  label,
  children,
  htmlFor,
}: {
  label: string;
  children: ReactNode;
  htmlFor: string;
}) {
  return (
    <div className="flex min-h-11 items-center gap-3 pl-4 pr-3">
      <label htmlFor={htmlFor} className="w-[92px] shrink-0 text-[17px]">
        {label}
      </label>
      {children}
    </div>
  );
}

const inputClass =
  "min-w-0 flex-1 bg-transparent py-[11px] text-[17px] text-label outline-none placeholder:text-label-3";

function safeUrl(link: string): string | null {
  try {
    const url = new URL(link.trim());
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

export default function ItemSheet({ open, item, onOpenChange, onSave, onDelete }: Props) {
  const formId = useId();
  const fileRef = useRef<HTMLInputElement>(null);

  // Startwerte kommen über `key` vom Parent → kein setState im Effect nötig.
  const [title, setTitle] = useState(item?.title ?? "");
  // Mehrere Links werden zeilenweise im bestehenden Feld `link` gespeichert.
  const [links, setLinks] = useState<string[]>(() => {
    const list = splitLinks(item?.link);
    return list.length ? list : [""];
  });
  const [price, setPrice] = useState(priceToInput(item?.price));
  const [paid, setPaid] = useState(priceToInput(item?.paid_price));
  const [country, setCountry] = useState<Country>(item?.country ?? "AT");
  const [status, setStatus] = useState<Status>(item?.status ?? "offen");
  const [imageUrl, setImageUrl] = useState(item?.image_url ?? "");
  const [room, setRoom] = useState(item?.room ?? DEFAULT_ROOM);
  const [priority, setPriority] = useState(item?.priority ?? "P0");
  const [uploading, setUploading] = useState(false);

  const canSave = title.trim().length > 0 && !uploading;

  const handleFile = async (file: File) => {
    setUploading(true);
    try {
      setImageUrl(await uploadImage(file));
    } catch (e) {
      toast.error(`Bild-Upload fehlgeschlagen: ${(e as Error).message}`);
    } finally {
      setUploading(false);
    }
  };

  const submit = () => {
    if (!canSave) return;
    const input: ItemInput = {
      title: title.trim(),
      link: joinLinks(links),
      price: parsePrice(price) ?? 0,
      paid_price: paid.trim() === "" ? null : parsePrice(paid),
      country,
      status,
      image_url: imageUrl,
      room,
      priority,
    };
    onSave(input, item?.id ?? null);
    onOpenChange(false);
  };

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={item ? "Bearbeiten" : "Neues Produkt"}
      leading={<SheetTextButton onClick={() => onOpenChange(false)}>Abbrechen</SheetTextButton>}
      trailing={
        <SheetTextButton type="submit" form={formId} bold disabled={!canSave}>
          {item ? "Sichern" : "Hinzufügen"}
        </SheetTextButton>
      }
    >
      <form
        id={formId}
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="space-y-7 px-4 pb-10 pt-2"
      >
        {/* Bild */}
        <div className="relative">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="pressable relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-[14px] bg-surface-2"
          >
            {imageUrl ? (
              <img src={imageUrl} alt="" className="h-full w-full object-cover" draggable={false} />
            ) : (
              <span className="flex flex-col items-center gap-2 text-accent-text">
                <Camera size={30} strokeWidth={1.7} />
                <span className="text-[15px] font-medium">Foto hinzufügen</span>
              </span>
            )}
            {uploading && (
              <span className="absolute inset-0 flex items-center justify-center bg-black/50">
                <Loader2 size={28} className="animate-spin" />
              </span>
            )}
          </button>
          {imageUrl && !uploading && (
            <button
              type="button"
              aria-label="Bild entfernen"
              onClick={() => setImageUrl("")}
              className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-black/55 backdrop-blur active:opacity-60"
            >
              <X size={17} strokeWidth={2.6} />
            </button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void handleFile(file);
            }}
          />
        </div>

        <Group header="Produkt">
          <div className="divide-y-[0.5px] divide-separator overflow-hidden rounded-[12px] bg-surface-2 [&>*]:ml-0">
            <Field label="Name" htmlFor={`${formId}-title`}>
              <input
                id={`${formId}-title`}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="z. B. Sofa"
                enterKeyHint="next"
                autoComplete="off"
                className={inputClass}
              />
            </Field>
            {links.map((value, i) => {
              const url = safeUrl(value);
              return (
                <Field
                  key={i}
                  label={links.length > 1 ? `Link ${i + 1}` : "Link"}
                  htmlFor={`${formId}-link-${i}`}
                >
                  <input
                    id={`${formId}-link-${i}`}
                    value={value}
                    onChange={(e) => setLinks(links.map((l, j) => (j === i ? e.target.value : l)))}
                    placeholder="https://…"
                    type="url"
                    inputMode="url"
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck={false}
                    enterKeyHint="next"
                    className={inputClass}
                  />
                  {url && (
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Link öffnen"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-accent-text active:opacity-40"
                    >
                      <ExternalLink size={19} />
                    </a>
                  )}
                  {links.length > 1 && (
                    <button
                      type="button"
                      aria-label={`Link ${i + 1} entfernen`}
                      onClick={() => setLinks(links.filter((_, j) => j !== i))}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-red active:opacity-40"
                    >
                      <MinusCircle size={19} />
                    </button>
                  )}
                </Field>
              );
            })}
            <button
              type="button"
              onClick={() => setLinks([...links, ""])}
              className="flex min-h-11 w-full items-center gap-2 pl-4 text-[17px] text-accent-text active:opacity-40"
            >
              <PlusCircle size={19} />
              Link hinzufügen
            </button>
          </div>
        </Group>

        <Group header="Preis">
          <div className="divide-y-[0.5px] divide-separator overflow-hidden rounded-[12px] bg-surface-2">
            <Field label="Preis" htmlFor={`${formId}-price`}>
              <input
                id={`${formId}-price`}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0,00"
                inputMode="decimal"
                enterKeyHint="done"
                className={`${inputClass} tabular text-right`}
              />
              <span className="text-label-2">€</span>
            </Field>
            {status === "gekauft" && (
              <Field label="Bezahlt" htmlFor={`${formId}-paid`}>
                <input
                  id={`${formId}-paid`}
                  value={paid}
                  onChange={(e) => setPaid(e.target.value)}
                  placeholder="wie Preis"
                  inputMode="decimal"
                  enterKeyHint="done"
                  className={`${inputClass} tabular text-right`}
                />
                <span className="text-label-2">€</span>
              </Field>
            )}
          </div>
        </Group>

        <Group header="Status">
          <Segmented
            ariaLabel="Status"
            value={status}
            onChange={setStatus}
            options={STATUSES.map((s) => ({ value: s.value, label: s.name }))}
          />
        </Group>

        <Group header="Priorität">
          <Segmented
            ariaLabel="Priorität"
            value={priority}
            onChange={setPriority}
            options={PRIORITIES.map((p) => ({ value: p as string, label: p }))}
          />
        </Group>

        <Group header="Raum">
          <div className="grid grid-cols-2 gap-2">
            {ROOMS.map((r) => (
              <Chip
                key={r.value}
                selected={roomName(room) === r.name}
                onClick={() => setRoom(roomName(room) === r.name ? room : r.value)}
              >
                <span>{r.emoji}</span>
                <span className="truncate">{r.name}</span>
              </Chip>
            ))}
          </div>
        </Group>

        <Group header="Kaufort">
          <Segmented
            ariaLabel="Kaufort"
            value={country}
            onChange={setCountry}
            options={COUNTRIES.map((c) => ({ value: c.value, label: `${c.flag} ${c.name}` }))}
          />
        </Group>

        {item && (
          <button
            type="button"
            onClick={() => onDelete(item)}
            className="h-11 w-full rounded-[12px] bg-surface-2 text-[17px] text-red active:bg-surface-3"
          >
            Produkt löschen
          </button>
        )}
      </form>
    </Sheet>
  );
}
