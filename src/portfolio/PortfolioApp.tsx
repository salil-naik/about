import { useEffect } from "react";
import CaseStudy from "./CaseStudy";
import { INK, PAPER } from "./Chrome";
import { findProject } from "./data";
import Home from "./Home";
import { useFonts, useNoIndex, useSmoothScroll } from "./hooks";
import { PfLink } from "./nav";
import "./portfolio.css";

// Unlinked for now: reachable at /portfolio, not linked from the home page, noindex.

export default function PortfolioApp({ path }: { path: string }) {
  useFonts();
  useNoIndex();
  useSmoothScroll();

  const slug = path.split("/")[2];
  const project = slug ? findProject(slug) : undefined;

  useEffect(() => {
    document.title = project ? `${project.name} · Salil Naik` : "Salil Naik · Portfolio";
  }, [project]);

  useEffect(() => {
    const prev = document.body.style.background;
    document.body.style.background = PAPER;
    document.documentElement.style.colorScheme = "light";
    return () => {
      document.body.style.background = prev;
      document.documentElement.style.colorScheme = "";
    };
  }, []);

  if (slug && !project) {
    return (
      <div className="pf-page" style={{ "--bg": PAPER, "--fg": INK } as React.CSSProperties}>
        <main className="pf-missing">
          <p className="pf-eyebrow">404</p>
          <h1>That project isn't here.</h1>
          <PfLink href="/portfolio">← Back to work</PfLink>
        </main>
      </div>
    );
  }
  return project ? <CaseStudy key={project.slug} p={project} /> : <Home />;
}
