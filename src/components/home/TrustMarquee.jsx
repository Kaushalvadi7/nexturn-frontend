// A rolling strip of claims that already appear elsewhere on the site (hero, quality and export sections).
const CLAIMS = [
  "ISO 9001:2015 Certified Manufacturer",
  "Tolerances down to ±0.01mm",
  "Proven export experience to Europe and USA",
  "100% inspection at every stage",
  "Supplying precision metal components since 2010",
  "Customs ready compliance",
  "Export-grade packaging standards",
  "Air, Sea & Express Courier shipping support",
];

const TrustMarquee = () => (
  <section aria-label="Why Nexturn" className="bg-[#070e24] border-y border-white/10 py-4">
    <div className="marquee">
      <ul className="marquee-track">
        {[...CLAIMS, ...CLAIMS].map((c, i) => (
          <li key={i} aria-hidden={i >= CLAIMS.length} className="flex items-center gap-3 text-sm font-semibold text-slate-200 whitespace-nowrap">
            <span className="material-symbols-outlined text-accent text-base">verified</span>
            {c}
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default TrustMarquee;
