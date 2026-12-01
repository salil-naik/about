import posts from "../pages/learn-posts.json";

// Evidence the work is out in the world: who uses it, a few numbers, and the posts that showed it.
// The posts are the same ones the Learn page cites; each card links back to the post on X.

const cards: Record<string, { brand: string; lead: string; name: string; line: string }> = {
  "1720137380546728202": {
    brand: "OpenSea Pro",
    lead: "Shipped inside",
    name: "OpenSea Pro",
    line: "My cross-chain plugin went live inside the largest NFT marketplace.",
  },
  "1737111857532649735": {
    brand: "Polygon",
    lead: "Powering",
    name: "Polygon Portal",
    line: "From small contributions to Polygon's widget to building the Socket Plugin that now runs Portal.",
  },
  "1993640977370943615": {
    brand: "Bungee",
    lead: "Used by",
    name: "Vitalik Buterin",
    line: "Spotted on-chain: Vitalik swapping on Bungee, the product I lead frontend for.",
  },
};

const logos = [
  { name: "Socket", href: "https://socket.tech/", src: "/learn/logos/socket.svg", h: 13 },
  { name: "Bungee", href: "https://bungee.exchange/", src: "/learn/logos/bungee.svg", h: 19 },
  { name: "Polygon", href: "https://polygon.technology/", src: "/learn/logos/polygon.svg", h: 21 },
];

const stats = [
  { k: "$40B+", v: "Volume processed through Bungee Exchange" },
  { k: "2.4k", v: "Monthly npm downloads of Socket Widget" },
  { k: "2019", v: "Awwwards Mobile Excellence, for TEDxGEC" },
];

export function Proof() {
  return (
    <section className="pf-proof" id="proof">
      <div className="pf-sec-head pf-rv">
        <h2>Out in the world</h2>
        <span>({String(posts.length).padStart(2, "0")})</span>
      </div>

      <div className="pf-proof-intro">
        <p className="pf-proof-lede pf-rv">
          Code I've written runs inside products <em>people trust with their money.</em>
        </p>
        <div className="pf-proof-logos pf-rv" style={{ "--d": 1 } as React.CSSProperties}>
          <span>Where my work is used</span>
          <ul>
            {logos.map((l) => (
              <li key={l.name}>
                <a href={l.href} target="_blank" rel="noopener noreferrer" aria-label={l.name}>
                  <img src={l.src} alt={l.name} style={{ height: l.h }} loading="lazy" />
                </a>
              </li>
            ))}
            <li>
              <a href="https://pro.opensea.io/" target="_blank" rel="noopener noreferrer" className="pf-proof-word">
                OpenSea Pro
              </a>
            </li>
          </ul>
        </div>
      </div>

      <dl className="pf-proof-stats">
        {stats.map((s, i) => (
          <div key={s.k} className="pf-rv" style={{ "--d": i } as React.CSSProperties}>
            <dt>{s.k}</dt>
            <dd>{s.v}</dd>
          </div>
        ))}
      </dl>

      <div className="pf-proof-grid">
        {posts.map((post, i) => {
          const c = cards[post.id];
          if (!c) return null;
          return (
            <a
              key={post.id}
              className="pf-proof-card pf-rv"
              style={{ "--d": i } as React.CSSProperties}
              href={`https://x.com/0xSalilNaik/status/${post.id}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="pf-proof-media">
                {post.quote?.image ? <img src={`${post.quote.image}?name=medium`} alt="" loading="lazy" /> : null}
              </span>
              <span className="pf-proof-meta">
                <span>{c.brand}</span>
                <span>{new Date(post.date).getUTCFullYear()}</span>
              </span>
              <strong className="pf-proof-title">
                {c.lead} <em>{c.name}</em>
              </strong>
              <span className="pf-proof-line">{c.line}</span>
              <span className="pf-proof-link">
                Read the post on X <b aria-hidden>↗</b>
              </span>
            </a>
          );
        })}
      </div>
    </section>
  );
}
