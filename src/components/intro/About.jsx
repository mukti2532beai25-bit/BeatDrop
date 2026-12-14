import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function About() {
  return (
    <section id="about" className="landing-shell landing-section">
      <div className="landing-about">
        <img
          src="https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=600&q=80"
          alt="Smartphone on a desk"
          width={600}
          height={400}
          loading="lazy"
        />
        <div className="landing-about-copy">
          <h2 className="landing-heading">Your BeatDrop library, <em>in one place.</em></h2>
          <p>Connect BeatDrop to bring your saved tracks into BeatDrop. Songs you heart in BeatDrop stay in this browser, ready for your next listening session.</p>
          <Link to="/login" className="landing-explore">
            Connect BeatDrop <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
