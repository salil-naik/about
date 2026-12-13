// The part of the page that answers Posipher's questions one by one.
// All totals are computed from the line items so the numbers never drift apart.

const RATE = 45; // USD per hour
const HOURS_PER_WEEK = 40;

type Line = { item: string; lo: number; hi: number };

const STRATEGY: Line[] = [
  { item: "Review of the current app, analytics and user feedback", lo: 8, hi: 12 },
  { item: "User journeys, information architecture and navigation", lo: 8, hi: 14 },
  { item: "Engagement and retention plan, new feature concepts", lo: 10, hi: 16 },
  { item: "Workshops with your team, prioritised roadmap", lo: 4, hi: 8 },
];

const DESIGN: Line[] = [
  { item: "Design system: type, colour, components, motion rules", lo: 24, hi: 32 },
  { item: "Wireframes for every flow", lo: 25, hi: 35 },
  { item: "High-fidelity Figma screens (~40 existing + ~10–15 new)", lo: 80, hi: 120 },
  { item: "Interactive prototype and key animations", lo: 16, hi: 28 },
  { item: "Developer handoff, specs and design QA", lo: 15, hi: 25 },
];

const DEV: Line[] = [
  { item: "Codebase review, setup and architecture plan", lo: 16, hi: 24 },
  { item: "Component library in React Native", lo: 50, hi: 80 },
  { item: "Screens and navigation flows, including QA", lo: 150, hi: 250 },
  { item: "Animations and interactions", lo: 40, hi: 70 },
  { item: "Integration with existing and new backend APIs", lo: 40, hi: 64 },
  { item: "Machine pairing (NFC / QR) and dispensing flow", lo: 24, hi: 32 },
];

const sum = (lines: Line[]) => ({
  lo: lines.reduce((a, l) => a + l.lo, 0),
  hi: lines.reduce((a, l) => a + l.hi, 0),
});
const S = sum(STRATEGY);
const D = sum(DESIGN);
const R = sum(DEV);
const A = { lo: S.lo + D.lo, hi: S.hi + D.hi };
const B = { lo: A.lo + R.lo, hi: A.hi + R.hi };

const usd = (n: number) => "$" + n.toLocaleString("en-US");
const hrs = (r: { lo: number; hi: number }) => `${r.lo}–${r.hi} hrs`;
const cost = (r: { lo: number; hi: number }) => `${usd(r.lo * RATE)}–${usd(r.hi * RATE)}`;
const weeks = (r: { lo: number; hi: number }) =>
  `${Math.round(r.lo / HOURS_PER_WEEK)}–${Math.ceil(r.hi / HOURS_PER_WEEK)} weeks`;

const IDEAS = [
  ["Feel-check after a drink", "A nudge two hours later: “How's your focus now?” It closes the loop and trains the recommendations."],
  ["Goals, not just scores", "“Sleep better” or “Sharper afternoons” gives every drink and insight a purpose."],
  ["Weekly recap", "A short, shareable story of the week: what you drank, what changed, what's next."],
  ["Kind streaks", "Streak freezes and rest days, so missing one day never resets the habit."],
  ["Machine status and pre-order", "See if the nearest machine is free, build your drink on the way, tap to pour."],
  ["Team challenges", "For office deployments: team streaks and wellness weeks that turn one user into a floor."],
];

export function Proposal() {
  return (
    <div className="dt-prop">
      <header className="dt-prop-head">
        <p className="dt-num">The proposal</p>
        <h2>
          Your questions, <em>answered.</em>
        </h2>
        <p className="dt-lede">
          Ballpark estimates at <b>{usd(RATE)}/hour</b>, based on similar projects. They will firm up after a short
          discovery phase and a look at the existing React Native codebase.
        </p>
        <div className="dt-summary">
          <div>
            <span>Option A · Strategy + design</span>
            <b>{cost(A)}</b>
            <span>{hrs(A)} · {weeks(A)}</span>
          </div>
          <div>
            <span>Option B · Strategy + design + React Native</span>
            <b>{cost(B)}</b>
            <span>{hrs(B)} · {weeks(B)}</span>
          </div>
        </div>
      </header>

      <Area
        n="1"
        title="UX strategy & user engagement"
        intro="I start by understanding why people open the app, why they stop, and what the machine experience feels like in real life. The output is a plan you can act on, not just a deck."
        lines={STRATEGY}
        deliverables={[
          "UX audit of the current app with prioritised issues",
          "New user journeys and navigation map",
          "Engagement and retention plan with success metrics",
          "New feature concepts, sized and prioritised with your team",
        ]}
      >
        <p className="dt-label">A few engagement ideas to start from</p>
        <div className="dt-ideas">
          {IDEAS.map(([t, d]) => (
            <div key={t}>
              <b>{t}</b>
              <p>{d}</p>
            </div>
          ))}
        </div>
      </Area>

      <Area
        n="2"
        title="Complete UI/UX design"
        intro="Every one of the ~40 screens is redesigned, plus the new screens that come out of discovery. Wireframes first to agree on structure, then high-fidelity Figma with all states, a clickable prototype, and a handoff your developers can build from without guessing."
        lines={DESIGN}
        deliverables={[
          "Wireframes for every flow",
          "High-fidelity Figma screens with empty, loading and error states",
          "Design system and component library in Figma",
          "Interactive prototype with key animations",
          "Developer handoff: specs, assets and design QA during build",
        ]}
      >
        <div className="dt-callout">
          <p className="dt-label">How many hours per screen?</p>
          <p>
            About <b>3–5 hours per screen</b> on average, all-in: design system, wireframe, high-fidelity, states,
            prototype and handoff. It varies a lot by screen. A key screen like Today or dispensing takes 8–12 hours;
            a simple one like settings takes 1–2. That is why I estimate by flow, not by a flat per-screen rate.
          </p>
        </div>
      </Area>

      <Area
        n="3"
        title="React Native development"
        intro="I implement the approved designs in your existing React Native app, starting with the flows that matter most, so you can test with real users early. Your backend team builds the APIs; I integrate them and agree on the contracts with them up front."
        lines={DEV}
        deliverables={[
          "Redesigned screens and navigation in the existing app",
          "Reusable component library matching the Figma system",
          "New features, interactions and animations",
          "Integration with existing and new APIs, including machine pairing",
          "Weekly test builds through TestFlight and Play internal testing",
        ]}
        note="The development estimate is the least certain. It depends on the state of the current codebase and the machine integration, which I'd review in the first week."
      />

      <section className="dt-prop-section">
        <p className="dt-num">Options</p>
        <h3 className="dt-h3">Two ways to work together</h3>
        <div className="dt-options">
          <Option
            name="Option A"
            title="UX strategy + complete design"
            range={A}
            parts={[
              ["UX strategy", S],
              ["UI/UX design", D],
            ]}
            plan={[
              ["Discovery and UX strategy", "Weeks 1–2"],
              ["Wireframes and design system", "Weeks 2–4"],
              ["High-fidelity design, prototype, handoff", "Weeks 4–8"],
            ]}
          />
          <Option
            name="Option B"
            title="Strategy + design + React Native"
            range={B}
            featured
            parts={[
              ["UX strategy", S],
              ["UI/UX design", D],
              ["React Native", R],
            ]}
            plan={[
              ["Discovery, UX strategy, codebase review", "Weeks 1–2"],
              ["Design, flow by flow", "Weeks 2–8"],
              ["Build starts on approved flows", "Weeks 5–19"],
              ["Polish, QA and release support", "Weeks 19–21"],
            ]}
          />
        </div>
        <p className="dt-fine">
          Timelines assume one dedicated person at about {HOURS_PER_WEEK} hours a week, and feedback from your team
          within two working days. In Option B, development starts as soon as the first flows are approved, so design
          and build overlap.
        </p>
      </section>

      <section className="dt-prop-section dt-two">
        <div>
          <p className="dt-num">How we start</p>
          <h3 className="dt-h3">A paid discovery first</h3>
          <p className="dt-body">
            Rather than commit to a fixed number now, we start with the UX strategy phase:{" "}
            <b>
              {hrs(S)}, {cost(S)}, about two weeks
            </b>
            . You get the audit, the new journeys and the engagement plan, and I review the codebase. Then I send a
            firm quote for design and development, and you decide with real information.
          </p>
          <p className="dt-label">How I work</p>
          <ul className="dt-notes dt-notes-good">
            <li>Weekly demos and a short written update every Friday.</li>
            <li>Work in progress shared in Figma and test builds, not just at milestones.</li>
            <li>Based in Dubai: full overlap with India, and afternoons with Ireland.</li>
          </ul>
        </div>
        <div>
          <p className="dt-num">To get going</p>
          <h3 className="dt-h3">What I'd need from you</h3>
          <ul className="dt-notes">
            <li>Access to the current app, its codebase and any analytics.</li>
            <li>API documentation and a contact on the backend team.</li>
            <li>How the machine pairing and dispensing work (NFC, QR, states).</li>
            <li>Brand assets, and any user feedback or support tickets.</li>
          </ul>
          <p className="dt-label">Not included</p>
          <ul className="dt-notes">
            <li>Backend and API development (your team).</li>
            <li>Illustration, photography and recruiting users for research.</li>
          </ul>
        </div>
      </section>

      <footer className="dt-prop-foot">
        <p>Prepared for Posipher by Salil Naik · December 2026</p>
      </footer>
    </div>
  );
}

function Area({
  n,
  title,
  intro,
  lines,
  deliverables,
  note,
  children,
}: {
  n: string;
  title: string;
  intro: string;
  lines: Line[];
  deliverables: string[];
  note?: string;
  children?: React.ReactNode;
}) {
  const t = sum(lines);
  return (
    <section className="dt-prop-section">
      <p className="dt-num">Area {n}</p>
      <div className="dt-area">
        <div>
          <h3 className="dt-h3">{title}</h3>
          <p className="dt-body">{intro}</p>
          <p className="dt-label">You get</p>
          <ul className="dt-notes dt-notes-good">
            {deliverables.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>
        <div className="dt-table">
          {lines.map((l) => (
            <div key={l.item} className="dt-row">
              <span>{l.item}</span>
              <span>
                {l.lo}–{l.hi}
              </span>
            </div>
          ))}
          <div className="dt-row dt-row-total">
            <span>Estimated total</span>
            <span>{hrs(t)}</span>
          </div>
          <div className="dt-row dt-row-cost">
            <span>At {usd(RATE)}/hour</span>
            <span>{cost(t)}</span>
          </div>
          {note && <p className="dt-fine">{note}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

function Option({
  name,
  title,
  range,
  parts,
  plan,
  featured,
}: {
  name: string;
  title: string;
  range: { lo: number; hi: number };
  parts: [string, { lo: number; hi: number }][];
  plan: [string, string][];
  featured?: boolean;
}) {
  return (
    <div className={`dt-option ${featured ? "is-featured" : ""}`}>
      <p className="dt-option-name">{name}</p>
      <h4>{title}</h4>
      <p className="dt-option-cost">{cost(range)}</p>
      <p className="dt-option-meta">
        {hrs(range)} · {weeks(range)}
      </p>
      <div className="dt-option-parts">
        {parts.map(([label, r]) => (
          <div key={label}>
            <span>{label}</span>
            <span>{hrs(r)}</span>
          </div>
        ))}
      </div>
      <p className="dt-label">Timeline</p>
      <div className="dt-option-parts">
        {plan.map(([label, w]) => (
          <div key={label}>
            <span>{label}</span>
            <span>{w}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
