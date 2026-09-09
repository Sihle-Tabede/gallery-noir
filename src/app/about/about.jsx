import { Link } from 'react-router-dom';
import { SEO } from '../../components/ui/seo';
import { PageHeader } from '../../components/home/page-header';
import { toMediaUrl } from '../../api/client';
import styles from '../../styles/app/AboutPage.module.css';

const values = [
  {
    title: 'People before polish',
    body: 'Every work begins with a person, a memory, or an ordinary scene worth looking at again. The mark stays loose enough to keep that first feeling alive.',
  },
  {
    title: 'Colour as feeling',
    body: 'Yellow, orange, red and blue carry mood as much as the expressions do. Colour is part of the story, never decoration.',
  },
  {
    title: 'Art you can live with',
    body: 'From originals to small‑batch wearables, the goal is the same: work that earns a place in your everyday life.',
  },
];

const timeline = [
  { year: '2018', text: 'A regular drawing practice takes shape around portrait studies and daily observation.' },
  { year: '2021', text: 'The work expands into larger mixed-media portraits and public displays.' },
  { year: '2023', text: 'Childhood, community and remembered places become the centre of a new body of work.' },
  { year: '2024', text: 'Gallery Noir introduces limited wearable editions drawn directly from the portrait archive.' },
];

export default function AboutPage() {
  return (
    <>
      <SEO
        title="The artist & studio"
        description="Learn about Mncedisi Simelane, the studio practice, and the vision behind Gallery Noir — mixed-media portraiture, drawing, and wearable editions rooted in South African life."
        url="https://gallery-noir.art/about"
      />
      <div className={styles.aboutPage}>
        <PageHeader
          eyebrow="About & Vision"
          title="Portraits of childhood, memory, and becoming."
          description="I'm an independent artist working across mixed-media portraiture, drawing, and wearable editions. This is the studio, the process, and the growing archive behind Gallery Noir."
        />

        {/* Studio section with image and copy */}
        <section className={`container container--medium section ${styles.aboutPage__layout}`}>
          <figure className={`media-frame media-frame--portrait ${styles.aboutPage__image}`}>
            <img
              src={toMediaUrl('/media/studio/artist/artist-with-orange-series.webp')}
              alt="Mncedisi Simelane in the studio with the orange portrait series"
              className="media-frame__image"
              loading="lazy"
            />
          </figure>
          <div className={styles.aboutPage__copy}>
            <h2 className="section-title">The studio</h2>
            <p className={styles.aboutPage__body}>
              My work begins with people and the details that make a life recognisable: a school
              uniform, a street game, a hairstyle, a held gaze. Ink and charcoal establish the
              structure; acrylic, pastel and handwritten fragments bring memory and feeling into
              the image.
            </p>
            <p className={styles.aboutPage__body}>
              Everything is made by hand in a small studio. Originals are one-of-a-kind, and the
              wearable editions are produced in limited runs from the same portrait archive, so
              every piece stays visibly connected to its source.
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
              src={toMediaUrl('/media/studio/installations/public-gallery-installation.webp')}
              alt="A public Gallery Noir installation showing a panoramic series of framed works"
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
          <div className={styles.aboutPage__ctaIntro}>
            <h2 className="section-title">Let's make something happen</h2>
            <p className={styles.aboutPage__body}>
              Interested in an original, a commission, or stocking the merch? I'd love to hear
              from you.
            </p>
            <div className={styles.aboutPage__cta}>
              <Link to="/contact" className="button button--default button--lg">
                Get in touch
              </Link>
              <Link to="/marketplace" className="button button--outline button--lg">
                View available work
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
