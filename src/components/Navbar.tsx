import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useStore } from '../context/StoreContext';

interface NavbarProps {
  onNavigateHome: () => void;
  onOpenSearch: () => void;
  onSelectSection: (sectionId: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onNavigateHome,
  onOpenSearch,
  onSelectSection,
}) => {
  const { settings, cartCount, setCartOpen } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bannerVisible, setBannerVisible] = useState(true);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { id: 'destaques', label: 'Destaques' },
    { id: 'colecao', label: 'Coleção' },
    { id: 'sobre', label: 'A Maison' },
    { id: 'contato', label: 'Contato' },
  ];

  const handleNavClick = (id: string) => {
    setMobileMenuOpen(false);
    onSelectSection(id);
  };

  return (
    <div className="fixed top-0 inset-x-0 z-40">
      {bannerVisible && settings.announcementBar && (
        <div className="bg-[#5C0A0A] text-[#FAF8F5] h-8 px-4 flex items-center justify-center relative text-[11px] tracking-[0.08em]">
          <p className="truncate max-w-[88vw]">{settings.announcementBar}</p>
          <button
            type="button"
            aria-label="Fechar aviso"
            onClick={() => setBannerVisible(false)}
            className="absolute right-3 p-1 text-[#E8D5B0] hover:text-white transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <header
        className={`relative h-16 md:h-[72px] px-4 md:px-10 lg:px-14 flex items-center justify-between gap-8 transition-all duration-300 ${
          scrolled
            ? 'bg-[#FAF8F5]/96 backdrop-blur-md shadow-[0_8px_30px_-20px_rgba(22,17,16,0.28)] border-b border-[#E6DBD0]'
            : 'bg-[#FAF8F5]/92 backdrop-blur-sm border-b border-[#E6DBD0]/65'
        }`}
      >
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={onNavigateHome}
          aria-label="Pantiê Lingerie - Início"
          className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5C0A0A] rounded-sm shrink-0 transition-opacity hover:opacity-85"
        >
          <BrandLogo tone="bordeaux" size="md" />
        </button>

        {/* Zone 2: 4 single-line editorial nav links */}
        <nav className="hidden md:flex items-center gap-8 text-[13px] font-medium tracking-[0.04em] text-[#282120]">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className="whitespace-nowrap shrink-0 relative py-1 hover:text-[#5C0A0A] transition-colors after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[1px] after:bg-[#5C0A0A] hover:after:w-full after:transition-all after:duration-300"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Search trigger + Primary bag CTA */}
        <div className="flex items-center gap-2.5 md:gap-4 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Buscar produtos"
            className="p-2 text-[#282120] hover:text-[#5C0A0A] transition-colors whitespace-nowrap shrink-0"
          >
            <Search className="w-[18px] h-[18px]" strokeWidth={1.6} />
          </button>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label="Abrir sacola de compras"
            className="btn-luxury inline-flex items-center gap-2 px-4 py-2 bg-[#5C0A0A] text-[#FAF8F5] text-xs font-medium tracking-[0.06em] hover:bg-[#3F0606] transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.7} />
            <span className="hidden sm:inline">Sacola</span>
            <span className="text-[#E8D5B0]">({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Menu"
            className="md:hidden p-2 text-[#161110] hover:text-[#5C0A0A] transition-colors shrink-0"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Hairline scroll progress bar in champagne gold */}
        <motion.div
          style={{ scaleX }}
          className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#5C0A0A] via-[#C9A96E] to-[#5C0A0A] origin-left pointer-events-none"
        />
      </header>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="md:hidden bg-[#FAF8F5]/98 backdrop-blur-md border-b border-[#E6DBD0] px-6 py-5 flex flex-col gap-3"
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className="text-left text-lg font-serif text-[#161110] hover:text-[#5C0A0A] py-2 border-b border-[#E6DBD0]/60 last:border-none"
              >
                {item.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
