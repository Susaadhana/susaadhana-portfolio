import { Component, lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import Intro from './components/Intro.jsx';
import Hero from './components/Hero.jsx';
import Nav from './components/Nav.jsx';

import About from './components/About.jsx';
import Skills from './components/Skills.jsx';
import Projects from './components/Projects.jsx';
import Journey from './components/Journey.jsx';
import Achievements from './components/Achievements.jsx';
import Contact from './components/Contact.jsx';
import AdminDashboard from './components/AdminDashboard.jsx';

const Cosmos = lazy(() => import('./components/Cosmos.jsx'));

class CanvasBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <div className="cosmos-fallback" aria-hidden="true" /> : this.props.children;
  }
}

function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}



export default function App() {
  if (window.location.pathname.replace(/\/$/, '') === '/admin') return <AdminDashboard />;
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seen = (() => {
    try {
      return sessionStorage.getItem('introSeen') === '1';
    } catch {
      return false;
    }
  })();

  const [introDone, setIntroDone] = useState(seen);
  const [webgl] = useState(webglAvailable);

  const finish = useCallback(() => {
    try {
      sessionStorage.setItem('introSeen', '1');
    } catch {
      /* storage unavailable */
    }
    setIntroDone(true);
  }, []);

  useEffect(() => {
    if (introDone) return undefined;
    const t = setTimeout(finish, reduced ? 1800 : 5200);
    return () => clearTimeout(t);
  }, [introDone, finish, reduced]);

  return (
    <>
      <div className="cosmos-layer">
        {webgl ? (
          <CanvasBoundary>
            <Suspense fallback={null}>
              <Cosmos reveal reduced={reduced} />
            </Suspense>
          </CanvasBoundary>
        ) : (
          <div className="cosmos-fallback" aria-hidden="true" />
        )}
        <div className="cosmos-vignette" />
      </div>

      <AnimatePresence>{!introDone && <Intro onSkip={finish} reduced={reduced} />}</AnimatePresence>

      <Nav visible={introDone} />
      <main>
        <Hero visible={introDone} />
        <About />
        <Skills />
        <Projects />
        <Journey />
        <Achievements />
        <Contact />
      </main>
    </>
  );
}
