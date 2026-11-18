import Dialog from "./dialog/Dialog";
import { useDialog } from "../hooks/useDialog";

function TestDialog() {
  const dialog = useDialog();

  return (
    <>
      <button type="button" onClick={dialog.open}>
        Open dialog
      </button>

      <Dialog
        dialogRef={dialog.dialogRef}
        onClose={dialog.close}
      >
        <h2>Hello!</h2>
        <p>This is my reusable dialog.</p>
      </Dialog>
    </>
  );
}

export default TestDialog;