import { toMediaHtml, toMediaUrl } from '../api/client';

const blogPostEntries = [
  {
    slug: 'new-works-in-progress',
    title: 'New portraits in progress',
    date: '2026-06-15',
    category: 'Studio update',
    excerpt: 'A closer look at the yellow portrait series and the layers of ink, charcoal, and colour taking shape in the studio.',
    image: '/media/studio/artist/artist-at-work-portrait-series.webp',
    content: `
      <p>The studio has been busy with a new group of portraits centred on childhood, confidence, and the small details that make a person immediately recognisable.</p>
      <p>I begin with a loose ink structure before introducing charcoal and acrylic. Yellow has become an important ground in these works: it brings warmth, but it also gives the black line something strong to work against.</p>
      <img
        src="/media/studio/process/mark-making-process-01.webp"
        alt="Mncedisi Simelane's paint-marked hand beside a portrait in progress"
      />
      <p>I am keeping the revisions visible. Smudges, changes of direction, and handwritten fragments are part of the finished surface because they record how the image found its final form.</p>
    `,
    readTime: '3 min read',
  },
  {
    slug: 'the-merch-process',
    title: 'From portrait to wearable edition',
    date: '2026-06-01',
    category: 'Process',
    excerpt: 'How a finished portrait is prepared for a limited tee or tote without flattening the texture and character of the original.',
    image: '/media/merch/process/portrait-back-print-production.webp',
    content: `
      <p>Every studio edition begins with one finished artwork. I test several placements before choosing the crop, scale, and garment colour that give the portrait enough space to breathe.</p>
      <p>The irregular edges, pen marks, and shifts in tone are intentionally retained. The aim is not to turn the artwork into a logo, but to let the wearable piece carry the same hand-made character as the paper original.</p>
      <p>Each release is produced in a small batch. That slower rhythm gives the studio time to check print quality and keep the edition connected to the work that inspired it.</p>
    `,
    readTime: '4 min read',
  },
  {
    slug: 'community-exhibition-diary',
    title: 'A gallery built with community',
    date: '2026-06-20',
    category: 'Exhibition diary',
    excerpt: 'Reflections from an open display where portraits, collectors, friends, and new conversations shared the same space.',
    image: '/media/studio/exhibitions/community-exhibition-group.webp',
    content: `
      <p>Showing the work outside the studio changes it. People recognise gestures, places, and expressions that connect the portraits to their own memories.</p>
      <p>The most valuable part of the day was hearing those stories. The exhibition became less about explaining the work and more about creating room for visitors to bring their own experiences to it.</p>
      <p>That exchange is now shaping what comes next: more public displays, more drawings made from everyday encounters, and a growing archive that remains rooted in the people around it.</p>
    `,
    readTime: '5 min read',
  },
];

export const blogPosts = blogPostEntries.map((post) => ({
  ...post,
  image: toMediaUrl(post.image),
  content: toMediaHtml(post.content),
}));
