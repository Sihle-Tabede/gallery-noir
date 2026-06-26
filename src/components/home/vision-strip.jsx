import styles from '../../styles/home/VisionStrip.module.css';

export function VisionStrip() {
  return (
    <section className={styles.visionStrip}>
      <div className={`container container--wide grid-2 ${styles.visionStrip__grid}`}>
        <div className={`media-frame media-frame--landscape ${styles.visionStrip__media}`}>
          <img
            src="/the_artist/Thee_Artist.jpeg"
            alt="Mara Voss's studio interior filled with canvases and warm light"
            className={styles.visionStrip__image}
          />
          {/* Optional overlay for artistic effect */}
          <div className={styles.visionStrip__overlay} />
        </div>
        <div className={styles.visionStrip__content}>
          <p className="eyebrow">The vision</p>
          <blockquote className={styles.visionStrip__quote}>
            &ldquo;I want the work to feel like a held breath let go — color
            doing what words can&apos;t.&rdquo;
          </blockquote>
          <p className={styles.visionStrip__lead}>
            Every piece starts as a single unplanned mark. From there it&apos;s
            a conversation between intention and accident. The merch carries that
            same energy onto things you can actually live in.
          </p>
        </div>
      </div>
    </section>
  );
}