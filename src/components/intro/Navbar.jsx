import { ArrowUpRight, AudioLines } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Navbar() {
  return (
    <header className="landing-header">
      <nav className="landing-shell landing-nav" aria-label="Main navigation">
        <a href="#top" className="landing-brand">
          <AudioLines className="landing-brand-icon" size={18} aria-hidden="true" />
          BeatDrop
        </a>
        <div className="landing-nav-links">
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <a href="#tech">Tech</a>
        </div>
        <Link to="/login" className="landing-login">
          Log in <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </nav>
    </header>
  );
}
