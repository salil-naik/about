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
    role: "Lead frontend engineer · Socket",
    summary:
      "Bungee's flagship trading app: trade with leverage, trade with our money, or swap into anything across chains. I lead its frontend end to end.",
    points: [
      "Joined Socket as the first (and still the only) frontend engineer, while still in college.",
      "Own the terminal UI, from architecture and design-system decisions to shipping.",
    ],
    stack: ["React", "TypeScript", "Web3"],
    links: [{ label: "bungee.exchange/terminal", href: "https://www.bungee.exchange/terminal/" }],
    bg: "#D8FF5C",
    fg: "#10140A",
    study: true,
  },
  {
    slug: "widget",
    name: "Socket Widget",
    tag: "Open-source library",
    role: "Library author · Socket",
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
      { label: "@socket.tech/widget", href: "https://www.npmjs.com/package/@socket.tech/widget" },
    ],
    bg: "#8B7BFF",
    fg: "#0D0A26",
    study: true,
  },
  {
    slug: "goa-government",
    name: "Government of Goa",
    tag: "Public sector",
    role: "Project",
    summary: "Work done for the Government of Goa.",
    bg: "#47C2B2",
    fg: "#04201C",
    study: false,
  },
  {
    slug: "tedxgec",
    name: "TEDxGEC",
    tag: "Award-winning website",
    role: "Website",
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
    bg: "#E8321F",
    fg: "#FFF3EC",
    study: true,
  },
];

export const earlier: Project[] = [
  {
    slug: "starship",
    name: "Starship Flight Atlas",
    tag: "Personal project",
    role: "Design & engineering",
    summary:
      "An interactive 3D replay of the first 15 integrated Starship flights, on a globe with Earth, the Sun and the Moon at physical scale.",
    points: [
      "Flights 13–15 replay archived telemetry fixes; earlier flights use webcast observations with clearly labelled estimates.",
      "Cinematic auto-pacing from launch to orbit to catch, with manual speed override and follow cameras.",
      "Real Sun and Moon positions from Astronomy Engine, and Starbase scenery from OpenStreetMap data.",
    ],
    stack: ["React", "Three.js", "react-three-fiber", "Astronomy Engine"],
    links: [{ label: "Open the atlas", href: "/starship" }],
    bg: "#FF6B3D",
    fg: "#1B0A03",
    study: true,
  },
  {
    slug: "raj-housing",
    name: "Raj Housing",
    tag: "Website · Goa",
    role: "Website",
    summary:
      "Marketing site for a Goa real estate developer: ongoing projects, flats and commercial spaces, and lead capture.",
    links: [{ label: "rajhousinggoa.com", href: "https://rajhousinggoa.com/" }],
    bg: "#F2C14E",
    fg: "#1B1305",
    study: false,
  },
  {
    slug: "abstruct",
    name: "Abstruct",
    tag: "Landing page",
    role: "Website",
    period: "2021",
    summary: "Landing page for a wallpaper app from OnePlus wallpaper artist Hampus Olsson.",
    links: [{ label: "abstruct.co", href: "https://abstruct.co/" }],
    bg: "#FF9DBB",
    fg: "#2B0A16",
    study: false,
  },
];

export const all = [...featured, ...earlier];
/** Projects that have their own case-study page, in browsing order. */
export const studies = ["bungee", "widget", "tedxgec", "starship"].map((k) => all.find((p) => p.slug === k) as Project);
export const findProject = (slug: string) => all.find((p) => p.slug === slug && p.study);

export const links = {
  github: "https://github.com/salil-naik",
  x: "https://x.com/0xSalilNaik",
};
