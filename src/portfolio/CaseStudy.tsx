import { useEffect, useRef, useState, type CSSProperties } from "react";
import { INK, Letters, PAPER, SiteFooter, Topbar } from "./Chrome";
import { studies, type Project } from "./data";
import { useReveal } from "./hooks";
import { PfLink } from "./nav";
import { stories, type Block, type Pic } from "./stories";

const pad = (n: number) => String(n).padStart(2, "0");
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Light or dark text for a given tone, so every panel and band stays readable. */
function inkFor(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.22 ? INK : PAPER;
}

/**
 * One screen at its own ratio, never cropped. `--cap` limits its height (in viewport units),
 * so a tall page can't run off the screen; the width follows from the ratio.
 */
function Frame({ pic, cap, eager, children }: { pic: Pic; cap?: string; eager?: boolean; children?: React.ReactNode }) {
  const style = { "--r": pic.w / pic.h, "--cap": cap, borderRadius: pic.radius } as CSSProperties;
  return (
    <span className="pf-cs-pic" style={style}>
      <img src={pic.src} alt={pic.alt} width={pic.w} height={pic.h} loading={eager ? "eager" : "lazy"} decoding="async" />
      {children}
    </span>
  );
}

/** A muted loop that only runs while it's on screen. */
function Clip({ src, poster, cap }: { src: string; poster: Pic; cap?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || calm()) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), {
      threshold: 0.25,
    });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <Frame pic={poster} cap={cap} eager>
      <video ref={ref} src={src} poster={poster.src} muted loop playsInline preload="metadata" aria-label={poster.alt} />
    </Frame>
  );
}

/** 0 when `el` enters from the bottom of the screen, 1 when it leaves at the top. */
function useScrollProgress(ref: React.RefObject<HTMLElement | null>, onProgress: (p: number) => void) {
  const cb = useRef(onProgress);
  cb.current = onProgress;
  useEffect(() => {
    const el = ref.current;
    if (!el || calm()) return;
    let id = 0;
    let on = false;
    const tick = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      cb.current(Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height))));
      if (on) id = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      cancelAnimationFrame(id);
      if (on) id = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      on = false;
      cancelAnimationFrame(id);
      io.disconnect();
    };
  }, [ref]);
}

/** A tall page in a window: the page glides up behind the window as you scroll past. */
function ScrollShot({ pic }: { pic: Pic }) {
  const win = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLSpanElement>(null);
  useScrollProgress(win, (p) => {
    const w = win.current;
    const i = img.current;
    if (!w || !i) return;
    const travel = Math.max(0, i.offsetHeight - w.clientHeight + 96);
    // ease the middle of the pass so the page settles near its top and bottom
    const e = p < 0.15 ? 0 : p > 0.85 ? 1 : (p - 0.15) / 0.7;
    i.style.transform = `translate3d(0, ${(-travel * e).toFixed(1)}px, 0)`;
  });
  return (
    <div className="pf-cs-scroll" ref={win}>
      <span className="pf-cs-scroll-pic" ref={img} style={{ "--r": pic.w / pic.h } as CSSProperties}>
        <img src={pic.src} alt={pic.alt} width={pic.w} height={pic.h} loading="lazy" decoding="async" />
      </span>
    </div>
  );
}

/** A framed print that turns in 3D as it passes through the screen. */
function FramedPrint({ pic }: { pic: Pic }) {
  const box = useRef<HTMLDivElement>(null);
  useScrollProgress(box, (p) => {
    const el = box.current;
    if (!el) return;
    const t = p * 2 - 1; // -1 → 1
    el.style.setProperty("--ry", `${(t * 26).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${(-t * 7 + 4).toFixed(2)}deg`);
    el.style.setProperty("--shine", `${(50 + t * 60).toFixed(1)}%`);
  });
  return (
    <div className="pf-print" ref={box}>
      <div className="pf-print-obj">
        <span className="pf-print-mat">
          <img src={pic.src} alt={pic.alt} width={pic.w} height={pic.h} decoding="async" />
        </span>
      </div>
    </div>
  );
}

/** Shows a cover until asked, then swaps in the player (privacy-enhanced domain). */
function YouTube({ id, title, poster }: { id: string; title: string; poster: string }) {
  const [on, setOn] = useState(false);
  return (
    <div className="pf-cs-yt">
      {on ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <button type="button" onClick={() => setOn(true)} aria-label={`Play: ${title}`}>
          <img src={poster} alt="" loading="lazy" />
          <span className="pf-cs-play" aria-hidden>
            <span>▶</span>
          </span>
          <span className="pf-cs-yt-title">{title}</span>
        </button>
      )}
    </div>
  );
}

function Caption({ text }: { text?: string }) {
  return text ? <p className="pf-cs-cap">{text}</p> : null;
}

function BlockView({ b }: { b: Block }) {
  switch (b.kind) {
    case "text":
      return (
        <section className="pf-cs-text">
          <h2 className="pf-cs-label pf-rv">{b.label}</h2>
          <div>
            <p className="pf-cs-h pf-rv">{b.title}</p>
            {b.body.map((t) => (
              <p className="pf-cs-p pf-rv" key={t}>
                {t}
              </p>
            ))}
          </div>
        </section>
      );
    case "shot":
      return (
        <figure className="pf-cs-fig pf-rv">
          <div className="pf-cs-panel">
            <Frame pic={b.pic} cap={b.pic.h > b.pic.w ? "150vh" : "80vh"} />
          </div>
          <Caption text={b.caption} />
        </figure>
      );
    case "clip":
      return (
        <figure className="pf-cs-fig pf-rv">
          <div className="pf-cs-panel">
            <Clip src={b.src} poster={b.poster} />
          </div>
          <Caption text={b.caption} />
        </figure>
      );
    case "grid":
      return (
        <figure className="pf-cs-fig pf-rv">
          {/* columns sized by each screen's ratio, so every panel in the row comes out equally tall */}
          <div className="pf-cs-grid" style={{ "--cols": b.pics.map((p) => `${(p.w / p.h).toFixed(3)}fr`).join(" ") } as CSSProperties}>
            {b.pics.map((p) => (
              <div className="pf-cs-panel" key={p.src}>
                <Frame pic={p} cap="72vh" />
              </div>
            ))}
          </div>
          <Caption text={b.caption} />
        </figure>
      );
    case "youtube":
      return (
        <figure className="pf-cs-fig pf-rv">
          <YouTube id={b.id} title={b.title} poster={b.poster} />
          <Caption text={b.caption} />
        </figure>
      );
    case "names":
      return (
        <section className="pf-cs-names pf-rv">
          <h2 className="pf-cs-label">{b.label}</h2>
          <ul>
            {b.names.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </section>
      );
    case "logos":
      return (
        <section className="pf-cs-logos pf-rv">
          <h2 className="pf-cs-label">{b.label}</h2>
          <ul>
            {b.items.map((l) => (
              <li key={l.name}>
                <img src={l.src} alt={l.text ? "" : l.name} style={{ height: l.h }} loading="lazy" />
                {l.text && <span>{l.text}</span>}
              </li>
            ))}
          </ul>
        </section>
      );
    case "marquee": {
      const tiles = (copy: string) =>
        b.items.map((it) => (
          <span className="pf-cs-mq-tile" key={copy + it.pic.src} style={{ background: it.bg }}>
            <img src={it.pic.src} alt={copy ? "" : it.pic.alt} width={it.pic.w} height={it.pic.h} loading="lazy" />
          </span>
        ));
      return (
        <figure className="pf-cs-fig pf-rv">
          <div className="pf-cs-mq">
            {/* two copies, so sliding by half the track loops without a seam */}
            <div className="pf-cs-mq-track">
              {tiles("")}
              <span className="pf-cs-mq-copy" aria-hidden>
                {tiles("b")}
              </span>
            </div>
          </div>
          <Caption text={b.caption} />
        </figure>
      );
    }
    case "scroll":
      return (
        <figure className="pf-cs-fig pf-rv">
          <ScrollShot pic={b.pic} />
          <Caption text={b.caption} />
        </figure>
      );
    case "link":
      return (
        <PfLink href={b.href} className="pf-cs-link pf-rv">
          <span className="pf-cs-label">{b.label}</span>
          <span className="pf-cs-link-title">{b.title}</span>
          <span className="pf-cs-link-arrow" aria-hidden>
            ↗
          </span>
        </PfLink>
      );
  }
}

function Meta({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export default function CaseStudy({ p }: { p: Project }) {
  useReveal();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)));
    return () => cancelAnimationFrame(id);
  }, []);

  const s = stories[p.slug];
  const i = studies.findIndex((x) => x.slug === p.slug);
  const next = studies[(i + 1) % studies.length];
  const tone = { "--bg": PAPER, "--fg": INK, "--tone": p.tone, "--tone-ink": inkFor(p.tone) } as CSSProperties;
  const nextTone = { "--band": next.tone, "--band-ink": inkFor(next.tone) } as CSSProperties;
  const nextStory = stories[next.slug];
  const stageTall = s ? s.stage.pic.h > s.stage.pic.w : false;

  return (
    <div className={`pf-page pf-cs${ready ? " is-ready" : ""}`} style={tone}>
      <Topbar home={false} />
      <main>
        <header className="pf-cs-hero">
          <div className="pf-cs-top">
            <span>
              Case study · {pad(i + 1)} / {pad(studies.length)}
            </span>
            <span>{s?.kicker ?? p.tag}</span>
          </div>
          <h1 className="pf-cs-title" aria-label={p.name}>
            {p.name.split(" ").map((word, k) => (
              <span className="pf-line" key={word + k}>
                <Letters text={word} delay={k * 120} />
              </span>
            ))}
          </h1>
          <div className="pf-cs-intro">
            <p className="pf-cs-lede pf-rv">{s?.lede ?? p.summary}</p>
            <dl className="pf-cs-meta pf-rv">
              <Meta label="Role">{p.role}</Meta>
              {p.period && <Meta label="Year">{p.period}</Meta>}
              {p.stack && <Meta label="Stack">{p.stack.join(" · ")}</Meta>}
              {p.links && (
                <Meta label="Links">
                  <span className="pf-meta-links">
                    {p.links.map((l) => (
                      <PfLink key={l.href} href={l.href}>
                        {l.href.includes("npmjs.com") && (
                          <img className="pf-npm" src="/portfolio/logos/npm.svg" alt="npm" />
                        )}
                        {l.label} ↗
                      </PfLink>
                    ))}
                  </span>
                </Meta>
              )}
            </dl>
          </div>
        </header>

        {s && (
          <>
            <div className="pf-cs-stage pf-rv" data-tall={stageTall ? "" : undefined}>
              {s.stage.clip ? (
                <Clip src={s.stage.clip} poster={s.stage.pic} cap="70vh" />
              ) : s.stage.frame ? (
                <FramedPrint pic={s.stage.pic} />
              ) : (
                <Frame pic={s.stage.pic} cap="78vh" eager />
              )}
            </div>

            <dl className="pf-cs-facts">
              {s.facts.map((f, k) => (
                <div key={f.k} className="pf-rv" style={{ "--d": k } as CSSProperties}>
                  <dt>{f.k}</dt>
                  <dd>{f.v}</dd>
                </div>
              ))}
            </dl>

            <div className="pf-cs-body">
              {s.blocks.map((b, k) => (
                <BlockView b={b} key={k} />
              ))}
            </div>
          </>
        )}

        <PfLink href={`/portfolio/${next.slug}`} className="pf-cs-next" style={nextTone}>
          <span className="pf-cs-next-eyebrow">Next case study</span>
          <span className="pf-cs-next-title">{next.name}</span>
          <span className="pf-cs-next-sub">{nextStory?.kicker ?? next.tag}</span>
          <span className="pf-cs-next-arrow" aria-hidden>
            →
          </span>
        </PfLink>
      </main>
      <SiteFooter />
    </div>
  );
}
