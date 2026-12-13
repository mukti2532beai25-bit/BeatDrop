import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CTA() {
  return (
    <section className="landing-shell landing-section">
      <div className="landing-cta">
        <h2 className="landing-heading">Ready to <em>hit play?</em></h2>
        <Link to="/home" className="landing-button">
          Launch web player <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
