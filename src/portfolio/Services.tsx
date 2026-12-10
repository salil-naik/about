// What I can be hired for: a dark band across the cream page. One line, then four services.

const services = [
  { title: "Product design", items: ["Strategy", "User flows", "Prototypes"] },
  { title: "UI / UX design", items: ["Interfaces", "Design systems", "Motion"] },
  { title: "Software development", items: ["Web & mobile apps", "CRMs & tools", "APIs"] },
  { title: "Creative web development", items: ["Launch sites", "3D & WebGL", "Scroll stories"] },
];

const pad = (n: number) => String(n).padStart(2, "0");

export function Services() {
  return (
    <section className="pf-services" id="services" data-bar-dark>
      <div className="pf-sec-head pf-rv">
        <h2>Services</h2>
        <span>({pad(services.length)})</span>
      </div>

      <p className="pf-svc-lede pf-rv">
        Design and engineering, <em>one pair of hands.</em>
      </p>

      <ol className="pf-svc-list">
        {services.map((s, i) => (
          <li key={s.title} className="pf-svc-row pf-rv">
            <span className="pf-svc-idx">{pad(i + 1)}</span>
            <h3 className="pf-svc-title">{s.title}</h3>
            <ul className="pf-svc-points">
              {s.items.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}
