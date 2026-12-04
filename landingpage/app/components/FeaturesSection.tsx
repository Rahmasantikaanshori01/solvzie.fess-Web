import { Icon } from "@/app/components/Icons";
import { SectionLabel } from "@/app/components/SectionLabel";
import { FEATURES } from "@/app/lib/data";

export function FeaturesSection() {
  return (
    <section
      id="fitur"
      className="features-section dark-section section-grid section-space"
    >
      <div className="page-width">
        <div className="section-heading centered">
          <SectionLabel color="pink">KENALAN DULU, YUK!</SectionLabel>
          <h2>
            Pesan sederhana.
            <br />
            <span>Cara seru buat cerita.</span>
          </h2>
          <p>Semua yang kamu butuhkan, dalam satu aplikasi.</p>
        </div>
        <div className="feature-grid">
          {FEATURES.map((feature) => (
            <article className="feature-card" key={feature.title}>
              <div className="feature-card-top">
                <span className={`feature-icon icon-${feature.color}`}>
                  <Icon name={feature.icon} size={29} />
                </span>
                <span className="card-number">{feature.number} /</span>
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.text}</p>
              <span className={`card-dot dot-${feature.color}`} />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
