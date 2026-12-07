import { useEffect } from "react";

// Rendered only while a dialog is open: Escape triggers the dialog's existing onClose.
const EscapeToClose = ({ onClose }) => {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose?.();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  return null;
};

export default EscapeToClose;
