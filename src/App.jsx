import PaperPlane from './components/PaperPlane';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Projects from './components/Projects';
import Skills from './components/Skills';
import Experience from './components/Experience';
import Contact from './components/Contact';
import Footer from './components/Footer';

export default function App() {
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <PaperPlane />
      <div className="page">
        <Navbar />
        <main id="main">
          <div className="wrap">
            <Hero />
            <About />
            <Projects />
            <Skills />
            <Experience />
            <Contact />
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
}
