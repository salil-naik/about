import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Preview } from "./covers";
import { all, featured, type Project } from "./data";
import { INK, PAPER, SiteFooter, Topbar } from "./Chrome";
import { useReveal } from "./hooks";
import { Hero } from "./Heroes";
import { PfLink } from "./nav";
import { Proof } from "./Proof";
import { Services } from "./Services";

const pad = (n: number) => String(n).padStart(2, "0");
type RowProps = {
  p: Project;
  index?: number;
  small?: boolean;
  active: Project | null;
  setActive: (p: Project | null) => void;
};

function Row({ p, index, small, active, setActive }: RowProps) {
  const href = p.study ? `/portfolio/${p.slug}` : p.links?.[0]?.href;
  const on = active?.slug === p.slug;
  const inner = (
    <>
      <span className="pf-idx">{index !== undefined ? pad(index + 1) : "—"}</span>
      <span className="pf-title">{p.name}</span>
      <span className="pf-meta">
        <span>{p.tag}</span>
        <span>{p.period ?? p.role}</span>
      </span>
      <span className="pf-arrow" aria-hidden>
        {href ? "↗" : ""}
      </span>
      <Preview p={p} className="pf-rowcv" />
    </>
  );
  const shared = {
    className: `pf-row${small ? " is-small" : ""}`,
    style: { "--row-bg": p.bg, "--row-fg": p.fg } as CSSProperties,
    "data-on": on ? "" : undefined,
    onMouseEnter: () => setActive(p),
    onFocus: () => setActive(p),
    onBlur: () => setActive(null),
  };
  return href ? (
    <PfLink href={href} {...shared}>
      {inner}
    </PfLink>
  ) : (
    <div {...shared} tabIndex={0}>
      {inner}
    </div>
  );
}

/** What the floating button says for a row: its own page, an outside link, or nothing. */
const ctaFor = (p: Project | null) => (!p ? "" : p.study ? "View" : p.links?.length ? "Visit" : "");

function Work({ active, setActive }: { active: Project | null; setActive: (p: Project | null) => void }) {
  const peek = useRef<HTMLDivElement>(null);
  const cta = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  // The track keeps the last row's position while hidden, so the next hover slides from there.
  const [shown, setShown] = useState(0);
  const idx = active ? all.findIndex((p) => p.slug === active.slug) : -1;
  useEffect(() => {
    if (idx >= 0) setShown(idx);
  }, [idx]);

  // The preview card trails the cursor, centred on it; the button follows a little tighter.
  useEffect(() => {
    const el = peek.current;
    const btn = cta.current;
    const sec = section.current;
    if (!el || !btn || !sec || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let tx = -1e3;
    let ty = -1e3;
    let x = tx;
    let y = ty;
    let bx = tx;
    let by = ty;
    let first = true;
    let id = 0;
    const move = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      if (first) {
        x = bx = tx;
        y = by = ty;
        first = false;
      }
    };
    const tick = () => {
      x += (tx - x) * 0.11;
      y += (ty - y) * 0.11;
      bx += (tx - bx) * 0.24;
      by += (ty - by) * 0.24;
      el.style.transform = `translate3d(${(x - el.offsetWidth / 2).toFixed(1)}px, ${(y - el.offsetHeight / 2).toFixed(1)}px, 0)`;
      btn.style.transform = `translate3d(${(bx - btn.offsetWidth / 2).toFixed(1)}px, ${(by - btn.offsetHeight / 2).toFixed(1)}px, 0)`;
      id = requestAnimationFrame(tick);
    };
    sec.addEventListener("pointermove", move);
    id = requestAnimationFrame(tick);
    return () => {
      sec.removeEventListener("pointermove", move);
      cancelAnimationFrame(id);
    };
  }, []);

  // Only the visible slot's video runs.
  useEffect(() => {
    peek.current?.querySelectorAll("video").forEach((v) => {
      const slot = v.closest<HTMLElement>("[data-slot]");
      if (active && Number(slot?.dataset.slot) === idx) v.play().catch(() => {});
      else v.pause();
    });
  }, [active, idx]);

  const label = ctaFor(active);

  return (
    <section className="pf-work" id="work" ref={section} onMouseLeave={() => setActive(null)}>
      <div className="pf-sec-head pf-rv">
        <h2>Selected work</h2>
        <span>({pad(featured.length)})</span>
      </div>

      <div className="pf-list" data-hot={active ? "" : undefined}>
        {featured.map((p, i) => (
          <Row key={p.slug} p={p} index={i} active={active} setActive={setActive} />
        ))}
      </div>

      <div className="pf-peek" ref={peek} data-show={active ? "" : undefined} aria-hidden>
        <div className="pf-peek-track" style={{ transform: `translateY(${-shown * 100}%)` }}>
          {all.map((p, i) => (
            <div key={p.slug} className="pf-peek-slot" data-slot={i}>
              <Preview p={p} video />
            </div>
          ))}
        </div>
      </div>
      <div className="pf-peek-cta" ref={cta} data-show={label ? "" : undefined} aria-hidden>
        {label || "View"}
      </div>
    </section>
  );
}

export default function Home() {
  const [active, setActive] = useState<Project | null>(null);
  useReveal();
  return (
    <div className="pf-page" style={{ "--bg": PAPER, "--fg": INK } as CSSProperties}>
      <Topbar home />
      <main>
        <Hero />
        <Work active={active} setActive={setActive} />
        <Services />
        <Proof />
      </main>
      <SiteFooter />
    </div>
  );
}
