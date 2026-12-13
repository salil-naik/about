import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { METRICS, type Answers as Full, type MetricKey } from "../data";

type Answers = Partial<Full>;

const SCALE: Record<MetricKey, string[]> = {
  sleep: ["Awful", "Poor", "OK", "Good", "Great"],
  calm: ["Stressed", "Tense", "OK", "Calm", "Zen"],
  energy: ["Drained", "Low", "OK", "Good", "Buzzing"],
  focus: ["Foggy", "Scattered", "OK", "Sharp", "Locked in"],
};
const QUESTION: Record<MetricKey, string> = {
  sleep: "How did you sleep?",
  calm: "How calm do you feel?",
  energy: "How's your energy?",
  focus: "How's your focus?",
};

// autofill: taps the answers in one by one, for the landing-page story.
// filled: with autofill, show exactly the first N answers (driven by scroll) instead of a timer.
type Props = { open: boolean; onClose: () => void; onSubmit: (a: Full) => void; autofill?: Full; filled?: number };

export function CheckInSheet({ open, onClose, onSubmit, autofill, filled }: Props) {
  const [answers, setAnswers] = useState<Answers>({});

  useEffect(() => {
    if (!open || !autofill) return;
    if (filled !== undefined) {
      setAnswers(Object.fromEntries(METRICS.slice(0, filled).map((m) => [m.key, autofill[m.key]])));
      return;
    }
    const ts = METRICS.map((m, i) => setTimeout(() => setAnswers((a) => ({ ...a, [m.key]: autofill[m.key] })), 650 + i * 280));
    return () => ts.forEach(clearTimeout);
  }, [open, autofill, filled]);
  // Keep the sheet mounted for one transition after closing so it can slide out.
  const [mounted, setMounted] = useState(open);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (open) {
      setMounted(true);
      const id = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
      return () => cancelAnimationFrame(id);
    }
    setShown(false);
    const t = setTimeout(() => setMounted(false), 380);
    return () => clearTimeout(t);
  }, [open]);

  if (!mounted) return null;
  const done = METRICS.filter((m) => answers[m.key]).length;
  const complete = done === METRICS.length;

  return (
    <div className={`dt-sheet-layer ${shown ? "is-open" : ""}`}>
      <button className="dt-sheet-backdrop" onClick={onClose} aria-label="Close check-in" />
      <div className="dt-sheet" role="dialog" aria-label="Morning check-in">
        <span className="dt-grabber" />
        <div className="dt-sheet-head">
          <div>
            <p className="dt-eyebrow">Morning check-in</p>
            <h2 className="dt-sheet-title">How are you feeling today?</h2>
          </div>
          <button className="dt-icon-btn" onClick={onClose} aria-label="Skip for now">
            <X size={18} strokeWidth={2.4} />
          </button>
        </div>

        <div className="dt-rates">
          {METRICS.map((m) => {
            const v = answers[m.key] ?? 0;
            return (
              <div key={m.key} className="dt-rate" style={{ ["--c" as string]: m.color }}>
                <div className="dt-rate-top">
                  <span className="dt-rate-q">
                    <m.icon size={15} strokeWidth={2.4} style={{ color: m.color }} />
                    {QUESTION[m.key]}
                  </span>
                  <span className={`dt-rate-word ${v ? "is-set" : ""}`}>{v ? SCALE[m.key][v - 1] : "Tap to rate"}</span>
                </div>
                <div className="dt-rate-bar">
                  {SCALE[m.key].map((word, i) => (
                    <button
                      key={word}
                      className={`dt-seg ${i < v ? "is-on" : ""} ${i === v - 1 ? "is-pick" : ""}`}
                      onClick={() => setAnswers((a) => ({ ...a, [m.key]: i + 1 }))}
                      aria-label={`${m.label}: ${word}`}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <button
          className="dt-cta dt-sheet-cta"
          disabled={!complete}
          onClick={() => complete && onSubmit(answers as Full)}
        >
          {complete ? "Tune my drink" : `${done} of 4 answered`}
        </button>
        <button className="dt-sheet-skip" onClick={onClose}>
          Skip for today
        </button>
      </div>
    </div>
  );
}
