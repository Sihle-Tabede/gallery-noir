export function VisionStrip() {
  return (
    <section className="vision-strip">
      <div className="container container--wide grid-2" style={{ gap: 0 }}>
        <div className="vision-strip__media media-frame media-frame--landscape" style={{ minHeight: '18rem' }}>
          <img
            src="/the_artist/Thee_Artist.jpeg"
            alt="Mara Voss's studio interior filled with canvases and warm light"
            className="media-frame__image"
          />
        </div>
        <div className="vision-strip__content">
          <p className="eyebrow">
            The vision
          </p>
          <blockquote className="vision-strip__quote">
            &ldquo;I want the work to feel like a held breath let go — color
            doing what words can&apos;t.&rdquo;
          </blockquote>
          <p className="vision-strip__lead">
            Every piece starts as a single unplanned mark. From there it&apos;s
            a conversation between intention and accident. The merch carries that
            same energy onto things you can actually live in.
          </p>
        </div>
      </div>
    </section>
  );
}