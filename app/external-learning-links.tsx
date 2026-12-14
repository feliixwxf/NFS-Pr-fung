"use client";

import { useEffect, useRef, type ReactNode } from "react";

export default function LearningContent({ children }: { children: ReactNode }) {
  const container = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = container.current;
    if (!root) return;
    const managedLinks = new WeakMap<HTMLAnchorElement, string[]>();

    function prepare(link: HTMLAnchorElement) {
      const managedRel = managedLinks.get(link);
      if (managedRel) {
        managedLinks.delete(link);
        if (link.target === "_blank") link.removeAttribute("target");
        link.relList.remove(...managedRel);
      }
      if (link.hasAttribute("target") || link.hasAttribute("download")) return;
      const href = link.getAttribute("href");
      if (!href) return;
      try {
        const url = new URL(href, window.location.href);
        if (!["http:", "https:"].includes(url.protocol) || url.origin === window.location.origin) return;
      } catch {
        return;
      }
      const missingRel = ["noopener", "noreferrer"].filter((value) => !link.relList.contains(value));
      link.relList.add(...missingRel);
      link.target = "_blank";
      managedLinks.set(link, missingRel);
    }

    function prepareTree(node: Element) {
      if (node instanceof HTMLAnchorElement) prepare(node);
      node.querySelectorAll<HTMLAnchorElement>("a[href]").forEach(prepare);
    }

    prepareTree(root);
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === "attributes" && record.target instanceof HTMLAnchorElement) prepare(record.target);
        for (const node of record.addedNodes) {
          if (node instanceof Element) prepareTree(node);
        }
      }
    });
    observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ["href"] });
    return () => observer.disconnect();
  }, []);

  return <main className="main-content" ref={container}>{children}</main>;
}
