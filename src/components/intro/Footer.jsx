import { AudioLines } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="landing-footer">
      <div className="landing-shell landing-footer-inner">
        <a href="#top" className="landing-brand">
          <AudioLines className="landing-brand-icon" size={18} aria-hidden="true" />
          BeatDrop
        </a>
        <nav aria-label="Footer navigation" className="landing-footer-links">
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <a href="#tech">Tech</a>
        </nav>
        <small>© 2026 BeatDrop</small>
      </div>
    </footer>
  );
}
