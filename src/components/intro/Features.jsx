import { Headphones, Heart, Search } from 'lucide-react';

const features = [
  {
    icon: Search,
    title: 'Search BeatDrop',
    description: 'Find tracks by song name, artist, or the album you have in mind.',
  },
  {
    icon: Heart,
    title: 'Keep your favorites',
    description: 'Tap the heart to add a track to Liked Songs and pick it up again later.',
  },
  {
    icon: Headphones,
    title: 'Play in your browser',
    description: 'Listen and control playback in the web player with BeatDrop Premium.',
  },
];

export default function Features() {
  return (
    <section id="features" className="landing-shell landing-section">
      <h2 className="landing-heading">Find it. Save it. <em>Play it.</em></h2>
      <div className="landing-feature-grid">
        {features.map(({ icon: Icon, title, description }) => (
          <article className="landing-feature" key={title}>
            <div className="landing-feature-icon"><Icon size={22} aria-hidden="true" /></div>
            <h3>{title}</h3>
            <p>{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
