import React, { useEffect } from "react";

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmText = "Confirmer",
  cancelText = "Annuler",
  confirmVariant = "danger",
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return;

    function onKeyDown(e) {
      if (e.key === "Escape") onCancel?.();
      if (e.key === "Enter") onConfirm?.();
    }

    document.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onCancel, onConfirm]);

  if (!open) return null;

  const confirmClass =
    confirmVariant === "danger"
      ? "bg-rose-500/90 hover:bg-rose-500 text-slate-950"
      : "bg-cyan-400 hover:bg-cyan-300 text-slate-950";

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title || "Confirmation"}
    >
      <button
        type="button"
        className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"
        onClick={onCancel}
        aria-label="Close"
      />

      <div className="relative w-full max-w-md rounded-3xl border border-slate-800 bg-slate-950/70 shadow-2xl">
        <div className="p-5">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 h-9 w-9 rounded-2xl bg-rose-500/15 border border-rose-500/20 grid place-items-center">
              <div className="h-2.5 w-2.5 rounded-full bg-rose-400" />
            </div>
            <div className="min-w-0">
              <div className="text-base font-semibold text-slate-100">{title}</div>
              {description ? <div className="mt-1 text-sm text-slate-400">{description}</div> : null}
            </div>
          </div>

          <div className="mt-5 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100"
            >
              {cancelText}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className={`px-4 py-2 rounded-xl font-semibold ${confirmClass}`}
            >
              {confirmText}
            </button>
          </div>

          <div className="mt-3 text-xs text-slate-500">
            Raccourcis: Entrer = confirmer, Echap = annuler
          </div>
        </div>
      </div>
    </div>
  );
}

