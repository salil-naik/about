import { useEffect, useState } from "react";
import { ArrowDown, ArrowRight, Lock } from "lucide-react";
import { Proposal } from "./Proposal";
import { Ideas } from "./Ideas";
import { Story, STORY_BEATS, STORY_STOPS, storyTop } from "./Story";
import "./drinkthis.css";

const FONTS =
  "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Caveat:wght@500;700&family=Instrument+Serif:ital@0;1&display=swap";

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

type Access = "full" | "preview";

function DrinkThisPage({ access }: { access: Access }) {
  useHiddenPage();
  const showProposal = access === "full";

  return (
    <div className="dt-page">
      <header className="dt-topbar">
        <a className="dt-by" href="/">
          <img src="/drinkthis/avatar.jpg" alt="" />
          <span>
            <b>Salil Naik</b>
            <small>Product design proposal</small>
          </span>
        </a>
        <div className="dt-for">
          <span className="dt-for-label">Prepared for</span>
          <span className="dt-for-chip">
            <span className="dt-for-d" aria-hidden>D</span>
            DrinkThis <i>by Posipher</i>
          </span>
          <span className="dt-for-date">Dec 2026</span>
        </div>
        {showProposal && (
          <button className="dt-jump" onClick={() => document.querySelector(".dt-prop-band")?.scrollIntoView({ behavior: "smooth" })}>
            Skip to the proposal
            <ArrowDown size={14} strokeWidth={2.4} />
          </button>
        )}
      </header>

      <Story />
      <Ideas showSignoff={showProposal} />

      {showProposal && (
        <div className="dt-prop-band">
          <Proposal />
        </div>
      )}
      <Rail showProposal={showProposal} />
    </div>
  );
}

/** A slim chapter rail on the left: where you are, and a click to jump. */
function Rail({ showProposal }: { showProposal: boolean }) {
  // t -2: the ideas section, t -1: the proposal (both are found by selector, not by story position)
  const stops = [...STORY_STOPS, { label: "More ideas", t: -2 }, ...(showProposal ? [{ label: "The proposal", t: -1 }] : [])];
  const [at, setAt] = useState(0);
  const [fill, setFill] = useState(0);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    let raf = 0;
    const frame = () => {
      raf = 0;
      const story = document.querySelector<HTMLElement>(".dt-story");
      const band = document.querySelector<HTMLElement>(".dt-prop-band");
      if (!story) return;
      const r = story.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const t = span > 0 ? Math.max(0, Math.min(1, -r.top / span)) * STORY_BEATS : 0;
      const inProp = !!band && band.getBoundingClientRect().top < window.innerHeight * 0.5;
      const ideas = document.querySelector<HTMLElement>(".dt-more");
      const inIdeas = !inProp && !!ideas && ideas.getBoundingClientRect().top < window.innerHeight * 0.5;
      setDark(inProp);
      let i = 0;
      STORY_STOPS.forEach((s, k) => {
        if (t >= s.t - 0.05) i = k;
      });
      const ideasStop = showProposal ? stops.length - 2 : stops.length - 1;
      setAt(inProp ? stops.length - 1 : inIdeas ? ideasStop : i);
      // Fill the rail through the story, then the ideas and optional proposal.
      const seg = 1 / (stops.length - 1);
      const next = STORY_STOPS[i + 1]?.t ?? STORY_BEATS;
      const within = Math.max(0, Math.min(1, (t - STORY_STOPS[i].t) / (next - STORY_STOPS[i].t)));
      setFill(inProp ? 1 : inIdeas ? seg * ideasStop : Math.min(1, seg * (i + within)));
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    frame();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, [showProposal]);

  const go = (t: number) => {
    if (t < 0) {
      document.querySelector(t === -2 ? ".dt-more" : ".dt-prop-band")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    const story = document.querySelector<HTMLElement>(".dt-story");
    if (story) window.scrollTo({ top: storyTop(story, t), behavior: "smooth" });
  };

  return (
    <nav className={`dt-rail ${dark ? "is-dark" : ""}`} aria-label="Chapters">
      <span className="dt-rail-track" aria-hidden>
        <span className="dt-rail-fill" style={{ transform: `scaleY(${fill})` }} />
      </span>
      {stops.map((s, i) => (
        <button
          key={s.label}
          className={`dt-rail-stop ${i === at ? "is-at" : ""} ${i < at ? "is-past" : ""}`}
          style={{ top: `${(i / (stops.length - 1)) * 100}%` }}
          onClick={() => go(s.t)}
          aria-current={i === at ? "step" : undefined}
        >
          <span className="dt-rail-dot" />
          <span className="dt-rail-label">{s.label}</span>
        </button>
      ))}
    </nav>
  );
}

// Light client-side gate (SHA-256 of the password, remembered for the browser session).
const FULL_PASS_HASH = "8ba36ede1aa545ad0134565edcd06b59293e6ecc8e86eccffab5f6ee4ef90f23";
const PREVIEW_PASS_HASH = "158a323a7ba44870f23d96f1516dd70aa48e9a72db4ebb026b0a89e212a208ab";
const KEY = "dt-unlocked";

async function sha(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export default function DrinkThis() {
  const [access, setAccess] = useState<Access | null>(() => {
    const stored = sessionStorage.getItem(KEY);
    return stored === "1" || stored === "full" ? "full" : stored === "preview" ? "preview" : null;
  });
  const [value, setValue] = useState("");
  const [bad, setBad] = useState(false);

  useEffect(() => {
    if (access) return;
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.append(meta);
    return () => meta.remove();
  }, [access]);

  if (access) return <DrinkThisPage access={access} />;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const hash = await sha(value.trim());
    const nextAccess = hash === FULL_PASS_HASH ? "full" : hash === PREVIEW_PASS_HASH ? "preview" : null;
    if (nextAccess) {
      sessionStorage.setItem(KEY, nextAccess);
      setAccess(nextAccess);
    } else {
      setBad(true);
    }
  };

  return (
    <div className="dt-gate">
      <form className="dt-gate-card" onSubmit={submit}>
        <span className="dt-gate-lock"><Lock size={18} strokeWidth={2} /></span>
        <h1>Password required</h1>
        <p>This page is protected.</p>
        <div className={"dt-gate-field" + (bad ? " bad" : "")}>
          <input
            type="password"
            inputMode="numeric"
            autoFocus
            value={value}
            onChange={(e) => { setValue(e.target.value); setBad(false); }}
            placeholder="Enter password"
            aria-label="Password"
          />
          <button type="submit" aria-label="Unlock"><ArrowRight size={18} strokeWidth={2.2} /></button>
        </div>
        <div className="dt-gate-err">{bad ? "Incorrect password" : "\u00a0"}</div>
      </form>
    </div>
  );
}
