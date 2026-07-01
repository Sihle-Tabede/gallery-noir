import { SEO } from '../../components/ui/seo';
import { PageHeader } from '../../components/home/page-header';
import styles from '../../styles/app/AboutPage.module.css';

const values = [
  {
    title: 'Mark‑making first',
    body: 'Every piece begins with gesture. I chase the honest, unrepeatable mark before anything resolves into an image.',
  },
  {
    title: 'Color as feeling',
    body: 'Cobalt against vermillion, cream holding the tension. Color is the emotional language of the work, never decoration.',
  },
  {
    title: 'Art you can live with',
    body: 'From originals to small‑batch wearables, the goal is the same: work that earns a place in your everyday life.',
  },
];

const timeline = [
  { year: '2018', text: 'First studio practice established; early abstract series begins.' },
  { year: '2021', text: 'First solo exhibition of large‑scale paintings.' },
  { year: '2023', text: 'Launched the drawings series in pen, ink and charcoal.' },
  { year: '2024', text: 'Introduced wearable art — small‑batch printed merch.' },
];

export default function AboutPage() {
  return (
    <>
      <SEO
        title="About – The Artist & Studio"
        description="Learn about Mncedisi Simelane, the studio practice, and the vision behind Gallery Noir. Independent artist working across abstract painting, drawing, and wearable art."
        url="https://gallery-noir.art/about"
      />
      <div className="section">
        <PageHeader
          eyebrow="About & Vision"
          title="Painting is how I make sense of the noise."
          description="I'm an independent artist working across abstract painting, drawing, and wearable art. This is the studio gallery, the process, and where it's all headed."
        />

        {/* Studio section with image and copy */}
        <section className={`container container--medium section ${styles.aboutPage__layout}`}>
          <figure className={`media-frame media-frame--portrait ${styles.aboutPage__image}`}>
            <img
              src="/the_artist/mncaerh.jpeg"
              alt="Studio portrait of Mncedisi Simelane working among canvases and layered paintings"
              className="media-frame__image"
              loading="lazy"
            />
          </figure>
          <div className={styles.aboutPage__copy}>
            <h2 className="section-title">The studio</h2>
            <p className={styles.aboutPage__body}>
              My work lives at the meeting point of control and accident. I build surfaces in
              layers – gestural underpaintings, scraped‑back color fields, and final marks made
              fast and instinctively. The paintings are big and loud; the drawings are quiet and
              exact. Together they map the same restless curiosity.
            </p>
            <p className={styles.aboutPage__body}>
              Everything is made by hand in a small studio. Originals are one‑of‑a‑kind, and the
              merch is printed in limited runs from prints of those same originals, so the
              wearable work stays close to the source.
            </p>
          </div>
        </section>

        {/* Values */}
        <section className="container container--medium section">
          <h2 className="section-title">What I believe</h2>
          <div className={styles.aboutPage__values}>
            {values.map((v) => (
              <article key={v.title} className={styles.aboutPage__valueCard}>
                <h3 className={styles.aboutPage__valueTitle}>{v.title}</h3>
                <p className={styles.aboutPage__body}>{v.body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Quote with background image */}
        <section className={styles.aboutPage__quoteSection}>
          <div className={styles.aboutPage__quote}>
            <img
              src="/the_artist/Thee_Artist.jpeg"
              alt="Warm studio interior with paintings, easels, and the layered atmosphere of the artist's process"
              className={styles.aboutPage__quoteImage}
              loading="lazy"
            />
            <div className={styles.aboutPage__quoteOverlay} />
            <blockquote className={styles.aboutPage__quoteText}>
              “I want the work to feel like a held breath — bold, alive, and a little unresolved.”
            </blockquote>
          </div>
        </section>

        {/* Visual timeline with progress bar */}
        <section className="container container--narrow section">
          <h2 className="section-title">The journey so far</h2>
          <div className={styles.aboutPage__timeline}>
            {timeline.map((item, index) => (
              <div key={item.year} className={styles.aboutPage__timelineItem}>
                <div className={styles.aboutPage__timelineMarker}>
                  <span className={styles.aboutPage__timelineYear}>{item.year}</span>
                  <span className={styles.aboutPage__timelineDot} />
                  {index < timeline.length - 1 && (
                    <span className={styles.aboutPage__timelineLine} />
                  )}
                </div>
                <p className={styles.aboutPage__timelineText}>{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="container container--narrow section">
          <div className="stack stack--sm" style={{ textAlign: 'center' }}>
            <h2 className="section-title">Let's make something happen</h2>
            <p className={styles.aboutPage__body}>
              Interested in an original, a commission, or stocking the merch? I'd love to hear
              from you.
            </p>
            <div className={styles.aboutPage__cta}>
              <a href="/contact" className="button button--default button--lg">
                Get in touch
              </a>
              <a href="/marketplace" className="button button--outline button--lg">
                View available work
              </a>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}