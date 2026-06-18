import { PageHeader } from '../../components/home/page-header';
import { Button } from '../../components/ui/button';

const values = [
  {
    title: 'Mark-making first',
    body: 'Every piece begins with gesture. I chase the honest, unrepeatable mark before anything resolves into an image.',
  },
  {
    title: 'Color as feeling',
    body: 'Cobalt against vermillion, cream holding the tension. Color is the emotional language of the work, never decoration.',
  },
  {
    title: 'Art you can live with',
    body: 'From originals to small-batch wearables, the goal is the same: work that earns a place in your everyday life.',
  },
];

const timeline = [
  { year: '2018', text: 'First studio practice established; early abstract series begins.' },
  { year: '2021', text: 'First solo exhibition of large-scale paintings.' },
  { year: '2023', text: 'Launched the drawings series in pen, ink and charcoal.' },
  { year: '2024', text: 'Introduced wearable art — small-batch printed merch.' },
];

export default function AboutPage() {
  return (
    <div className="about-page section">
      <PageHeader
        eyebrow="About & Vision"
        title="Painting is how I make sense of the noise."
        description="I'm an independent artist working across abstract painting, drawing, and wearable art. This is the studio, the process, and where it's all headed."
      />

      <section className="container container--medium about-page__layout section">
        <div className="about-page__image media-frame media-frame--portrait">
          <img
            src="/the_artist/Artist_2.jpeg"
            alt="The artist at work in the studio, surrounded by canvases"
            className="media-frame__image"
          />
        </div>
        <div className="about-page__copy stack stack--md">
          <h2 className="section-title">
            The studio
          </h2>
          <p className="about-page__body">
            My work lives at the meeting point of control and accident. I build surfaces in
            layers — gestural underpaintings, scraped-back color fields, and final marks made
            fast and instinctively. The paintings are big and loud; the drawings are quiet and
            exact. Together they map the same restless curiosity.
          </p>
          <p className="about-page__body">
            Everything is made by hand in a small studio. Originals are one-of-a-kind, and the
            merch is printed in limited runs from prints of those same originals, so the
            wearable work stays close to the source.
          </p>
        </div>
      </section>

      <section className="container container--medium section">
        <h2 className="section-title">
          What I believe
        </h2>
        <div className="about-page__values">
          {values.map((v) => (
            <div
              key={v.title}
              className="about-page__value-card stack stack--sm"
            >
              <h3 className="about-page__value-title">
                {v.title}
              </h3>
              <p className="about-page__body">{v.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="about-page__quote">
          <img
            src="/art/studio.png"
            alt="The artist's studio interior with paintings and easels"
            className="media-frame__image"
          />
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(10, 10, 12, 0.42)' }} />
          <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', padding: '1.5rem' }}>
            <blockquote className="about-page__quote-text">
              {'"I want the work to feel like a held breath — bold, alive, and a little unresolved."'}
            </blockquote>
          </div>
        </div>
      </section>

      <section className="container container--narrow section">
        <h2 className="section-title">
          The journey so far
        </h2>
        <ol className="about-page__timeline">
          {timeline.map((item) => (
            <li key={item.year} className="about-page__timeline-item">
              <span className="about-page__timeline-year">
                {item.year}
              </span>
              <p className="about-page__body">{item.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="container container--narrow section">
        <div className="stack stack--sm" style={{ textAlign: 'center' }}>
        <h2 className="section-title">
          Let&apos;s make something happen
        </h2>
        <p className="about-page__body">
          Interested in an original, a commission, or stocking the merch? I&apos;d love to hear
          from you.
        </p>
        <div className="about-page__cta" style={{ marginTop: '1.5rem' }}>
          <Button asChild size="lg">
            <a href="/contact">Get in touch</a>
          </Button>
          <Button asChild size="lg" variant="outline">
            <a href="/marketplace">View available work</a>
          </Button>
        </div>
        </div>
      </section>
    </div>
  );
}