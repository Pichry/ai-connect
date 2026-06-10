import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { Menu, X, Globe } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { DarkModeToggle } from '../DarkModeToggle';

const navLinks = [
  { name: 'Home', path: '/' },
  { name: 'About', path: '/about' },
  { name: 'Programs', path: '/programs' },
  { name: 'Events', path: '/events' },
  { name: 'Research', path: '/research' },
  { name: 'Advocacy', path: '/advocacy' },
  { name: 'Partners', path: '/partners' },
  { name: 'Team', path: '/team' },
  { name: 'Gallery', path: '/gallery' },
  { name: 'Donate', path: '/donate' },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  const isHome = location.pathname === '/';
  const useWhiteNav = !scrolled && isHome;
  const navText = useWhiteNav ? 'text-white' : 'text-foreground';
  const navMutedText = useWhiteNav ? 'text-white/70' : 'text-muted-foreground';
  const navLinkHover = useWhiteNav ? 'hover:text-white/90' : 'hover:text-accent';
  const navButtonIcon = useWhiteNav ? 'text-white' : 'text-foreground';

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-background/80 backdrop-blur-lg shadow-lg border-b border-border'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform">
              <Globe className="w-7 h-7 text-primary-foreground" />
            </div>
            <div className="flex flex-col">
              <span className={`font-bold text-lg leading-tight ${navText}`}>IBG CBC</span>
              <span className={`text-xs ${navMutedText}`}>Intercultural Bridge Group</span>
            </div>
          </Link>

          <div className="hidden lg:flex items-center gap-8 ml-16">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`relative text-sm font-medium transition-colors ${navLinkHover} ${
                  location.pathname === link.path ? 'text-accent' : navText
                }`}
              >
                {link.name}
                {location.pathname === link.path && (
                  <motion.div
                    layoutId="navbar-indicator"
                    className="absolute -bottom-1 left-0 right-0 h-0.5 bg-accent"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>
            ))}
          </div>

          <div className="hidden lg:flex items-center gap-4">
            <DarkModeToggle iconClassName={navText} />
            <Link
              to="/contact"
              className={`px-5 py-2.5 text-sm font-medium transition-colors ${navText} ${navLinkHover}`}
            >
              Contact
            </Link>
            <Link
              to="/join"
              className="px-5 py-2.5 rounded-lg bg-accent text-accent-foreground hover:bg-accent/90 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
            >
              Join Us
            </Link>
          </div>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden p-2 rounded-lg hover:bg-muted transition-colors"
          >
            {isOpen ? <X className={`w-6 h-6 ${navButtonIcon}`} /> : <Menu className={`w-6 h-6 ${navButtonIcon}`} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="lg:hidden bg-background/95 backdrop-blur-lg border-t border-border"
          >
            <div className="px-4 py-6 space-y-4">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`block py-2 text-base font-medium transition-colors ${
                    location.pathname === link.path ? 'text-accent' : 'text-foreground hover:text-accent'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              <div className="pt-4 space-y-3 border-t border-border">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">Dark Mode</span>
                  <DarkModeToggle />
                </div>
                <Link
                  to="/contact"
                  className="block w-full py-2.5 text-center text-base font-medium text-foreground hover:text-accent transition-colors"
                >
                  Contact
                </Link>
                <Link
                  to="/join"
                  className="block w-full py-2.5 text-center rounded-lg bg-accent text-accent-foreground hover:bg-accent/90 transition-colors"
                >
                  Join Us
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
