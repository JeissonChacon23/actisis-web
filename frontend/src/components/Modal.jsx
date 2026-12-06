import { useState, useEffect, useCallback } from "react";
import * as Icons from "../helpers/Icons";

export function Modal({
  show,
  onClose,
  title,
  children,
  footer,
  maxWidth = "600px",
  isDirty = false,
  confirmCloseMessage = "Tienes información ingresada en el formulario. ¿Seguro que deseas salir y descartar los cambios?",
}) {
  const [confirmingClose, setConfirmingClose] = useState(false);

  useEffect(() => {
    if (!show) {
      setConfirmingClose(false);
    }
  }, [show]);

  const requestClose = useCallback(() => {
    if (isDirty) {
      setConfirmingClose(true);
    } else {
      onClose();
    }
  }, [isDirty, onClose]);

  useEffect(() => {
    if (!show) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        if (!confirmingClose) {
          requestClose();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [show, confirmingClose, requestClose]);

  if (!show) return null;

  const renderedChildren =
    typeof children === "function" ? children(requestClose) : children;
  const renderedFooter =
    typeof footer === "function" ? footer(requestClose) : footer;

  return (
    <div className="modal-overlay" onClick={requestClose}>
      <div
        className="modal slide-up"
        style={{ maxWidth, position: "relative" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>{title}</h2>
          <button
            type="button"
            className="btn btn-icon btn-secondary"
            onClick={requestClose}
            title="Cerrar"
          >
            <Icons.X size={18} />
          </button>
        </div>
        <div className="modal-body">{renderedChildren}</div>
        {renderedFooter && <div className="modal-footer">{renderedFooter}</div>}

        {confirmingClose && (
          <div
            role="alertdialog"
            aria-modal="true"
            style={{
              position: "absolute",
              inset: 0,
              background: "rgba(17, 24, 39, 0.58)",
              backdropFilter: "blur(2px)",
              borderRadius: "inherit",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 20,
              zIndex: 40,
            }}
          >
            <div
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-lg)",
                boxShadow: "var(--shadow)",
                padding: 22,
                maxWidth: 400,
                width: "100%",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <span
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: "50%",
                    background: "var(--warning-soft)",
                    color: "var(--warning)",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 700,
                    fontSize: 18,
                    flexShrink: 0,
                  }}
                >
                  !
                </span>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "var(--text-primary)" }}>
                  ¿Seguro que deseas salir?
                </h3>
              </div>
              <p style={{ margin: "0 0 18px", fontSize: 13.5, color: "var(--text-secondary)", lineHeight: 1.5 }}>
                {confirmCloseMessage}
              </p>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setConfirmingClose(false)}
                >
                  Continuar editando
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setConfirmingClose(false);
                    onClose();
                  }}
                >
                  Descartar y salir
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
