/** A still (optionally backed by a looping video) shown in the hero trail and the work preview. */
export type Media = {
  src: string;
  alt: string;
  /** Plays in the work-list preview; `src` doubles as its poster and as the trail still. */
  video?: string;
  /** Pixel size of `src`; the frame takes this exact ratio, so nothing is ever cropped. */
  w: number;
  h: number;
  /** Corner radius for shots that are themselves a rounded card, e.g. "4.8% / 4.1%". */
  radius?: string;
};

const T = "/portfolio/thumbs/";

export type Project = {
  slug: string;
  name: string;
  /** Short descriptor shown on the work list. */
  tag: string;
  /** Who/what you were on this project. */
  role: string;
  period?: string;
  summary: string;
  points?: string[];
  stack?: string[];
  links?: { label: string; href: string }[];
  /** Real screenshots / stills. Drop files in /public/portfolio and list them here. */
  gallery?: { src: string; alt: string; caption?: string; w: number; h: number }[];
  /** Optional real cover image. Falls back to the generative cover in covers.tsx. */
  cover?: string;
  /** Screens and stills, first one leads. Without any, the generative cover is used. */
  media?: Media[];
  /** Soft backdrop the media sits on in previews. */
  tone: string;
  /** Flood colours used when the project is hovered or opened. */
  bg: string;
  fg: string;
  /** Has its own case-study page. */
  study: boolean;
};

export const featured: Project[] = [
  {
    slug: "bungee",
    name: "Bungee Exchange",
    tag: "Trading app",
    role: "Product engineer · Socket",
    summary:
      "Bungee's flagship trading app: trade with leverage, trade with our money, or swap into anything across chains. I lead its frontend end to end.",
    points: [
      "Joined Socket as the first (and still the only) frontend engineer, while still in college.",
      "Own the terminal UI, from architecture and design-system decisions to shipping.",
    ],
    stack: ["React", "TypeScript", "Web3"],
    links: [{ label: "bungee.exchange/terminal", href: "https://www.bungee.exchange/terminal/" }],
    tone: "#C8C69A",
    media: [
      { src: `${T}bungee-terminal-live-poster.jpg`, w: 960, h: 552, video: "/portfolio/bungee/trading-terminal-live.mp4", alt: "Bungee trading terminal, live" },
      { src: `${T}bungee-stocks-discovery-dark.jpg`, w: 960, h: 550, alt: "Stocks discovery on Bungee" },
      { src: `${T}bungee-funded-challenges-dark.jpg`, w: 960, h: 550, alt: "Bungee funded trading challenges" },
      { src: `${T}bungee-terminal-nvda-dark.jpg`, w: 960, h: 552, alt: "Trading NVIDIA on the Bungee terminal" },
      { src: `${T}bungee-swap-dark.jpg`, w: 960, h: 552, alt: "Bungee swap" },
    ],
    bg: "#D4E857",
    fg: "#18200A",
    study: true,
  },
  {
    slug: "widget",
    name: "Socket Widget",
    tag: "Open-source library",
    role: "Author of the library · Socket",
    summary:
      "An embeddable swap and bridge widget for moving tokens across blockchains, published as a React component for any app to drop in.",
    points: [
      "Wallet-provider-agnostic since v1.0: the host app passes a minimal adapter and the widget handles routing, balances, receipts and signing.",
      "Supports EVM, Solana, Sui and Tron, in any combination.",
      "Roughly 2,400 npm downloads a month.",
    ],
    stack: ["React", "TypeScript", "npm"],
    links: [
      { label: "Live demo", href: "https://widget.socket.tech/" },
      { label: "@socket.tech/widget on npm", href: "https://www.npmjs.com/package/@socket.tech/widget" },
    ],
    tone: "#B7B0DD",
    media: [
      { src: `${T}widget-site-studio-panel.jpg`, w: 960, h: 608, alt: "Socket Widget integration studio: live preview and theme controls" },
      { src: `${T}widget-site-swap-card.jpg`, w: 838, h: 966, radius: "4.8% / 4.1%", alt: "The Socket Widget swap card" },
      { src: `${T}widget-site-hero.jpg`, w: 960, h: 552, alt: "widget.socket.tech" },
    ],
    bg: "#8E80F2",
    fg: "#120E33",
    study: true,
  },
  {
    slug: "goa-government",
    name: "Government of Goa",
    tag: "Public sector",
    role: "Lead developer",
    period: "2020",
    summary:
      "Took Goa's degree and diploma admissions online. I led the team and built the frontend; the Chief Minister said it saved the government ₹70 lakh.",
    links: [
      {
        label: "The write-up on Medium",
        href: "https://medium.com/@salil.naik27/how-i-executed-goa-governments-ambitious-plan-to-take-the-degree-and-diploma-admissions-online-46e34bff43b8",
      },
    ],
    tone: "#AFC9C2",
    media: [
      { src: `${T}goa-government-admissions-profile-desktop.jpg`, w: 960, h: 760, alt: "Goa DTE admissions portal, profile page" },
      { src: `${T}goa-government-admissions-form-desktop.jpg`, w: 960, h: 984, alt: "Goa DTE admissions portal, application form" },
      { src: `${T}goa-government-admissions-mobile.jpg`, w: 494, h: 1088, alt: "Goa DTE admissions portal on mobile" },
    ],
    bg: "#5BBFAE",
    fg: "#06231F",
    study: true,
  },
  {
    slug: "tedxgec",
    name: "TEDxGEC",
    tag: "Award-winning website",
    role: "Designer & developer",
    period: "2019",
    summary:
      "Website for TEDxGEC. It won Awwwards' Mobile Excellence award on 13 February 2019, awarded with Google for mobile friendliness, performance, best practices and usability.",
    points: [
      "Awwwards Mobile Excellence, 13 Feb 2019: scored on mobile friendliness, performance, best practices / PWA, and usability, in collaboration with Google.",
    ],
    gallery: [
      {
        src: "/learn/awwwards-mobile-excellence.jpg",
        alt: "Awwwards Mobile Excellence certificate for TEDxGEC, 13 February 2019",
        caption: "The 2019 Official Certificate.",
        w: 1100,
        h: 1460,
      },
    ],
    tone: "#211C18",
    media: [
      {
        src: `${T}tedxgec-mobile-excellence-certificate.jpg`, w: 960, h: 1274,
        alt: "Awwwards Mobile Excellence certificate for TEDxGEC",
      },
    ],
    bg: "#E4432B",
    fg: "#FFF4EA",
    study: true,
  },
];

export const all = featured;
/** Projects that have their own case-study page, in browsing order. */
export const studies = ["bungee", "widget", "goa-government", "tedxgec"].map((k) => all.find((p) => p.slug === k) as Project);
export const findProject = (slug: string) => all.find((p) => p.slug === slug && p.study);

export const links = {
  github: "https://github.com/salil-naik",
  x: "https://x.com/0xSalilNaik",
};
