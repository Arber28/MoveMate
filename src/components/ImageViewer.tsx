import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";

export function ImageViewer({
  open,
  src,
  title,
  onClose,
}: {
  open: boolean;
  src: string | null;
  title: string;
  onClose: () => void;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay fixed inset-0 z-[180] bg-black/92 backdrop-blur-md" />
        <Dialog.Content
          aria-describedby={undefined}
          onClick={onClose}
          className="viewer-content fixed inset-0 z-[190] flex flex-col items-center justify-center px-4 outline-none"
          style={{
            paddingTop: "calc(env(safe-area-inset-top) + 56px)",
            paddingBottom: "calc(env(safe-area-inset-bottom) + 56px)",
          }}
        >
          <Dialog.Title className="sr-only">{title} – Bildvorschau</Dialog.Title>
          {src && (
            <img
              src={src}
              alt={title}
              draggable={false}
              className="max-h-full max-w-full rounded-[12px] object-contain"
            />
          )}
          <p className="mt-4 max-w-full truncate text-[15px] text-label-2">{title}</p>
          <Dialog.Close asChild>
            <button
              type="button"
              aria-label="Schließen"
              className="fixed right-4 flex h-9 w-9 items-center justify-center rounded-full bg-fill text-label backdrop-blur active:opacity-50"
              style={{ top: "calc(env(safe-area-inset-top) + 8px)" }}
            >
              <X size={20} strokeWidth={2.4} />
            </button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
