import { ArrowDown, ArrowRight, ArrowUpRight, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Hero() {
  return (
    <section className="landing-hero" aria-labelledby="landing-title">
      <div className="landing-shell landing-hero-grid">
        <div className="landing-hero-copy">
          <h1 id="landing-title">
            The rhythm in your head. <em>On repeat.</em>
          </h1>
          <p>Find your next favorite on BeatDrop, save the songs you love, and listen right in your browser.</p>
          <div className="landing-actions">
            <Link to="/login" className="landing-button">
              Start listening <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <a href="#features" className="landing-explore">
              Explore features <ArrowDown size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className="landing-hero-photo">
          <img
            src="https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=800&q=80"
            alt="Recording studio with guitars and a mixing console"
            width={800}
            height={533}
            fetchPriority="high"
          />
          <Link to="/library" className="landing-likes-link">
            <span className="landing-likes-icon"><Heart size={20} aria-hidden="true" /></span>
            <span><strong>Liked Songs</strong><small>BeatDrop saves and browser likes</small></span>
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
