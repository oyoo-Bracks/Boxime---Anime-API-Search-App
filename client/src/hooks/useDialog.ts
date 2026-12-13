import { useRef } from "react";

export function useDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  function open() {
    dialogRef.current?.showModal();
  }

  function close() {
    dialogRef.current?.close();
  }

  function toggle() {
    if (dialogRef.current?.open) {
      close();
    } else {
      open();
    }
  }

  return {
    dialogRef,
    open,
    close,
    toggle,
  };
}
