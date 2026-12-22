import { Link } from 'react-router-dom';
import { LuArrowRight } from 'react-icons/lu';
import { site } from '../config/site';
import { PageHeader } from '../components/layout/PageHeader';
import { SectionHeading } from '../components/layout/SectionHeading';
import { Seo } from '../components/ui/Seo';
import { padIndex } from '../lib/format';
import styles from './AboutPage.module.css';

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
    body: 'From originals to small-batch wearables, the goal is the same: work that earns a place in your everyday life.',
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
      <Seo
        title="The artist"
        description={`About ${site.artist}, the studio practice and the vision behind Gallery Noir: mixed-media portraiture, drawing and wearable editions rooted in South African life.`}
      />
      <PageHeader
        eyebrow="The artist"
        title="Portraits of childhood, memory and becoming."
        description="An independent practice working across mixed-media portraiture, drawing and wearable editions, from a small studio in Pongola, KwaZulu-Natal."
      />

      <section className="section">
        <div className={`container ${styles.studio}`}>
          <figure className="frame frame--portrait">
            <img
              src="/media/studio/artist/artist-with-orange-series.webp"
              alt={`${site.artist} in the studio with the orange portrait series`}
              loading="lazy"
            />
          </figure>
          <div className={styles.studioCopy}>
            <p className="eyebrow">The studio</p>
            <p className={styles.statement}>
              My work begins with people and the details that make a life recognisable: a school
              uniform, a street game, a hairstyle, a held gaze.
            </p>
            <div className={`prose ${styles.studioBody}`}>
              <p>
                Ink and charcoal establish the structure; acrylic, pastel and handwritten fragments
                bring memory and feeling into the image.
              </p>
              <p>
                Everything is made by hand in a small studio. Originals are one of a kind, and the
                wearable editions are produced in limited runs from the same portrait archive, so
                every piece stays visibly connected to its source.
              </p>
            </div>
            <p className={styles.signature}>— {site.artist}</p>
          </div>
        </div>
      </section>

      <section className="section section--bordered">
        <div className="container">
          <SectionHeading eyebrow="Principles" title="What the work stands for" />
          <ol className={styles.values}>
            {values.map((value, index) => (
              <li key={value.title} className={styles.value}>
                <span className={styles.valueIndex}>{padIndex(index + 1)}</span>
                <h3 className="h3">{value.title}</h3>
                <p className="muted">{value.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={styles.quoteBand}>
        <img
          src="/media/studio/installations/public-gallery-installation.webp"
          alt="A public Gallery Noir installation showing a panoramic series of framed works"
          loading="lazy"
        />
        <blockquote className={`container container--medium ${styles.quote}`}>
          “I want the work to feel like a held breath — bold, alive, and a little unresolved.”
        </blockquote>
      </section>

      <section className="section">
        <div className={`container ${styles.journey}`}>
          <SectionHeading eyebrow="Timeline" title="The journey so far" />
          <ol className={styles.timeline}>
            {timeline.map((item) => (
              <li key={item.year}>
                <span className={styles.year}>{item.year}</span>
                <p>{item.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section tone-deep">
        <div className={`container ${styles.cta}`}>
          <h2 className="h2">Interested in an original, a commission or stocking the editions?</h2>
          <div className={styles.ctaActions}>
            <Link to="/contact" className="button button--primary button--lg">
              Get in touch <LuArrowRight className="icon icon--sm" aria-hidden="true" />
            </Link>
            <Link to="/shop?dept=originals" className="button button--outline button--lg">View available works</Link>
          </div>
        </div>
      </section>
    </>
  );
}
