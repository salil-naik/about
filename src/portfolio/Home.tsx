import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Cover } from "./covers";
import { all, earlier, featured, type Project } from "./data";
import { INK, PAPER, SiteFooter, Topbar } from "./Chrome";
import { useReveal } from "./hooks";
import { Hero } from "./Heroes";
import { PfLink } from "./nav";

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
      <Cover p={p} className="pf-rowcv" />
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

function Work({ active, setActive }: { active: Project | null; setActive: (p: Project | null) => void }) {
  const peek = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);

  // The cover preview eases toward the cursor while a project row is hovered.
  useEffect(() => {
    const el = peek.current;
    const sec = section.current;
    if (!el || !sec || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let id = 0;
    const move = (e: PointerEvent) => {
      tx = e.clientX + 28;
      ty = e.clientY - el.offsetHeight / 2;
      if (tx + el.offsetWidth > window.innerWidth - 12) tx = e.clientX - el.offsetWidth - 28;
    };
    const tick = () => {
      x += (tx - x) * 0.14;
      y += (ty - y) * 0.14;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      id = requestAnimationFrame(tick);
    };
    sec.addEventListener("pointermove", move);
    id = requestAnimationFrame(tick);
    return () => {
      sec.removeEventListener("pointermove", move);
      cancelAnimationFrame(id);
    };
  }, []);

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

      <div className="pf-sec-head pf-sec-head-2 pf-rv">
        <h2>More work</h2>
        <span>({pad(earlier.length)})</span>
      </div>
      <div className="pf-list" data-hot={active ? "" : undefined}>
        {earlier.map((p) => (
          <Row key={p.slug} p={p} small active={active} setActive={setActive} />
        ))}
      </div>

      <div className="pf-peek" ref={peek} data-show={active ? "" : undefined} aria-hidden>
        {all.map((p) => (
          <span key={p.slug} className="pf-peek-layer" data-on={active?.slug === p.slug ? "" : undefined}>
            <Cover p={p} invert />
          </span>
        ))}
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
      </main>
      <SiteFooter />
    </div>
  );
}
