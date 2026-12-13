import * as Dialog from "@radix-ui/react-dialog";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  message?: string;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
};

/** Bestätigung im Stil eines iOS Action Sheets (ersetzt `confirm()`). */
export function ActionSheet({
  open,
  onOpenChange,
  title,
  message,
  confirmLabel,
  destructive,
  onConfirm,
}: Props) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay fixed inset-0 z-[200] bg-black/45" />
        <Dialog.Content
          className="sheet-content fixed inset-x-0 bottom-0 z-[210] mx-auto max-w-md px-2 outline-none"
          style={{ paddingBottom: "max(8px, env(safe-area-inset-bottom))" }}
        >
          <div className="overflow-hidden rounded-[14px] bg-surface-2/95 backdrop-blur-xl">
            <div className="px-4 py-3.5 text-center">
              <Dialog.Title className="text-[13px] font-semibold text-label-2">{title}</Dialog.Title>
              {message ? (
                <Dialog.Description className="mt-0.5 text-[13px] text-label-2">
                  {message}
                </Dialog.Description>
              ) : (
                <Dialog.Description className="sr-only">{title}</Dialog.Description>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                onConfirm();
                onOpenChange(false);
              }}
              className={`hairline-t block h-14 w-full text-[20px] active:bg-white/10 ${
                destructive ? "text-red" : "text-accent-text"
              }`}
            >
              {confirmLabel}
            </button>
          </div>
          <Dialog.Close asChild>
            <button
              type="button"
              className="mt-2 h-14 w-full rounded-[14px] bg-surface-2 text-[20px] font-semibold text-accent-text active:bg-surface-3"
            >
              Abbrechen
            </button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
