import { useEffect, useRef, useState, type ReactNode } from "react";

// iPhone 15/16 Pro-sized frame drawn in CSS. Screens render at real device
// points (393×852) and the whole device is scaled to fit its container.
export const SCREEN_W = 393;
export const SCREEN_H = 852;
const BEZEL = 12;
const DEVICE_W = SCREEN_W + BEZEL * 2;
const DEVICE_H = SCREEN_H + BEZEL * 2;

export function Phone({ children, side, maxScale = 1 }: { children: ReactNode; side?: ReactNode; maxScale?: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.8);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const fit = () => {
      const r = el.getBoundingClientRect();
      const s = Math.min(maxScale, r.width / DEVICE_W, r.height / DEVICE_H);
      setScale(Math.max(0.4, s));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [maxScale]);

  return (
    <div className="dt-phone-wrap" ref={wrap}>
      <div className="dt-phone-box" style={{ width: DEVICE_W * scale, height: DEVICE_H * scale }}>
        <div className="dt-phone" style={{ width: DEVICE_W, height: DEVICE_H, transform: `scale(${scale})` }}>
          <span className="dt-btn dt-btn-action" />
          <span className="dt-btn dt-btn-vol1" />
          <span className="dt-btn dt-btn-vol2" />
          <span className="dt-btn dt-btn-power" />
          <div className="dt-screen" style={{ width: SCREEN_W, height: SCREEN_H }}>
            {children}
            <div className="dt-island" />
            <div className="dt-home-indicator" />
          </div>
        </div>
        {side && <div className="dt-phone-side">{side}</div>}
      </div>
    </div>
  );
}

export function StatusBar() {
  return (
    <div className="dt-status">
      <span className="dt-status-time">9:41</span>
      <span className="dt-status-icons">
        <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor" aria-hidden>
          <rect x="0" y="8" width="3" height="4" rx="1" />
          <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
          <rect x="10" y="3" width="3" height="9" rx="1" />
          <rect x="15" y="0" width="3" height="12" rx="1" />
        </svg>
        <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor" aria-hidden>
          <path d="M8 2.4c2.3 0 4.4.9 6 2.4l1.2-1.3A10.4 10.4 0 0 0 8 .6 10.4 10.4 0 0 0 .8 3.5L2 4.8a8.6 8.6 0 0 1 6-2.4Zm0 3.5c1.3 0 2.6.5 3.5 1.4l1.2-1.3A6.9 6.9 0 0 0 8 4.1c-1.8 0-3.5.7-4.7 1.9l1.2 1.3c.9-.9 2.2-1.4 3.5-1.4Zm0 3.4c-.6 0-1.2.3-1.6.7L8 11.8l1.6-1.8c-.4-.4-1-.7-1.6-.7Z" />
        </svg>
        <span className="dt-battery"><span /></span>
      </span>
    </div>
  );
}

export function Wordmark({ size = 15 }: { size?: number }) {
  return (
    <span className="dt-wordmark" style={{ fontSize: size }} aria-label="Drink This">
      <span><b>D</b>RINK<sup>®</sup></span>
      <span>THIS…</span>
    </span>
  );
}
