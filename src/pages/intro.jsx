import './intro.css';
import Navbar from '../components/intro/Navbar';
import Hero from '../components/intro/Hero';
import Features from '../components/intro/Features';
import About from '../components/intro/About';
import TechStack from '../components/intro/TechStack';
import CTA from '../components/intro/CTA';
import Footer from '../components/intro/Footer';

export default function BeatDropLanding() {
  return (
    <div className="landing-container" id="top">
      <Navbar />
      <main>
        <Hero />
        <Features />
        <About />
        <TechStack />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
