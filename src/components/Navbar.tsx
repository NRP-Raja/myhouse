import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Calendar, ArrowUpRight } from 'lucide-react';

interface NavLink {
  label: string;
  href: string;
}

const NAV_LINKS: NavLink[] = [
  { label: 'Overview', href: '#overview' },
  { label: '3D Model', href: '#model' },
  { label: 'Spaces', href: '#spaces' },
  { label: 'Architecture', href: '#architecture' },
  { label: 'Inquire', href: '#inquire' },
];

const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('#overview');

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 32);

      const offsets = NAV_LINKS.map((link) => {
        const el = document.querySelector(link.href);
        if (!el) return { href: link.href, top: Number.POSITIVE_INFINITY };
        return { href: link.href, top: el.getBoundingClientRect().top };
      });

      const current = offsets
        .filter((item) => item.top <= 180)
        .sort((a, b) => b.top - a.top)[0];

      if (current) {
        setActiveSection(current.href);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    setActiveSection(href);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-[#100f0e]/80 backdrop-blur-xl border-b border-[#D4AF37]/20 shadow-[0_12px_40px_rgba(0,0,0,0.45)]'
          : 'bg-gradient-to-b from-[#0b0a09]/85 via-[#0b0a09]/45 to-transparent border-b border-white/5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="flex items-center justify-between h-20">
          {/* Brand Mark */}
          <a
            href="#overview"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#overview');
            }}
            className="flex items-center gap-3 group shrink-0"
            aria-label="The Himalayan Modern — Home"
          >
            <div className="relative w-9 h-9 flex items-center justify-center">
              <svg
                viewBox="0 0 36 36"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-9 h-9 text-[#D4AF37] transition-transform duration-500 group-hover:scale-105"
              >
                <rect
                  x="1.5"
                  y="1.5"
                  width="33"
                  height="33"
                  stroke="currentColor"
                  strokeOpacity="0.45"
                  strokeWidth="1"
                />
                <path
                  d="M6 26L14 14L19 21L23 15.5L30 26H6Z"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinejoin="miter"
                />
                <line
                  x1="10"
                  y1="29.5"
                  x2="26"
                  y2="29.5"
                  stroke="#8B2F1D"
                  strokeWidth="1.5"
                />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="font-['Cormorant_Garamond',Georgia,serif] text-base sm:text-lg tracking-[0.22em] text-[#F6F2E9] font-semibold uppercase leading-none">
                The Himalayan Modern
              </span>
              <span className="font-['Inter',system-ui,sans-serif] text-[10px] tracking-[0.28em] text-[#D4AF37]/85 uppercase mt-1 leading-none">
                Kathmandu Valley · G+2
              </span>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav
            className="hidden lg:flex items-center gap-8"
            aria-label="Primary Navigation"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.href;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(link.href);
                  }}
                  className={`relative py-2 font-['Inter',system-ui,sans-serif] text-xs tracking-[0.18em] uppercase transition-colors duration-300 ${
                    isActive
                      ? 'text-[#D4AF37]'
                      : 'text-[#F6F2E9]/75 hover:text-[#F6F2E9]'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="navbar-active-indicator"
                      className="absolute left-0 right-0 -bottom-0.5 h-px bg-[#D4AF37]"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Desktop CTA + Mobile Toggle */}
          <div className="flex items-center gap-3">
            <a
              href="#inquire"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#inquire');
              }}
              className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 bg-[#D4AF37] hover:bg-[#e1bf4d] text-[#0b0a09] font-['Inter',system-ui,sans-serif] text-[11px] font-semibold tracking-[0.16em] uppercase transition-all duration-300 shadow-[0_0_24px_rgba(212,175,55,0.22)] hover:shadow-[0_0_32px_rgba(212,175,55,0.38)]"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Book Private Tour</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 border border-[#D4AF37]/30 bg-[#100f0e]/70 text-[#F6F2E9] hover:border-[#D4AF37] transition-colors"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden overflow-hidden border-b border-[#D4AF37]/20"
            style={{ backgroundColor: 'rgba(16, 15, 14, 0.94)', backdropFilter: 'blur(20px)' }}
          >
            <div className="px-6 py-6 flex flex-col gap-2">
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.href;
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(link.href);
                    }}
                    className={`flex items-center justify-between py-3 border-b border-white/5 font-['Inter',system-ui,sans-serif] text-xs tracking-[0.2em] uppercase transition-colors ${
                      isActive ? 'text-[#D4AF37]' : 'text-[#F6F2E9]/80 hover:text-[#F6F2E9]'
                    }`}
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight className="w-4 h-4 opacity-60" />
                  </a>
                );
              })}
              <a
                href="#inquire"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick('#inquire');
                }}
                className="mt-4 inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[#D4AF37] text-[#0b0a09] font-['Inter',system-ui,sans-serif] text-xs font-semibold tracking-[0.18em] uppercase"
              >
                <Calendar className="w-4 h-4" />
                <span>Book Private Tour</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
