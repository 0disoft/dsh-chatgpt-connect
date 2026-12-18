import { useEffect } from "react";

const mounted = new Map<string, { count: number; node: HTMLStyleElement }>();

export function useStylesheet(id: string, css: string) {
  useEffect(() => {
    if (typeof document === "undefined" || !document.head) return;
    let entry = mounted.get(id);
    if (!entry) {
      const node = document.createElement("style");
      node.dataset.cgpc = id;
      node.textContent = css;
      document.head.appendChild(node);
      entry = { count: 0, node };
      mounted.set(id, entry);
    }
    entry.count++;
    return () => {
      const current = mounted.get(id);
      if (!current) return;
      current.count--;
      if (current.count <= 0) {
        current.node.remove();
        mounted.delete(id);
      }
    };
  }, [id, css]);
}
