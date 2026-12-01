// What each case study page shows, in order. Pages are built from these blocks, so each one
// takes its shape from the material it has: Bungee leans on product screens and a live clip,
// the widget on who uses it, Goa on the story and the Chief Minister's words, TEDxGEC on the award.

export type Pic = {
  src: string;
  w: number;
  h: number;
  alt: string;
  /** Corner radius for shots that are themselves a rounded card. */
  radius?: string;
};

export type Block =
  /** A heading in the left column, paragraphs on the right. */
  | { kind: "text"; label: string; title: string; body: string[] }
  /** One wide panel on the project's tone. */
  | { kind: "shot"; pic: Pic; caption?: string }
  /** A looping, muted clip on the project's tone. */
  | { kind: "clip"; src: string; poster: Pic; caption?: string }
  /** Two or three screens side by side, each on its own tone panel. */
  | { kind: "grid"; pics: Pic[]; caption?: string }
  /** A YouTube video that loads only when played (privacy-enhanced domain). */
  | { kind: "youtube"; id: string; title: string; poster: string; caption?: string }
  /** Names set large, for "used by" lists. */
  | { kind: "names"; label: string; names: string[] }
  /** A big outbound link, e.g. to the write-up. */
  | { kind: "link"; label: string; title: string; href: string }
  /** Client logos, shown in one ink colour. `text` sets a name beside a mark-only logo. */
  | { kind: "logos"; label: string; items: { name: string; src: string; h: number; text?: string }[] }
  /** An endless strip of tiles, each screen on its own colour. Pauses on hover. */
  | { kind: "marquee"; items: { pic: Pic; bg: string }[]; caption?: string }
  /** A tall page inside a window; it scrolls past as you scroll the page. */
  | { kind: "scroll"; pic: Pic; caption?: string };

export type Story = {
  /** Shown above the title. */
  kicker: string;
  lede: string;
  /** The stage under the hero: a clip or a still on the project's tone. */
  /** `frame` mounts the still in a picture frame that turns as you scroll. */
  stage: { pic: Pic; clip?: string; frame?: boolean };
  facts: { k: string; v: string }[];
  blocks: Block[];
};

const B = "/portfolio/bungee/";
const W = "/portfolio/widget/";
const G = "/portfolio/goa-government/";

const bungeeShot = (name: string, alt: string, w = 1512, h = 868): Pic => ({ src: `${B}${name}.jpg`, w, h, alt });

export const stories: Record<string, Story> = {
  bungee: {
    kicker: "Trading app · Socket",
    lede: "A trading app for crypto, perps and tokenised stocks. I build its entire frontend on my own, and it has moved more than $40 billion in volume.",
    stage: {
      pic: { src: `${B}trading-terminal-live-poster.jpg`, w: 1512, h: 868, alt: "The Bungee trading terminal" },
      clip: `${B}trading-terminal-live.mp4`,
    },
    facts: [
      { k: "$40B+", v: "Volume moved through the app" },
      { k: "1", v: "Frontend engineer: me, building it solo" },
      { k: "4", v: "Products in one app: swap, terminal, stocks, funded trading" },
    ],
    blocks: [
      {
        kind: "text",
        label: "The job",
        title: "One app, one frontend engineer.",
        body: [
          "I joined Socket as its first frontend engineer while I was still in college, and I'm still the only one. Bungee is what that turned into.",
          "I own the interface end to end: the architecture, the design-system decisions, and every screen that ships, from the swap flow to the trading terminal you see above.",
        ],
      },
      {
        kind: "text",
        label: "The terminal",
        title: "Built for people who trade all day.",
        body: [
          "Charts, the order book, depth, positions and order entry share one screen. Market and limit orders, longs and shorts, all without leaving the chart, and it has to stay fast and legible while every number on the page is moving.",
        ],
      },
      { kind: "shot", pic: bungeeShot("terminal-btc-depth-dark", "Market depth on the BTC terminal"), caption: "Market depth, beside the live order book." },
      {
        kind: "text",
        label: "Stocks",
        title: "Equities, next to crypto.",
        body: [
          "Tokenised stocks sit beside everything else, with their own discovery: top gainers, trending names, and a page per company that compares every issuer of its token.",
        ],
      },
      {
        kind: "grid",
        pics: [
          bungeeShot("stocks-discovery-dark", "Exploring stocks on Bungee", 1497, 859),
          bungeeShot("stocks-nvidia-detail-dark", "NVIDIA, with every issuer of its token compared", 1497, 859),
        ],
        caption: "Discovery, and NVIDIA with each of its token issuers side by side.",
      },
      {
        kind: "text",
        label: "Funded trading",
        title: "Trade with our money.",
        body: [
          "Funded challenges let traders prove themselves on a paid evaluation, then trade with Bungee's capital. Every rule, target and limit is laid out before anyone pays.",
        ],
      },
      { kind: "shot", pic: bungeeShot("funded-challenges-dark", "Choosing a funded trading challenge", 1497, 859) },
      {
        kind: "text",
        label: "Swap",
        title: "Where it started.",
        body: ["The swap still moves tokens across chains in a couple of clicks: pick what you have, pick what you want, and on any chain."],
      },
      {
        kind: "grid",
        pics: [
          bungeeShot("swap-dark", "The Bungee swap"),
          bungeeShot("swap-token-selector-dark", "Picking a token and chain to swap into"),
        ],
        caption: "The swap, and choosing a token and chain to swap into.",
      },
    ],
  },

  widget: {
    kicker: "Open-source library · Socket",
    lede: "An embeddable swap and bridge widget, published as one React component on npm. I'm its sole author, and teams like Polygon, OpenSea, Kwenta and Synthetix have put it in front of their users.",
    stage: { pic: { src: `${W}site-studio-panel.jpg`, w: 2402, h: 1522, alt: "The Socket Widget integration studio: a live widget preview beside its theme controls" } },
    facts: [
      { k: "2.4k", v: "npm downloads a month" },
      { k: "4", v: "Chain families: EVM, Solana, Sui and Tron" },
      { k: "1", v: "Author: me" },
    ],
    blocks: [
      {
        kind: "logos",
        label: "Used by the likes of",
        items: [
          { name: "Polygon", src: "/portfolio/logos/polygon.svg", h: 30 },
          { name: "OpenSea", src: "/portfolio/logos/opensea-mark.svg", h: 30, text: "OpenSea" },
          { name: "Kwenta", src: "/portfolio/logos/kwenta.svg", h: 22 },
          { name: "Synthetix", src: "/portfolio/logos/synthetix.svg", h: 16 },
        ],
      },
      {
        kind: "text",
        label: "The idea",
        title: "All of Socket, in one component.",
        body: [
          "Moving tokens between blockchains is hard to build. The widget packs Socket's routing into a component any app can drop in: quotes, routes, balances, approvals, signing and receipts.",
          "Since v1.0 it doesn't care which wallet library you use. The host app passes a small adapter, and the widget handles everything after that.",
        ],
      },
      {
        kind: "grid",
        pics: [
          { src: `${W}site-swap-card.jpg`, w: 838, h: 966, radius: "4.8% / 4.1%", alt: "The Socket Widget swap card" },
          { src: `${W}site-hero.jpg`, w: 2016, h: 1158, alt: "widget.socket.tech" },
        ],
        caption: "The widget itself, and its home at widget.socket.tech.",
      },
      {
        kind: "text",
        label: "Make it yours",
        title: "It should look like the app it lives in.",
        body: [
          "Theme, accent, radius, typeface and width are all tokens. The integration studio lets a team tune them against a live preview and copy out a config that just works.",
        ],
      },
      {
        kind: "marquee",
        items: [
          { pic: { src: `${W}config-electric.png`, w: 600, h: 693, alt: "Light theme, blue accent, round corners" }, bg: "#F0D6C6" },
          { pic: { src: `${W}config-orchid.png`, w: 600, h: 693, alt: "Dark theme, violet accent, serif type" }, bg: "#CBC3EC" },
          { pic: { src: `${W}config-sun.png`, w: 600, h: 693, alt: "Light theme, yellow accent, square corners, monospaced type" }, bg: "#B8C6DB" },
          { pic: { src: `${W}config-mint.png`, w: 600, h: 693, alt: "Dark theme, mint accent, square corners, monospaced type" }, bg: "#BCD6C6" },
          { pic: { src: `${W}config-punch.png`, w: 600, h: 693, alt: "Light theme, pink accent, serif type" }, bg: "#2A2420" },
          { pic: { src: `${W}config-default.png`, w: 600, h: 693, alt: "Dark theme, yellow accent, system type" }, bg: "#E8DCB0" },
        ],
        caption: "One component, six configs: theme, accent, radius and typeface.",
      },

    ],
  },

  "goa-government": {
    kicker: "Public sector · Government of Goa",
    lede: "Goa moved its degree and diploma admissions online. I led the team and built the frontend myself, and the Chief Minister later said the work saved the government ₹70 lakh.",
    stage: { pic: { src: `${G}admissions-profile-desktop.webp`, w: 1200, h: 950, alt: "A student's profile on the Goa DTE admissions portal" } },
    facts: [
      { k: "₹70L", v: "Saved, in the Chief Minister's words" },
      { k: "2", v: "Admissions taken online: degree and diploma" },
      { k: "Lead", v: "Led the team, built the frontend solo" },
    ],
    blocks: [
      {
        kind: "text",
        label: "The brief",
        title: "Admissions, without the queues.",
        body: [
          "The Directorate of Technical Education wanted students to apply for degree and diploma courses online: register, read the prospectus, fill one form per course, pay, and track where their application stands.",
          "I led the team that delivered it and built the entire frontend myself.",
        ],
      },
      {
        kind: "grid",
        pics: [
          { src: `${G}admissions-form-desktop.webp`, w: 1500, h: 1538, alt: "The online application form" },
          { src: `${G}admissions-mobile.jpg`, w: 494, h: 1088, alt: "The admissions portal on a phone" },
        ],
        caption: "The application form, and the portal on a phone.",
      },
      {
        kind: "text",
        label: "Recognition",
        title: "₹70 lakh, saved.",
        body: [
          "The Chief Minister of Goa felicitated me for the work, and said it had saved the government ₹70 lakh.",
        ],
      },
      {
        kind: "youtube",
        id: "iIYosyBMVz8",
        title: "Honourable Chief Minister praising my work",
        poster: `${G}felicitation.jpg`,
        caption: "The Chief Minister of Goa, Dr Pramod Sawant, at Goa College of Engineering.",
      },
      {
        kind: "link",
        label: "The full story, on Medium",
        title: "How I executed Goa government's plan to take admissions online",
        href: "https://medium.com/@salil.naik27/how-i-executed-goa-governments-ambitious-plan-to-take-the-degree-and-diploma-admissions-online-46e34bff43b8",
      },
      {
        kind: "scroll",
        pic: { src: `${G}admissions-instructions-desktop.jpg`, w: 1200, h: 2080, alt: "Instructions for applicants" },
        caption: "Every step spelled out for applicants before they start.",
      },
    ],
  },

  tedxgec: {
    kicker: "Award-winning website · 2019",
    lede: "The website for TEDxGEC. It won Awwwards' Mobile Excellence award, judged with Google on how well it worked on phones.",
    stage: {
      pic: { src: "/portfolio/tedxgec/mobile-excellence-certificate.jpg", w: 1100, h: 1460, alt: "Awwwards Mobile Excellence certificate for TEDxGEC, 13 February 2019" },
      frame: true,
    },
    facts: [
      { k: "Awwwards", v: "Mobile Excellence" },
      { k: "13.02.19", v: "Awarded on 13 February 2019" },
      { k: "Google", v: "Judged in collaboration with Google" },
    ],
    blocks: [
      {
        kind: "text",
        label: "The award",
        title: "Scored on the things that matter on a phone.",
        body: [
          "Awwwards' Mobile Excellence recognises sites that are a pleasure to use on mobile. It's scored with Google on four things: mobile friendliness, performance, best practices and PWA readiness, and usability.",
        ],
      },
      { kind: "names", label: "Judged on", names: ["Mobile friendliness", "Performance", "Best practices", "Usability"] },
    ],
  },
};
