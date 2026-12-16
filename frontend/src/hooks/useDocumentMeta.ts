import { useEffect } from "react";
import { appConfig } from "@/lib/config";

export function useDocumentMeta(title: string, description?: string): void {
  useEffect(() => {
    document.title = `${title} | ${appConfig.brandName}`;
    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute("name", "description");
        document.head.appendChild(meta);
      }
      meta.setAttribute("content", description);
    }
  }, [title, description]);
}
