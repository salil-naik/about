import { useEffect, useRef, useState } from "react";

// The proposal, on the same paper as the story: Option A is a white sheet,
// Option B a black card like the phones, each with a hand-ticked checklist
// in the same order so the two read line by line. Then a marker-drawn
// the hours. Hours are summed from the line items.

const RATE = 45; // USD per hour
const HOURS_PER_WEEK = 33; // ~3 hrs each weekday + 8–10 hrs each weekend day

type Line = { item: string; hrs: number };

const STRATEGY: Line[] = [
  { item: "Review of the current app, analytics and feedback", hrs: 6 },
  { item: "User journeys, navigation and information architecture", hrs: 8 },
  { item: "Engagement plan and new feature concepts", hrs: 6 },
];

const A_DESIGN: Line[] = [
  { item: "Design system: type, colour, components, motion", hrs: 15 },
  { item: "Wireframes for the key flows", hrs: 15 },
  { item: "High-fidelity screens: ~15 key, ~25 simpler", hrs: 60 },
  { item: "App Store and Play Store listing assets", hrs: 5 },
  { item: "Interactive prototype and key animations", hrs: 10 },
  { item: "Developer handoff and design QA", hrs: 8 },
];

const B_DESIGN: Line[] = [
  { item: "Design system", hrs: 15 },
  { item: "Key screen design", hrs: 30 },
  { item: "App Store and Play Store listing assets", hrs: 5 },
];
const B_BUILD: Line[] = [
  { item: "Codebase review and setup", hrs: 8 },
  { item: "Component library in React Native", hrs: 25 },
  { item: "All ~40 screens and navigation", hrs: 60 },
  { item: "Animations and interactions", hrs: 12 },
  { item: "API integration and new features", hrs: 15 },
  { item: "Machine pairing (NFC) and dispensing", hrs: 10 },
];

const total = (...groups: Line[][]) => groups.flat().reduce((a, l) => a + l.hrs, 0);
const A_HRS = total(STRATEGY, A_DESIGN); // 133
const B_HRS = total(STRATEGY, B_DESIGN, B_BUILD); // 200

const A_PRICE = 6000; // ≈ A_HRS × $45, rounded
const B_LIST = B_HRS * RATE; // 9,000 at the full rate
const B_PRICE = B_LIST - 2500; // 6,500: discounted so B is the easy choice

// At ~33 hrs a week: 133 hrs is 4 weeks, 200 hrs is 6 (a few hours of slack each).
const A_WEEKS = 4;
const B_WEEKS = 6;

const usd = (n: number) => "$" + n.toLocaleString("en-US");

// Same order in both cards. [item, in A, in B]
const DELIVERABLES: [string, boolean, boolean][] = [
  ["UX audit of the current app", true, true],
  ["User journeys and navigation", true, true],
  ["Engagement plan and new features", true, true],
  ["Design system", true, true],
  ["Redesign of all ~40 screens, plus new ones", true, true],
  ["App Store and Play Store listing assets", true, true],
  ["Figma files and interactive prototype", true, false],
  ["Developer handoff", true, false],
  ["Built in your React Native app", false, true],
  ["API and machine (NFC) integration", false, true],
  ["Weekly test builds, QA and release", false, true],
];

export function Proposal() {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="dt-pp">
      <header className="dt-pp-head">
        <p className="dt-kicker">05 · The proposal</p>
        <h2>Two ways to work together.</h2>
        <p className="dt-pp-lede">Ballpark figures, built up from the hours further down.</p>
      </header>

      <div ref={ref} className={`dt-pp-cards ${seen ? "is-seen" : ""}`}>
        <article className="dt-pp-card is-a">
          <p className="dt-pp-name">Option A</p>
          <h3>UX strategy + complete design</h3>
          <p className="dt-pp-price">
            <span className="dt-pp-approx">~</span>
            {usd(A_PRICE)}
          </p>
          <p className="dt-pp-facts">
            {A_HRS} hrs · {A_WEEKS} weeks · ${RATE}/hr
          </p>
          <Checklist pick={1} />
        </article>

        <article className="dt-pp-card is-b">
          <p className="dt-pp-name">
            Option B <span className="dt-pp-badge">Save {usd(B_LIST - B_PRICE)}</span>
          </p>
          <h3>Strategy + design + React Native</h3>
          <p className="dt-pp-price">
            <span className="dt-pp-ringed">
              <span className="dt-pp-approx">~</span>
              {usd(B_PRICE)}
              <svg className="dt-pp-ring" viewBox="0 0 220 90" preserveAspectRatio="none" aria-hidden>
                <path
                  pathLength={1}
                  d="M24 44C18 20 80 8 140 10c46 2 72 18 68 38-4 22-62 34-118 32C40 78 6 64 12 42 18 22 64 12 104 12"
                />
              </svg>
            </span>
            <s>{usd(B_LIST)}</s>
          </p>
          <p className="dt-pp-facts">
            {B_HRS} hrs · {B_WEEKS} weeks · ${RATE}/hr
            <span className="dt-pp-eff">Effective ${(B_PRICE / B_HRS).toFixed(2)}/hr after the discount</span>
          </p>
          <Checklist pick={2} />
        </article>

        <div className="dt-pp-scribble" aria-hidden>
          <p>
            Only {usd(B_PRICE - A_PRICE)} more,
            <br />
            and the app ships.
          </p>
          <svg viewBox="0 0 90 70">
            <path pathLength={1} d="M6 10C40 6 70 18 74 54" />
            <path pathLength={1} d="M62 44l12 12 9-15" />
          </svg>
        </div>
      </div>

      <p className="dt-pp-nego">
        <b>Open to negotiation.</b> These are ballpark numbers; if the scope or budget needs to move, let’s talk it
        through.
      </p>

      <section className="dt-pp-section">
        <div className="dt-pp-section-head">
          <h3>Where the hours go</h3>
        </div>
        <div className="dt-pp-hours">
          <Hours title="UX strategy" sub="Both options" lines={STRATEGY} />
          <Hours title="Design" sub="Option A" lines={A_DESIGN}>
            <p className="dt-pp-per">≈ 2.5–3 hrs per screen</p>
          </Hours>
          <Hours title="Design + React Native" sub="Option B" lines={[...B_DESIGN, ...B_BUILD]} />
        </div>
        <p className="dt-pp-fine">
          Timelines assume about {HOURS_PER_WEEK} hrs a week and feedback from your team within two working days. Option B covers the existing APIs, 2–3 new features agreed in
          discovery, and two rounds of revisions; anything beyond that is billed at {usd(RATE)}/hr.
        </p>
      </section>

      <footer className="dt-pp-foot">
        <span>Prepared for Posipher by Salil Naik</span>
        <span>December 2026</span>
      </footer>
    </div>
  );
}

// Hand-drawn tick and cross, so the lists read like a marked-up page.
function Tick() {
  return (
    <svg className="dt-pp-tick" viewBox="0 0 24 24" aria-label="Included">
      <path pathLength={1} d="M3.5 12.8c2 1.6 3.6 3.3 5.2 5.4C11.6 12.6 15.4 8.2 20.5 4.6" />
    </svg>
  );
}
function Cross() {
  return (
    <svg className="dt-pp-cross" viewBox="0 0 24 24" aria-label="Not included">
      <path d="M6.5 6.8c3.8 3.4 7.6 7.2 11 10.8M17.2 6.4c-3.6 3.8-7.2 7.6-10.8 11.2" />
    </svg>
  );
}

function Checklist({ pick }: { pick: 1 | 2 }) {
  return (
    <ul className="dt-pp-list">
      {DELIVERABLES.map((d, i) => {
        const on = d[pick];
        return (
          <li key={d[0]} className={on ? "is-on" : "is-off"} style={{ ["--i" as string]: i }}>
            {on ? <Tick /> : <Cross />}
            <span>{d[0]}</span>
          </li>
        );
      })}
    </ul>
  );
}

function Hours({ title, sub, lines, children }: { title: string; sub: string; lines: Line[]; children?: React.ReactNode }) {
  return (
    <div className="dt-pp-hcol">
      <p className="dt-pp-hsub">{sub}</p>
      <h4>
        {title} <b>{total(lines)} hrs</b>
      </h4>
      <ul>
        {lines.map((l) => (
          <li key={l.item}>
            <span>{l.item}</span>
            <span>{l.hrs}</span>
          </li>
        ))}
      </ul>
      {children}
    </div>
  );
}
