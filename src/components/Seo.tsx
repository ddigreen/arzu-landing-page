import { useEffect } from "react";
import { renderHead, type PageMetadata } from "../lib/seo";

export default function Seo({ metadata }: { metadata: PageMetadata }) {
  useEffect(() => {
    document.documentElement.lang = metadata.language;
    document.head.querySelectorAll("[data-arzu-seo]").forEach((element) => element.remove());
    const template = document.createElement("template");
    template.innerHTML = renderHead(metadata);
    document.head.append(template.content);
    document.title = metadata.title;
  }, [metadata]);

  return null;
}
