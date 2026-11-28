// The project token is public by design. Never put a Mixpanel API secret here.
const TOKEN = "7612d04c9cc91fb8ce73dc3e7e582381";
const VISITOR_KEY = "salil-mixpanel-visitor";
const sentVisits = new Set<string>();

export type CoursePage = "learn" | "course";
type Step = "Visited" | "Waitlist Clicked" | "Waitlist Submitted" | "Waitlist Joined";

function visitorId() {
  try {
    let id = localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

export function trackCourseStep(page: CoursePage, step: Step, placement?: string) {
  if (import.meta.env.DEV) return;

  const event = `${page === "learn" ? "Learn" : "Course"} ${step}`;
  const payload = [{
    event,
    properties: {
      token: TOKEN,
      distinct_id: visitorId(),
      $insert_id: crypto.randomUUID(),
      time: Math.floor(Date.now() / 1000),
      page,
      ...(placement ? { placement } : {}),
    },
  }];
  const body = new URLSearchParams({ data: JSON.stringify(payload) });
  // A best-effort browser event; no form fields, email, phone, or URL query is sent.
  if (!navigator.sendBeacon?.("https://api-js.mixpanel.com/track/", body)) {
    void fetch("https://api-js.mixpanel.com/track/", {
      method: "POST",
      body,
      keepalive: true,
    }).catch(() => {});
  }
}

export function trackCourseVisit(page: CoursePage) {
  if (sentVisits.has(page)) return;
  sentVisits.add(page);
  trackCourseStep(page, "Visited");
}
