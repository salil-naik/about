import { useRef, type CSSProperties } from "react";
import { Cover } from "./covers";
import { studies, type Project } from "./data";
import { Letters, SiteFooter, Topbar } from "./Chrome";
import { useKinetic, useReveal } from "./hooks";
import { PfLink } from "./nav";

const pad = (n: number) => String(n).padStart(2, "0");

function Meta({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="pf-meta-cell">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export default function CaseStudy({ p }: { p: Project }) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useKinetic(titleRef, 300);
  useReveal();

  const i = studies.findIndex((x) => x.slug === p.slug);
  const next = studies[(i + 1) % studies.length];
  const theme = { "--bg": p.bg, "--fg": p.fg } as CSSProperties;
  const nextTheme = { "--bg": next.bg, "--fg": next.fg } as CSSProperties;

  return (
    <div className="pf-page" style={theme}>
      <Topbar home={false} />
      <main>
        <header className="pf-cs-hero">
          <p className="pf-eyebrow">
            Case study · {pad(i + 1)} / {pad(studies.length)}
          </p>
          <h1 className="pf-cs-title" ref={titleRef} aria-label={p.name}>
            {p.name.split(" ").map((word, k) => (
              <span className="pf-line pf-rvl" key={word + k}>
                <Letters text={word} delay={k * 140} />
              </span>
            ))}
          </h1>
          <p className="pf-cs-lede pf-rv">{p.summary}</p>
        </header>

        <div className="pf-stage pf-rv">
          <Cover p={p} invert />
        </div>

        <dl className="pf-metas pf-rv">
          <Meta label="Role">{p.role}</Meta>
          {p.period && <Meta label="Period">{p.period}</Meta>}
          {p.stack && <Meta label="Stack">{p.stack.join(" · ")}</Meta>}
          {p.links && (
            <Meta label="Visit">
              <span className="pf-meta-links">
                {p.links.map((l) => (
                  <PfLink key={l.href} href={l.href}>
                    {l.label} ↗
                  </PfLink>
                ))}
              </span>
            </Meta>
          )}
        </dl>

        {p.points && (
          <section className="pf-points">
            <h2 className="pf-sec-label pf-rv">Highlights</h2>
            <ol>
              {p.points.map((t, k) => (
                <li className="pf-pt pf-rv" key={t}>
                  <span>{pad(k + 1)}</span>
                  <p>{t}</p>
                </li>
              ))}
            </ol>
          </section>
        )}

        {p.gallery && (
          <section className="pf-gallery">
            <h2 className="pf-sec-label pf-rv">Stills</h2>
            {p.gallery.map((g) => (
              <figure className="pf-fig pf-rv" key={g.src}>
                <img src={g.src} alt={g.alt} width={g.w} height={g.h} loading="lazy" />
                {g.caption && <figcaption>{g.caption}</figcaption>}
              </figure>
            ))}
          </section>
        )}

        <PfLink href={`/portfolio/${next.slug}`} className="pf-next" style={nextTheme}>
          <span className="pf-eyebrow">Next project</span>
          <span className="pf-next-title">{next.name}</span>
          <span className="pf-next-arrow" aria-hidden>
            →
          </span>
          <Cover p={next} className="pf-next-cv" />
        </PfLink>
      </main>
      <SiteFooter />
    </div>
  );
}
