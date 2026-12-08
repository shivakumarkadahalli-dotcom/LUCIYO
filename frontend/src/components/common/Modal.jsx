import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

export default function Modal({ isOpen, onClose, title, children, maxWidth = "max-w-lg" }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const pointerDownOutside = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const isOutsideRect = (e, dialog) => {
    const rect = dialog.getBoundingClientRect();
    return (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    );
  };

  const handleCancel = (e) => {
    e.preventDefault();
    onClose?.();
  };

  if (!isOpen) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={handleCancel}
      onPointerDown={(e) => {
        if (dialogRef.current) {
          pointerDownOutside.current = isOutsideRect(e, dialogRef.current);
        }
      }}
      onPointerUp={(e) => {
        if (
          pointerDownOutside.current &&
          dialogRef.current &&
          isOutsideRect(e, dialogRef.current)
        ) {
          onClose?.();
        }
        pointerDownOutside.current = false;
      }}
      className={`m-auto w-[calc(100%-2rem)] ${maxWidth} rounded-2xl border border-[#292934] bg-[#14141B] p-0 text-white shadow-2xl`}
    >
      <div className="flex items-center justify-between border-b border-[#292934] px-5 py-4">
        <h2 id={titleId} className="text-lg font-semibold text-white">
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="rounded-lg p-1.5 text-[#A1A1AA] transition hover:bg-[#191923] hover:text-white cursor-pointer"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  );
}
