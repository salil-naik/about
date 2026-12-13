import { useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  Flame,
  House,
  MapPin,
  SlidersHorizontal,
  Sparkles,
  User,
} from "lucide-react";
import { StatusBar } from "../Phone";
import { Fruit } from "../Fruit";
import { Glass } from "../Glass";
import { Rings } from "./Rings";
import { ACCENT, DEFAULT_RECIPE, LIQUID, METRICS, recipeFor, type Answers, type Recipe } from "../data";
import { CheckInSheet } from "./CheckInSheet";

// Mon 8 – Sun 14 Dec. Today is Saturday 13; Sunday hasn't happened yet.
type Day = { d: string; n: number; had?: Recipe["base"]; today?: true; future?: true };
const WEEK: Day[] = [
  { d: "M", n: 8 },
  { d: "T", n: 9, had: "Mango" },
  { d: "W", n: 10, had: "Apple" },
  { d: "T", n: 11, had: "Raspberry" },
  { d: "F", n: 12, had: "Pineapple" },
  { d: "S", n: 13, today: true },
  { d: "S", n: 14, future: true },
];

// Machine status only earns a line when something is wrong.
const MACHINE = { online: true, where: "3rd floor kitchen" };

// Answers the landing-page story fills in for you. Calm is lowest, so the
// drink stays Calm Focus and the notes around the phone still line up.
export const DEMO_ANSWERS: Answers = { sleep: 4, calm: 2, energy: 3, focus: 4 };

// demo: driven by the landing-page story instead of by taps.
//   "idle"    yesterday's drink, sheet closed
//   "checkin" the sheet is open and fills itself in
//   "tuned"   the sheet has closed and today's drink is tuned
// base: swap the flavour base (from the landing page's fruit picker). The drink
// and its boosters stay the same; the glass, fruit and colours follow the base.
type Props = {
  onOrder?: () => void;
  onEdit?: () => void;
  autoCheckIn?: boolean;
  demo?: "idle" | "checkin" | "tuned";
  base?: Recipe["base"];
  demoFilled?: number; // how many check-in answers the story has tapped in so far
};

export function Today({ onOrder, onEdit, autoCheckIn = true, demo, base, demoFilled }: Props) {
  const [answers, setAnswers] = useState<Answers | null>(null);
  const [sheet, setSheet] = useState(false);
  const [tuned, setTuned] = useState(0);
  const [why, setWhy] = useState(false);
  const tunedRecipe = answers ? recipeFor(answers) : DEFAULT_RECIPE;
  const recipe = base ? { ...tunedRecipe, base, liquid: [...LIQUID[base]] as [string, string] } : tunedRecipe;
  // Yesterday's scores line up with the default drink: Calm was the low one.
  const scores = answers ? METRICS.map((m) => answers[m.key]) : [4, 2, 3, 4];

  // The check-in greets you when you open the app in the morning.
  useEffect(() => {
    if (!autoCheckIn) return;
    const t = setTimeout(() => setSheet(true), 700);
    return () => clearTimeout(t);
  }, [autoCheckIn]);

  useEffect(() => {
    if (!demo) return;
    if (demo === "idle") {
      setSheet(false);
      setAnswers(null);
    } else if (demo === "checkin") {
      setSheet(true);
    } else {
      // The story's tuned drink is the same Mango as before, so nothing re-pours:
      // only the eyebrow and the check-in label change. No remount, no replayed animation.
      setSheet(false);
      setAnswers(DEMO_ANSWERS);
    }
  }, [demo]);

  const submit = (a: Answers) => {
    setAnswers(a);
    setSheet(false);
    setTimeout(() => setTuned((n) => n + 1), 250);
  };

  return (
    <div
      className="dt-app"
      style={{ ["--acc" as string]: ACCENT[recipe.base].acc, ["--acc2" as string]: ACCENT[recipe.base].acc2 }}
    >
      <div className="dt-atmos" aria-hidden>
        <div className="dt-atmos-glow" />
        <div className="dt-grain" />
      </div>
      <StatusBar />
      <div className="dt-scroll">
        <header className="dt-today-head">
          <div>
            <p className="dt-muted">Saturday, 13 Dec</p>
            <h1 className="dt-h1">Morning, Salil</h1>
          </div>
          <img className="dt-avatar" src="/drinkthis/avatar.jpg" alt="Salil" width={36} height={36} />
        </header>

        <section className={`dt-drink-card ${tuned ? "is-tuned" : ""}`}>
          <div className="dt-drink-top">
            <div>
              {/* Keyed by its text, so only the eyebrow fades when it changes. */}
              <p key={answers ? "tuned" : "today"} className="dt-eyebrow dt-fade">
                {answers ? "Tuned to this morning" : "Today's drink"}
              </p>
              {/* A real check-in replays the name's entrance; the story's demo doesn't. */}
              <h2 key={`${recipe.name}-${tuned}`} className="dt-drink-name">{recipe.name}</h2>
              <p className="dt-drink-meta">{recipe.base} · 330 ml</p>
            </div>
            <div className="dt-hero-art">
              <Glass key={recipe.base} base={recipe.base} size={118} />
              <Fruit base={recipe.base} size={58} />
            </div>
          </div>

          <div className="dt-drink-links">
            <button className={`dt-link ${why ? "is-open" : ""}`} onClick={() => setWhy((v) => !v)} aria-expanded={why}>
              <Sparkles size={14} strokeWidth={2.2} /> Why this drink?
              <ChevronDown size={14} strokeWidth={2.4} className="dt-link-chev" />
            </button>
            <button className="dt-link" onClick={onEdit ?? onOrder} aria-label="Customise this drink">
              <SlidersHorizontal size={14} strokeWidth={2.2} /> Customise
            </button>
          </div>

          <div className={`dt-why ${why ? "is-open" : ""}`}>
            <div className="dt-why-inner">
              <p className="dt-why-text">
                {answers ? (
                  recipe.reason(answers)
                ) : (
                  <>
                    Based on <b>yesterday's check-in</b>. Tomorrow morning's will tune the next one.
                  </>
                )}
              </p>
              <ul className="dt-chips">
                {recipe.boosters.map((b) => (
                  <li key={b.name}>
                    <i style={{ background: b.color }} />
                    <span title={b.detail}>{b.name}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <button className="dt-cta" onClick={onOrder}>
            Get this drink
            <span className="dt-cta-arrow">
              <ArrowRight size={16} strokeWidth={2.6} />
            </span>
          </button>
          {!MACHINE.online && (
            <p className="dt-machine is-offline">
              <MapPin size={13} /> Machine on {MACHINE.where} is offline
            </p>
          )}
        </section>

        <section className="dt-card">
          <div className="dt-card-head">
            <h3>This week</h3>
            <span className="dt-streak">
              <Flame size={13} strokeWidth={2.5} />4 days
            </span>
          </div>
          <div className="dt-week">
            {WEEK.map((w) => {
              const label = w.had ? `${w.d} ${w.n}: ${w.had}` : w.today ? `${w.d} ${w.n}: today, ${recipe.base} planned` : `${w.d} ${w.n}`;
              return (
                <div
                  key={w.n}
                  className={`dt-day ${w.today ? "is-today" : ""} ${w.future ? "is-future" : ""}`}
                  aria-label={label}
                  title={w.had ?? (w.today ? `${recipe.base}, not had yet` : undefined)}
                >
                  <span className="dt-day-letter">{w.d}</span>
                  <span className="dt-day-num">{w.n}</span>
                  {w.had ? (
                    <span className="dt-token is-done">
                      <Check size={13} strokeWidth={3.4} />
                    </span>
                  ) : w.today ? (
                    <span className="dt-token is-planned" />
                  ) : w.future ? (
                    <span className="dt-token is-blank" />
                  ) : (
                    <span className="dt-token is-missed" />
                  )}
                </div>
              );
            })}
          </div>
          <p className="dt-week-note">
            Today's drink makes it <b>5</b>. Your best is 9.
          </p>
        </section>

        <section className="dt-card dt-checkin">
          <div className="dt-card-head">
            <h3>{answers ? "Today's check-in" : "Yesterday's check-in"}</h3>
            <span className="dt-muted">vs your week</span>
          </div>
          <Rings key={tuned} scores={scores} label="" />
        </section>
        <div style={{ height: 120 }} />
      </div>
      <div className="dt-dock-fade" aria-hidden />
      <TabBar active="today" onOrder={onOrder} />
      <CheckInSheet open={sheet} onClose={() => setSheet(false)} onSubmit={submit} autofill={demo === "checkin" ? DEMO_ANSWERS : undefined}
        filled={demo === "checkin" ? demoFilled : undefined} />
    </div>
  );
}

// Floating dock: four places in one capsule, and Order on its own beside it,
// because ordering is an action, not a place. It keeps the brand's green D.
export function TabBar({ active, onOrder }: { active: string; onOrder?: () => void }) {
  const tab = (key: string, label: string, Icon: typeof House) => (
    <span className={`dt-tab ${active === key ? "is-active" : ""}`}>
      <Icon size={20} strokeWidth={active === key ? 2.3 : 1.9} />
      {label}
    </span>
  );
  return (
    <nav className="dt-dock">
      <div className="dt-dock-tabs">
        {tab("today", "Today", House)}
        {tab("insights", "Insights", Activity)}
        {tab("history", "History", Clock)}
        {tab("me", "Me", User)}
      </div>
      <button className="dt-dock-order" onClick={onOrder} aria-label="Order a drink">
        <DMark size={22} />
        <span>Order</span>
      </button>
    </nav>
  );
}

// The D from the DrinkThis logo: a heavy D whose stem has a rounded top-left
// corner and a square foot, with a tall, narrow counter.
function DMark({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path
        fillRule="evenodd"
        d="M3 22V6.2A4.2 4.2 0 0 1 7.2 2H12a10 10 0 0 1 0 20H3Zm6.2-14.6v9.2H12a4.6 4.6 0 0 0 0-9.2H9.2Z"
        fill="currentColor"
      />
    </svg>
  );
}
