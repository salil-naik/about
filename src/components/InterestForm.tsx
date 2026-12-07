import { useEffect, useRef, useState, type FormEvent } from "react";
import { ChevronDown, Globe2, Search } from "lucide-react";
import { trackCourseStep, type CoursePage } from "../analytics/mixpanel";

const dialingCodes = [
  ["AE", "+971", "United Arab Emirates"], ["AU", "+61", "Australia"], ["BD", "+880", "Bangladesh"],
  ["BR", "+55", "Brazil"], ["CA", "+1", "Canada"], ["DE", "+49", "Germany"],
  ["EG", "+20", "Egypt"], ["ES", "+34", "Spain"], ["FR", "+33", "France"],
  ["GB", "+44", "United Kingdom"], ["ID", "+62", "Indonesia"], ["IN", "+91", "India"],
  ["IT", "+39", "Italy"], ["JP", "+81", "Japan"], ["KE", "+254", "Kenya"],
  ["LK", "+94", "Sri Lanka"], ["MY", "+60", "Malaysia"], ["NG", "+234", "Nigeria"],
  ["NP", "+977", "Nepal"], ["NZ", "+64", "New Zealand"], ["PH", "+63", "Philippines"],
  ["PK", "+92", "Pakistan"], ["SA", "+966", "Saudi Arabia"], ["SG", "+65", "Singapore"],
  ["TH", "+66", "Thailand"], ["TR", "+90", "Türkiye"], ["US", "+1", "United States"],
  ["ZA", "+27", "South Africa"],
] as const;

function CountryCodePicker({ country, onChange }: { country: string; onChange: (country: string) => void }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const selected = dialingCodes.find(([iso]) => iso === country);
  const matches = dialingCodes.filter(([iso, code, name]) =>
    `${iso} ${code} ${name}`.toLowerCase().includes(query.trim().toLowerCase()));
  const flag = (iso: string) => String.fromCodePoint(...[...iso].map(letter => 127397 + letter.charCodeAt(0)));

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  return <div className="country-picker" ref={root}>
    <button id="country-code" className="country-trigger" type="button" aria-label="Country dialing code" aria-expanded={open} aria-controls="country-options" onClick={() => { setOpen(!open); setQuery(""); }}>
      <span className="country-trigger-flag" aria-hidden="true">{selected ? flag(selected[0]) : <Globe2 size={18} strokeWidth={1.8} />}</span>
      <span>{selected?.[1] ?? "Code"}</span>
      <ChevronDown className="country-chevron" size={16} strokeWidth={2} aria-hidden="true" />
    </button>
    {open && <div className="country-menu" onKeyDown={event => { if (event.key === "Escape") { setOpen(false); document.getElementById("country-code")?.focus(); } }}>
      <div className="country-search"><Search size={16} strokeWidth={2} aria-hidden="true" /><input type="search" autoFocus aria-label="Search countries or dialing codes" placeholder="Search country or code" value={query} onChange={event => setQuery(event.target.value)} /></div>
      <div className="country-options" id="country-options">
        {matches.map(([iso, code, name]) => <button key={iso} type="button" className={country === iso ? "is-selected" : ""} onClick={() => { onChange(iso); setOpen(false); }}>
          <span className="country-flag" aria-hidden="true">{flag(iso)}</span><span className="country-name">{name}</span><span className="country-code">{code}</span>
        </button>)}
        {!matches.length && <span className="country-empty">No countries found</span>}
        {(!query || "other country code".includes(query.toLowerCase())) && <button type="button" onClick={() => { onChange("other"); setOpen(false); }}><Globe2 size={17} strokeWidth={1.8} aria-hidden="true" /><span className="country-name">Other country code</span></button>}
      </div>
    </div>}
  </div>;
}

export default function InterestForm({ endpoint = "/api/interest", page }: { endpoint?: string; page: CoursePage }) {
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [country, setCountry] = useState(page === "course" ? "IN" : "US");
  const [otherCode, setOtherCode] = useState("");
  const [phone, setPhone] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const code = country === "other" ? otherCode.trim() : dialingCodes.find(([iso]) => iso === country)?.[1];
    const localDigits = phone.replace(/\D/g, "");
    const whatsapp = `${code ?? ""}${localDigits}`;
    if (!/^\+[1-9]\d{0,3}$/.test(code ?? "") || !/^[\d ()-]+$/.test(phone) || localDigits.length < 4 || localDigits.length > 14 || whatsapp.replace(/\D/g, "").length < 8 || whatsapp.replace(/\D/g, "").length > 15) {
      setError("Check your country code and WhatsApp number. Enter the number without the country code.");
      setStatus("error");
      return;
    }
    setStatus("sending"); setError("");
    trackCourseStep(page, "Waitlist Submitted");
    try {
      const body = Object.fromEntries(new FormData(form).entries());
      body.whatsapp = whatsapp;
      const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (response.headers.get("content-type")?.includes("application/json") !== true) throw new Error("The interest list is not connected yet. Please check back soon.");
      const result = await response.json();
      if (!response.ok || result.ok !== true) throw new Error(result.error || "Something went wrong. Please try again.");
      trackCourseStep(page, "Waitlist Joined");
      setStatus("success"); form.reset(); setPhone(""); setOtherCode(""); setCountry(page === "course" ? "IN" : "US");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again."); setStatus("error"); }
  }

  return <div className="form-card">{status === "success" ? <div className="form-success" role="status"><span>✓</span><h3>You’re on the list.</h3><p>Thanks for your interest. I’ll share the course details when enrollment opens.</p><button type="button" onClick={() => setStatus("idle")}>Add another response ↗</button></div> : <form onSubmit={submit}><div className="form-head"><span>Waitlist · Introductory cohort</span><span>↗</span></div><h3>Join the introductory cohort waitlist.</h3><p>A few details so I know who this course is for.</p><label htmlFor="name">Your name</label><input id="name" name="name" type="text" autoComplete="name" placeholder="Your name" required maxLength={100} /><label htmlFor="email">Email address</label><input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required maxLength={254} /><label htmlFor="country-code">WhatsApp number</label><div className="phone-fields"><CountryCodePicker country={country} onChange={setCountry} /><input id="whatsapp" type="tel" autoComplete="tel-national" inputMode="tel" placeholder="Phone number" value={phone} onChange={event => setPhone(event.target.value)} required maxLength={25} aria-label="WhatsApp number without country code" /></div>{country === "other" && <><label htmlFor="other-code">Country calling code</label><input id="other-code" type="tel" inputMode="tel" placeholder="+123" value={otherCode} onChange={event => setOtherCode(event.target.value)} required maxLength={5} pattern="\+[1-9][0-9]{0,3}" title="Enter a code such as +971" /></>}<small className="form-field-hint">Choose your country, then enter the number without its country code.</small><label htmlFor="experience">Where are you starting?</label><select id="experience" name="experience" required defaultValue=""><option value="" disabled>Choose one</option><option value="new">I’m new to building with AI</option><option value="some">I’ve tried a few tools</option><option value="building">I’m already building things</option></select><input type="hidden" name="course" value="building" /><label className="consent"><input type="checkbox" name="consent" value="yes" required /><span>Contact me by email or WhatsApp about this course and related future courses. I can ask to be removed at any time.</span></label><input className="honeypot" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" /><button className="learn-cta form-submit" type="submit" disabled={status === "sending"}>{status === "sending" ? "Submitting..." : "Join the waitlist"} <span>↗</span></button>{status === "error" && <p className="form-error" role="alert">{error}</p>}<small>Joining is free. The first two classes are free, too.</small></form>}</div>;
}
