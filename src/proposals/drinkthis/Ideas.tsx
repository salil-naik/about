import { useEffect, useRef, useState } from "react";
import { BellRing, HeartPulse, MapPin, Nfc, Repeat, Smile } from "lucide-react";
import type { LucideIcon } from "lucide-react";

// The bridge between the redesign and the proposal: one screen was the demo,
// these are the next things worth exploring, pinned to the page like index cards.
type Idea = { icon: LucideIcon; area: string; title: string; body: string };

const IDEAS: Idea[] = [
  {
    icon: Repeat,
    area: "Ordering",
    title: "“Same as yesterday”",
    body: "If this morning’s check-in barely moved, a one-tap reorder on Today. No menus.",
  },
  {
    icon: MapPin,
    area: "Ordering",
    title: "Order ahead, pick a machine",
    body: "See nearby machines, which are online and stocked, and send the drink before you walk over.",
  },
  {
    icon: Nfc,
    area: "At the machine",
    title: "Tap, don’t scan",
    body: "Pairing in one gesture, with a pour animation on the phone that mirrors the machine.",
  },
  {
    icon: BellRing,
    area: "At the machine",
    title: "Ready on your lock screen",
    body: "A live notification: “Your Calm Focus is ready at Machine 2.”",
  },
  {
    icon: Smile,
    area: "After the drink",
    title: "“How was it?”",
    body: "One tap after drinking, and tomorrow’s recommendation learns from it.",
  },
  {
    icon: HeartPulse,
    area: "After the drink",
    title: "Sleep from Health",
    body: "Read last night’s sleep from Apple Health or Google Fit, so the check-in asks one less question.",
  },
];

// slight, fixed tilts so the cards look pinned by hand, not laid out by a grid
const TILT = [-1.6, 1.1, -0.6, 1.4, -1.2, 0.8];

export function Ideas({ showSignoff }: { showSignoff: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} className={`dt-more ${seen ? "is-seen" : ""} ${showSignoff ? "" : "is-last"}`}>
      <header className="dt-more-head">
        <p className="dt-kicker">04 · And there’s more</p>
        <h2>That was one screen. Here’s what I’d explore next.</h2>
        <p className="dt-more-lede">
          Most of these touch the order flow and the machine. They’re starting points to shape with your team, not a
          fixed list.
        </p>
      </header>

      <ul className="dt-more-grid">
        {IDEAS.map((it, i) => (
          <li key={it.title} className="dt-more-card" style={{ ["--tilt" as string]: `${TILT[i]}deg`, ["--i" as string]: i }}>
            <span className="dt-more-card-tape" aria-hidden />
            <p className="dt-more-card-area">
              <it.icon size={14} strokeWidth={2.2} />
              {it.area}
            </p>
            <h3>{it.title}</h3>
            <p>{it.body}</p>
          </li>
        ))}
      </ul>

      {showSignoff && (
        <div className="dt-more-sign">
          <p>Let’s figure out the rest together.</p>
          <svg viewBox="0 0 120 90" aria-hidden>
            <path pathLength={1} d="M14 8C60 6 96 22 92 60" />
            <path pathLength={1} d="M80 50l12 12 10-15" />
          </svg>
        </div>
      )}
    </section>
  );
}
