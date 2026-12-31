import { useEffect } from "react";

interface PageMeta {
  title: string;
  description: string;
  canonicalUrl: string;
  imageUrl?: string;
}

/**
 * Sets this page's title, description, canonical link and share tags by
 * updating the tags already in the document head, and puts the previous
 * values back when the page is left so nothing leaks to other routes.
 */
export function usePageMeta({ title, description, canonicalUrl, imageUrl }: PageMeta) {
  useEffect(() => {
    const undo: Array<() => void> = [];

    const previousTitle = document.title;
    document.title = title;
    undo.push(() => {
      document.title = previousTitle;
    });

    const set = (
      selector: string,
      create: () => HTMLElement,
      attribute: string,
      value: string,
    ) => {
      let element = document.head.querySelector<HTMLElement>(selector);
      if (element) {
        const target = element;
        const previous = target.getAttribute(attribute);
        undo.push(() => {
          if (previous === null) target.removeAttribute(attribute);
          else target.setAttribute(attribute, previous);
        });
      } else {
        const created = create();
        document.head.appendChild(created);
        undo.push(() => created.remove());
        element = created;
      }
      element.setAttribute(attribute, value);
    };

    const meta = (key: "name" | "property", name: string, content: string) =>
      set(
        `meta[${key}="${name}"]`,
        () => {
          const element = document.createElement("meta");
          element.setAttribute(key, name);
          return element;
        },
        "content",
        content,
      );

    meta("name", "description", description);
    set(
      'link[rel="canonical"]',
      () => {
        const element = document.createElement("link");
        element.setAttribute("rel", "canonical");
        return element;
      },
      "href",
      canonicalUrl,
    );
    meta("property", "og:title", title);
    meta("property", "og:description", description);
    meta("property", "og:url", canonicalUrl);
    meta("name", "twitter:title", title);
    meta("name", "twitter:description", description);
    if (imageUrl) {
      meta("property", "og:image", imageUrl);
      meta("name", "twitter:image", imageUrl);
    }

    return () => {
      undo.reverse().forEach((restore) => restore());
    };
  }, [title, description, canonicalUrl, imageUrl]);
}
