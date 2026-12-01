import { useEffect, useRef, useState } from "react";
import { useDubaiTime } from "./Chrome";
import { Shot } from "./covers";
import { featured } from "./data";
import { PfLink } from "./nav";

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * "Now building" stamp: a slowly turning ring of text. Hovering it (or focusing it) opens a card
 * with the lead project's clip; on touch it is simply a link to that project's page. The clip
 * only plays while the card is open, and never with reduced motion.
 */
function NowStamp() {
  const p = featured[0];
  const m = p.media?.[0];
  const card = useRef<HTMLSpanElement>(null);
  const ring = `Now building · ${p.name} · `.toUpperCase();

  const play = (on: boolean) => {
    const v = card.current?.querySelector("video");
    if (!v) return;
    if (on && !calm()) v.play().catch(() => {});
    else v.pause();
  };

  return (
    <PfLink
      href={`/portfolio/${p.slug}`}
      className="pf-stamp"
      aria-label={`Now building: ${p.name}`}
      onMouseEnter={() => play(true)}
      onMouseLeave={() => play(false)}
      onFocus={() => play(true)}
      onBlur={() => play(false)}
    >
      <svg className="pf-stamp-ring" viewBox="0 0 120 120" aria-hidden>
        <defs>
          <path id="pf-stamp-path" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
        </defs>
        <text>
          <textPath href="#pf-stamp-path" textLength="288" lengthAdjust="spacing">
            {ring}
          </textPath>
        </text>
      </svg>
      <span className="pf-stamp-core" aria-hidden>
        <span className="pf-stamp-dot" style={{ background: p.bg }} />
        <b>↗</b>
      </span>
      {m ? (
        <span ref={card} className="pf-stamp-card" aria-hidden>
          <span className="pf-stamp-tile" style={{ background: p.tone }}>
            <Shot m={m} video />
          </span>
          <span className="pf-stamp-cap">
            <span>{p.name}</span>
            <span>{p.tag}</span>
          </span>
        </span>
      ) : null}
    </PfLink>
  );
}

export function Hero() {
  const [ready, setReady] = useState(false);
  const time = useDubaiTime();

  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <section className={`pf-hero${ready ? " is-ready" : ""}`}>
      <div className="pf-hero-top">
        <p className="pf-hero-role">
          <span>Product engineer</span>
          <span>&amp; creative developer</span>
        </p>
      </div>

      <NowStamp />

      <h1 className="pf-h">
        <span className="pf-sr">Salil Naik, product engineer and creative developer. I love building things worth building.</span>
        <span className="pf-hl" aria-hidden>
          <span>I love building things</span>
        </span>
        <span className="pf-hl pf-hl-b" aria-hidden>
          <span>
            <em>worth building.</em>
          </span>
        </span>
      </h1>

      <dl className="pf-hero-meta">
        <div>
          <dt>Now</dt>
          <dd>Lead frontend at Socket, shaping Bungee Exchange.</dd>
        </div>
        <div>
          <dt>Based</dt>
          <dd>
            Dubai, by way of Goa · <span className="pf-tnum">{time}</span>
          </dd>
        </div>
        <div className="pf-hero-scroll">
          <dt>Index</dt>
          <dd>
            <a href="#work">
              Selected work <b aria-hidden>↓</b>
            </a>
          </dd>
        </div>
      </dl>
    </section>
  );
}
