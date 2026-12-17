import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { soundEngine } from '../utils/sound';

interface NavbarProps {
  scrollProgress: number;
}

export function Navbar({ scrollProgress }: NavbarProps) {
  const [hidden, setHidden] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleSectionLink = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    e.preventDefault();
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y > 120 && y > lastY + 4) {
        setHidden(true);
      } else if (y < lastY - 4 || y <= 80) {
        setHidden(false);
      }
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleToggleSound = () => {
    setSoundOn(soundEngine.toggle());
  };

  return (
    <>
      {/* Thin fire-gradient scroll progress line at very top */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-50 h-[2px] bg-white/5 pointer-events-none"
      >
        <div
          className="h-full origin-left transition-transform duration-75"
          style={{
            transform: `scaleX(${Math.max(0, Math.min(1, scrollProgress))})`,
            background: 'linear-gradient(90deg, #E8262B 0%, #FF6B12 52%, #FFC629 100%)',
          }}
        />
      </div>

      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          hidden ? '-translate-y-full' : 'translate-y-0'
        }`}
      >
        <div className="mx-auto flex max-w-[1280px] items-center justify-between px-6 py-5 md:px-10">
          <a
            href="#hero"
            onClick={(e) => handleSectionLink(e, 'hero')}
            className="font-display text-xl font-bold tracking-[-0.03em] text-[#FAFAFA] transition-opacity hover:opacity-85"
          >
            Probin
          </a>

          <nav aria-label="Primary" className="flex items-center gap-5 md:gap-8">
            <ul className="hidden items-center gap-7 text-sm font-medium text-[#FAFAFA]/80 md:flex">
              <li>
                <a
                  href="#work"
                  onClick={(e) => handleSectionLink(e, 'work')}
                  className="transition-colors hover:text-[#FAFAFA]"
                >
                  Work
                </a>
              </li>
              <li>
                <a
                  href="#skills"
                  onClick={(e) => handleSectionLink(e, 'skills')}
                  className="transition-colors hover:text-[#FAFAFA]"
                >
                  Skills
                </a>
              </li>
              <li>
                <a
                  href="#about"
                  onClick={(e) => handleSectionLink(e, 'about')}
                  className="transition-colors hover:text-[#FAFAFA]"
                >
                  About
                </a>
              </li>
              <li>
                <a
                  href="#contact"
                  onClick={(e) => handleSectionLink(e, 'contact')}
                  className="transition-colors hover:text-[#FAFAFA]"
                >
                  Contact
                </a>
              </li>
            </ul>

            <button
              type="button"
              onClick={handleToggleSound}
              aria-pressed={soundOn}
              aria-label={soundOn ? 'Mute ambient wind sound' : 'Enable ambient wind sound'}
              title={soundOn ? 'Sound: On' : 'Sound: Off'}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#0A0908]/60 text-[#FAFAFA]/80 backdrop-blur-md transition-colors hover:border-[#FF6B12]/60 hover:text-[#FAFAFA]"
            >
              {soundOn ? (
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M11 5L6 9H2v6h4l5 4V5z" />
                  <path d="M15.54 8.46a5 5 0 010 7.07" />
                  <path d="M19.07 4.93a10 10 0 010 14.14" />
                </svg>
              ) : (
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M11 5L6 9H2v6h4l5 4V5z" />
                  <line x1="23" y1="9" x2="17" y2="15" />
                  <line x1="17" y1="9" x2="23" y2="15" />
                </svg>
              )}
            </button>

            <a
              href="#contact"
              onClick={(e) => handleSectionLink(e, 'contact')}
              className="rounded-full bg-[#E8262B] px-5 py-2.5 text-sm font-semibold text-[#FAFAFA] transition-all duration-300 hover:bg-[#FF6B12] hover:shadow-[0_0_24px_rgba(255,107,18,0.45)]"
            >
              Let&apos;s talk
            </a>
          </nav>
        </div>
      </header>
    </>
  );
}
