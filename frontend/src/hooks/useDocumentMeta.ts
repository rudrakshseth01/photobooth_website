import { useEffect } from "react";
import { appConfig } from "@/lib/config";

export function useDocumentMeta(
  title: string,
  description?: string,
  canonicalPath?: string
): void {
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

    if (appConfig.siteUrl) {
      const path =
        canonicalPath ??
        (typeof window !== "undefined" ? window.location.pathname : "/");
      const normalizedPath = path === "/" ? "/" : path.replace(/\/+$/, "");
      const canonicalHref = `${appConfig.siteUrl}${normalizedPath === "/" ? "/" : normalizedPath}`;

      let link = document.querySelector('link[rel="canonical"]');
      if (!link) {
        link = document.createElement("link");
        link.setAttribute("rel", "canonical");
        document.head.appendChild(link);
      }
      link.setAttribute("href", canonicalHref);
    }
  }, [title, description, canonicalPath]);
}
