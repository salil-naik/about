import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Phone } from "./Phone";
import { Proposal } from "./Proposal";
import { Today } from "./screens/Today";
import "./drinkthis.css";

const FONTS =
  "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Instrument+Serif:ital@0;1&display=swap";

function useHiddenPage() {
  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    const font = document.createElement("link");
    font.rel = "stylesheet";
    font.href = FONTS;
    document.head.append(meta, font);
    return () => {
      meta.remove();
      font.remove();
    };
  }, []);
}

export default function DrinkThis() {
  useHiddenPage();
  const [run, setRun] = useState(0);

  return (
    <div className="dt-page">
      <header className="dt-topbar">
        <span>Salil Naik</span>
        <span className="dt-topbar-for">Proposal for Posipher · DrinkThis</span>
      </header>

      <div className="dt-layout">
        <div className="dt-copy">
          <section className="dt-hero">
            <p className="dt-kicker">UX strategy · Redesign · React Native</p>
            <h1>
              From a dashboard you check <em>to a drink you look forward to.</em>
            </h1>
            <p className="dt-lede">
              DrinkThis already knows how you slept, how calm you are and how focused you feel. The redesign makes
              that knowledge visible, so every check-in visibly changes your drink, and every drink visibly changes
              how you feel. That loop is what brings people back.
            </p>
          </section>

          <section className="dt-section">
            <p className="dt-num">01 · Home</p>
            <h2>Today, not a dashboard</h2>
            <div className="dt-before">
              <img src="/drinkthis/before-home.jpg" alt="Current DrinkThis home screen" />
              <div>
                <p className="dt-label">Today</p>
                <ul className="dt-notes">
                  <li>No clear next step. The main action is an unlabeled “D”.</li>
                  <li>Missed days show as red crosses, which reads as a penalty.</li>
                  <li>Days without a check-in are plotted as 0, so the chart looks like a crash.</li>
                  <li>Nothing connects your scores to what's in your drink.</li>
                </ul>
              </div>
            </div>
            <p className="dt-label">Redesign</p>
            <ul className="dt-notes dt-notes-good">
              <li><b>One job per visit:</b> check in, then get today's drink. Everything else is secondary.</li>
              <li><b>Check in once a day, and only once.</b> A bottom sheet greets you on the first open of the day: four quick taps, no separate screens, no Calibration tab. The drink is re-tuned the moment you finish.</li>
              <li><b>The screen takes on the colour of today’s drink.</b> Mango mornings glow amber, raspberry ones pink. When your check-in changes the drink, the whole screen changes with it.</li>
              <li><b>Today's drink, with a reason.</b> “Sleep was 2/5, so we left out the Energy booster” makes personalisation tangible, using only the flavours and boosters DrinkThis already pours.</li>
              <li><b>A week you can see.</b> Each day you had a drink gets a green tick, so the streak reads at a glance. Missed days are simply empty, never a red cross.</li>
              <li><b>One insight instead of four lines.</b> Gaps stay gaps, and the takeaway is written in words.</li>
              <li><b>A floating dock with Order on its own.</b> Four places to go in one capsule, and ordering as the brand’s green D beside it, now labelled, because it’s an action, not a place. Machine status only appears when something is wrong.</li>
            </ul>
          </section>
        </div>

        <aside className="dt-stage">
          <div className="dt-stage-sticky">
            <Phone
              side={
                <button
                  className="dt-replay"
                  onClick={() => setRun((n) => n + 1)}
                  aria-label="Replay the morning check-in"
                  data-tip="Replay morning check-in"
                >
                  <RotateCcw size={16} strokeWidth={2.2} />
                </button>
              }
            >
              <Today key={run} />
            </Phone>
          </div>
        </aside>
      </div>

      <Proposal />
    </div>
  );
}
