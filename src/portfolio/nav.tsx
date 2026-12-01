import { useEffect, useState, type AnchorHTMLAttributes, type MouseEvent } from "react";
import { flushSync } from "react-dom";

// Tiny client-side navigation for /portfolio/* so pages can cross-fade with the
// View Transitions API. Everything else on the site keeps normal full-page loads.

const EVENT = "pf:navigate";
const currentPath = () => window.location.pathname.replace(/\/$/, "") || "/";

export function usePath() {
  const [path, setPath] = useState(currentPath);
  useEffect(() => {
    const sync = () => flushSync(() => setPath(currentPath()));
    window.addEventListener("popstate", sync);
    window.addEventListener(EVENT, sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener(EVENT, sync);
    };
  }, []);
  return path;
}

export function navigate(to: string) {
  const run = () => {
    window.history.pushState({}, "", to);
    window.dispatchEvent(new Event(EVENT));
    window.scrollTo(0, 0);
  };
  const doc = document as unknown as {
    startViewTransition?: (cb: () => void) => { ready?: Promise<unknown>; finished?: Promise<unknown> };
  };
  if (doc.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    // The page still navigates if the transition is skipped (e.g. tab hidden); just swallow the rejection.
    const t = doc.startViewTransition(run);
    t.ready?.catch(() => {});
    t.finished?.catch(() => {});
  } else {
    run();
  }
}

export function PfLink({ href, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const internal = href.startsWith("/portfolio");
  const external = href.startsWith("http");
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || !internal) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigate(href);
  };
  return (
    <a
      href={href}
      onClick={handle}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      {...rest}
    />
  );
}
