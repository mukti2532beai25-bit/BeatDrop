const techItems = [
  { title: 'React', description: 'Builds the player and the listening interface.' },
  { title: 'Spotify Web API', description: 'Finds tracks and loads your saved songs.' },
  { title: 'Spotify Web Playback SDK', description: 'Streams music in the browser.' },
];

export default function TechStack() {
  return (
    <section id="tech" className="landing-shell landing-section landing-tech">
      <h2 className="landing-heading">Under the <em>hood.</em></h2>
      <dl className="landing-tech-list">
        {techItems.map(({ title, description }) => (
          <div key={title}>
            <dt>{title}</dt>
            <dd>{description}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
