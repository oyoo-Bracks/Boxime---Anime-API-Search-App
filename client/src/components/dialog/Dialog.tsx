import type { ReactNode, RefObject } from "react";

type DialogProps = {
  children: ReactNode;
  dialogRef: RefObject<HTMLDialogElement | null>;
  onClose: () => void;
  showCloseButton?: boolean;
  className?: string;
};

function Dialog({
  children,
  dialogRef,
  onClose,
  showCloseButton = true,
  className = "default-dialog",
}: DialogProps) {
  function handleBackdropClick(event: React.MouseEvent<HTMLDialogElement>) {
    const dialog = dialogRef.current;

    if (!dialog) return;

    const rect = dialog.getBoundingClientRect();

    const isOutside =
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom;

    if (isOutside) {
      onClose();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={className}
      onClick={handleBackdropClick}
      onClose={onClose}
    >
      {children}
      {showCloseButton && (
        <button type="button" onClick={onClose}>
          Close
        </button>
      )}
    </dialog>
  );
}

export default Dialog;
