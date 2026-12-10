import { useEffect, useRef, useState, type PointerEvent } from "react";
import { PfLink } from "./nav";

/** warm light theme: cream paper, warm near-black ink */
export const PAPER = "#F3ECDF";
export const INK = "#1C1713";

export function useDubaiTime() {
  const fmt = () =>
    new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Dubai" }).format(new Date());
  const [time, setTime] = useState(fmt);
  useEffect(() => {
    const id = window.setInterval(() => setTime(fmt()), 20_000);
    return () => window.clearInterval(id);
  }, []);
  return time;
}

/** True while the bar sits over a section marked `data-bar-dark`, so it can switch to light-on-dark. */
function useOverDark() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    let id = 0;
    const check = () => {
      id = 0;
      const y = 32; // roughly the middle of the bar
      const over = Array.from(document.querySelectorAll("[data-bar-dark]")).some((el) => {
        const r = el.getBoundingClientRect();
        return r.top <= y && r.bottom >= y;
      });
      setDark(over);
    };
    const onScroll = () => {
      if (!id) id = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  return dark;
}

export function Topbar({ home }: { home: boolean }) {
  const time = useDubaiTime();
  const dark = useOverDark();
  return (
    <header className="pf-bar" data-dark={dark ? "" : undefined}>
      <PfLink href="/portfolio" className="pf-bar-name" aria-label="Salil Naik, portfolio home">
        Salil Naik
      </PfLink>
      <nav className="pf-bar-nav" aria-label="Portfolio">
        {home ? (
          <>
            <a href="#work">Work</a>
            <a href="#services">Services</a>
            <a href="#contact">Contact</a>
          </>
        ) : (
          <PfLink href="/portfolio">← All work</PfLink>
        )}
      </nav>
      <span className="pf-bar-time" title="Local time in Dubai">
        <i aria-hidden /> Dubai {time}
      </span>
    </header>
  );
}

/** Splits text into masked letters that the kinetic hook animates. */
export function Letters({ text, delay = 0 }: { text: string; delay?: number }) {
  return (
    <span className="pf-word" aria-label={text}>
      {Array.from(text).map((ch, i) => (
        <span className="pf-mask" aria-hidden key={i}>
          <span className="pf-letter" data-l style={{ transitionDelay: `${delay + i * 55}ms` }}>
            {ch === " " ? " " : ch}
          </span>
        </span>
      ))}
    </span>
  );
}

const FOOTER_LINKS = [
  { label: "X", sub: "@0xSalilNaik", href: "https://x.com/0xSalilNaik" },
  { label: "GitHub", sub: "salil-naik", href: "https://github.com/salil-naik" },
  { label: "About me", sub: "The longer story", href: "/" },
];

export function SiteFooter() {
  const time = useDubaiTime();
  const cta = useRef<HTMLAnchorElement>(null);

  // the arrow disc leans toward the cursor while you hover the big link
  const lean = (e: PointerEvent<HTMLAnchorElement>) => {
    const el = cta.current;
    if (!el) return;
    const b = el.getBoundingClientRect();
    const dx = ((e.clientX - b.left) / b.width - 0.5) * 2;
    const dy = ((e.clientY - b.top) / b.height - 0.5) * 2;
    el.style.setProperty("--lx", `${(dx * 26).toFixed(1)}px`);
    el.style.setProperty("--ly", `${(dy * 18).toFixed(1)}px`);
  };
  const settle = () => {
    cta.current?.style.setProperty("--lx", "0px");
    cta.current?.style.setProperty("--ly", "0px");
  };

  return (
    <footer className="pf-foot" id="contact">
      <a
        ref={cta}
        className="pf-cta"
        href="https://x.com/0xSalilNaik"
        target="_blank"
        rel="noopener noreferrer"
        onPointerMove={lean}
        onPointerLeave={settle}
      >
        <span className="pf-cta-eyebrow">Got something worth building?</span>
        <span className="pf-cta-title">
          <span>Let's talk</span>
          <span className="pf-cta-disc" aria-hidden>
            <span>
              <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 17 17 7M8 7h9v9" />
              </svg>
            </span>
          </span>
        </span>
        <span className="pf-cta-sub">My DMs on X are open</span>
      </a>

      <ul className="pf-flinks">
        {FOOTER_LINKS.map((l) => (
          <li key={l.label}>
            <PfLink href={l.href}>
              <span className="pf-flink-label">{l.label}</span>
              <span className="pf-flink-sub">{l.sub}</span>
              <span className="pf-flink-arrow" aria-hidden>
                {l.href.startsWith("http") ? "↗" : "→"}
              </span>
            </PfLink>
          </li>
        ))}
        <li>
          <button type="button" className="pf-flink-top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
            <span className="pf-flink-label">Back to top</span>
            <span className="pf-flink-sub">Start again</span>
            <span className="pf-flink-arrow" aria-hidden>
              ↑
            </span>
          </button>
        </li>
      </ul>

      <div className="pf-foot-meta">
        <span>© {new Date().getFullYear()} Salil Naik</span>
        <span>Goa → Dubai · {time} local</span>
      </div>
    </footer>
  );
}
