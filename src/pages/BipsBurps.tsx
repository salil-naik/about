import { useEffect, useRef, useState } from "react";

// Soft gate only: the slide images are still public files under /bips-burps/.
const PASSWORD = "blocks2026";
const KEY = "bips-burps-unlocked";
const SLIDES = Array.from({ length: 10 }, (_, i) => `/bips-burps/slide-${i + 1}.jpg`);

export default function BipsBurps() {
  const [unlocked, setUnlocked] = useState(() => {
    try {
      return sessionStorage.getItem(KEY) === "1";
    } catch {
      return false;
    }
  });
  return unlocked ? <Deck /> : <Gate onUnlock={() => setUnlocked(true)} />;
}

function Gate({ onUnlock }: { onUnlock: () => void }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim() === PASSWORD) {
      try {
        sessionStorage.setItem(KEY, "1");
      } catch {}
      onUnlock();
    } else {
      setError(true);
    }
  };

  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#FFF6E9", color: "#16131F", fontFamily: "system-ui, sans-serif", padding: 16 }}>
      <form onSubmit={submit} style={{ width: "100%", maxWidth: 340, display: "grid", gap: 12 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, margin: 0 }}>
          bips <span style={{ color: "#FF3FA4" }}>&amp;</span> burps
        </h1>
        <p style={{ margin: 0, color: "#6B6475" }}>Enter the password to view the deck.</p>
        <input
          type="password"
          autoFocus
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setError(false);
          }}
          placeholder="Password"
          style={{ padding: "12px 14px", borderRadius: 12, border: `1.5px solid ${error ? "#E5484D" : "#D9D2C6"}`, fontSize: 16, background: "#fff" }}
        />
        {error && <span style={{ color: "#E5484D", fontSize: 14 }}>Wrong password.</span>}
        <button type="submit" style={{ padding: "12px 14px", borderRadius: 12, border: 0, background: "#16131F", color: "#fff", fontSize: 16, fontWeight: 700, cursor: "pointer" }}>
          View deck
        </button>
      </form>
    </main>
  );
}

function Deck() {
  const [i, setI] = useState(0);
  const touchX = useRef<number | null>(null);
  const go = (d: number) => setI((n) => Math.min(SLIDES.length - 1, Math.max(0, n + d)));

  useEffect(() => {
    SLIDES.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
    const onKey = (e: KeyboardEvent) => {
      if (["ArrowRight", "ArrowDown", "PageDown", " "].includes(e.key)) { e.preventDefault(); go(1); }
      if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); go(-1); }
      if (e.key === "Home") setI(0);
      if (e.key === "End") setI(SLIDES.length - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const btn: React.CSSProperties = { width: 44, height: 44, borderRadius: 999, border: 0, background: "rgba(255,255,255,.12)", color: "#fff", fontSize: 20, cursor: "pointer" };

  return (
    <main
      style={{ height: "100dvh", background: "#0C0B12", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: 16, boxSizing: "border-box", userSelect: "none" }}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      <img
        src={SLIDES[i]}
        alt={`Slide ${i + 1}`}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          go(e.clientX - r.left < r.width / 3 ? -1 : 1);
        }}
        style={{ maxWidth: "100%", maxHeight: "calc(100dvh - 170px)", aspectRatio: "16 / 9", objectFit: "contain", borderRadius: 12, boxShadow: "0 20px 60px rgba(0,0,0,.5)", cursor: "pointer" }}
      />
      <div style={{ display: "flex", alignItems: "center", gap: 16, color: "#A9A3B6", fontFamily: "system-ui, sans-serif", fontSize: 14 }}>
        <button style={{ ...btn, opacity: i === 0 ? 0.35 : 1 }} onClick={() => go(-1)} aria-label="Previous slide">‹</button>
        <span style={{ minWidth: 48, textAlign: "center" }}>{i + 1} / {SLIDES.length}</span>
        <button style={{ ...btn, opacity: i === SLIDES.length - 1 ? 0.35 : 1 }} onClick={() => go(1)} aria-label="Next slide">›</button>
      </div>
      <div style={{ display: "flex", gap: 8, maxWidth: "100%", overflowX: "auto", padding: 4 }}>
        {SLIDES.map((src, n) => (
          <button
            key={src}
            onClick={() => setI(n)}
            aria-label={`Go to slide ${n + 1}`}
            style={{ flex: "none", padding: 0, border: 0, borderRadius: 6, background: "none", cursor: "pointer", outline: n === i ? "2px solid #FF3FA4" : "none", outlineOffset: 2, opacity: n === i ? 1 : 0.5 }}
          >
            <img src={src} alt="" style={{ display: "block", width: 96, height: 54, objectFit: "cover", borderRadius: 6 }} />
          </button>
        ))}
      </div>
    </main>
  );
}
