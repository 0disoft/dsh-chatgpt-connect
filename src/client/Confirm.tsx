import { useCallback, useEffect, useRef, useState } from "react";
import type { translator } from "../plugin/locale.ts";

type Request = {
  message: string;
  resolve: (accepted: boolean) => void;
};

export function useConfirm(t: ReturnType<typeof translator>) {
  const [current, setCurrent] = useState<Request | null>(null);
  const active = useRef<Request | null>(null);
  const acceptRef = useRef<HTMLButtonElement | null>(null);

  const settle = useCallback((accepted: boolean) => {
    const req = active.current;
    if (!req) return;
    active.current = null;
    setCurrent(null);
    req.resolve(accepted);
  }, []);

  const ask = useCallback((message: string) => {
    if (active.current) {
      active.current.resolve(false);
      active.current = null;
    }
    return new Promise<boolean>((resolve) => {
      const req = { message, resolve };
      active.current = req;
      setCurrent(req);
    });
  }, []);

  useEffect(() => {
    if (!current) return;
    acceptRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        settle(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, settle]);

  useEffect(
    () => () => {
      if (active.current) {
        active.current.resolve(false);
        active.current = null;
      }
    },
    [],
  );

  const dialog = current ? (
    <div
      className="cg-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) settle(false);
      }}
    >
      <div
        className="cg-modal"
        role="alertdialog"
        aria-modal="true"
        aria-label={t("ui.confirm")}
      >
        <p>{current.message}</p>
        <div className="cg-actions cg-modal-actions">
          <button type="button" onClick={() => settle(false)}>
            {t("profiles.cancel")}
          </button>
          <button
            ref={acceptRef}
            type="button"
            className="cg-main"
            onClick={() => settle(true)}
          >
            {t("ui.confirm")}
          </button>
        </div>
      </div>
    </div>
  ) : null;

  return { ask, dialog };
}
