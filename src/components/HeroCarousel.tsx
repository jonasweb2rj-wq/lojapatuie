import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { HERO_MEDIA } from '../data/seedProducts';
import { useStore } from '../context/StoreContext';
import { Product } from '../types/store';

interface HeroCarouselProps {
  onExploreClick: () => void;
  onSelectCategory: (category: string) => void;
  onSelectProduct?: (product: Product) => void;
}

interface HeroSlide {
  id: string;
  kicker: string;
  items: Product[];
}

const SLIDE_SIZE = 3;
const MAX_SLIDES = 4;

const HeroPanelImage: React.FC<{
  src: string;
  alt: string;
  priority?: boolean;
  delayClass?: string;
}> = ({ src, alt, priority = false, delayClass = '' }) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <img
        src={HERO_MEDIA.main}
        alt={alt}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover object-center"
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      fetchPriority={priority ? 'high' : 'auto'}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover object-center animate-ken-burns ${delayClass}`}
    />
  );
};

export const HeroCarousel: React.FC<HeroCarouselProps> = ({
  onExploreClick,
  onSelectCategory,
  onSelectProduct,
}) => {
  const { products, settings } = useStore();
  const [index, setIndex] = useState(0);

  // Build full-bleed triptych slides directly from live registered products
  const slides = useMemo<HeroSlide[]>(() => {
    const withImages = products.filter(
      (p) => p.images && p.images.length > 0 && Boolean(p.images[0])
    );

    // Prioritize featured + available products so the Hero showcases the best of the catalog
    const prioritized = [...withImages].sort((a, b) => {
      if (a.status !== b.status) return a.status === 'Disponível' ? -1 : 1;
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return (b.salesCount || 0) - (a.salesCount || 0);
    });

    if (prioritized.length === 0) return [];

    const kickers = [
      'Coleção em Destaque · 2026',
      'Peças Selecionadas do Catálogo',
      'Coleção Exclusiva Pantiê',
      'Favoritas das Nossas Clientes',
    ];

    const built: HeroSlide[] = [];
    for (let i = 0; i < prioritized.length && built.length < MAX_SLIDES; i += SLIDE_SIZE) {
      const chunk = prioritized.slice(i, i + SLIDE_SIZE);
      // Pad with start items if the last slide has fewer than 3 products
      while (chunk.length < SLIDE_SIZE && prioritized.length >= 1) {
        chunk.push(prioritized[chunk.length % prioritized.length]);
      }
      built.push({
        id: `hero-products-${built.length}`,
        kicker: kickers[built.length % kickers.length],
        items: chunk,
      });
    }
    return built;
  }, [products]);

  const safeIndex = slides.length > 0 ? index % slides.length : 0;

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const current = slides[safeIndex];

  const quickCollections = [
    { label: 'Conjuntos sem bojo', cat: 'Conjuntos sem bojo' },
    { label: 'Kits Especiais', cat: 'Kits' },
    { label: 'Pijamas & Baby Doll', cat: 'Pijamas' },
  ];

  return (
    <section
      id="inicio"
      className="relative w-full min-h-[82vh] md:min-h-[88vh] mt-24 md:mt-[104px] overflow-hidden bg-[#161110] flex items-end md:items-center"
    >
      {/* Dynamic full-bleed background built from real registered product photos */}
      <AnimatePresence mode="wait">
        {current ? (
          <motion.div
            key={current.id}
            initial={{ opacity: 0.25 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0.2 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 grid grid-cols-1 md:grid-cols-3 bg-[#161110]"
          >
            {current.items.map((product, panelIdx) => (
              <div
                key={`${current.id}-${product.id}-${panelIdx}`}
                className={`relative h-full w-full overflow-hidden ${
                  panelIdx > 0 ? 'hidden md:block border-l border-[#E8D5B0]/20' : 'block'
                }`}
              >
                <HeroPanelImage
                  src={product.images[0]}
                  alt={product.name}
                  priority={safeIndex === 0 && panelIdx === 0}
                />
                {/* Soft inner vignette per panel for editorial depth */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#120C0B]/40 via-transparent to-[#120C0B]/20 pointer-events-none" />
              </div>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="hero-fallback"
            initial={{ opacity: 0.4 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0"
          >
            <img
              src={HERO_MEDIA.main}
              alt="Campanha Pantiê Lingerie"
              referrerPolicy="no-referrer"
              fetchPriority="high"
              className="w-full h-full object-cover object-center animate-ken-burns"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Measured contrast scrim keeping right-side product photos clearly visible */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#120C0B]/92 via-[#161110]/68 to-[#161110]/25 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#120C0B]/80 via-transparent to-[#120C0B]/22 pointer-events-none" />

      {/* Hairline inner editorial frame (desktop) */}
      <div className="hidden lg:block absolute inset-6 border border-[#E8D5B0]/20 pointer-events-none z-10" />

      {/* Foreground campaign copy */}
      <div className="relative z-10 w-full max-w-[1360px] mx-auto px-6 md:px-14 lg:px-20 pt-20 pb-28 md:py-24 pointer-events-none">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-xl pointer-events-auto"
        >
          <p className="text-[11px] tracking-[0.26em] uppercase text-[#E8D5B0] mb-5 flex items-center gap-3">
            <span className="w-8 h-px bg-[#C9A96E]" aria-hidden="true" />
            <span>{current?.kicker || 'Haute Lingerie · Coleção 2026'}</span>
          </p>

          <h1 className="font-serif font-normal text-[#FAF8F5] text-[clamp(2.55rem,5.2vw,4.5rem)] leading-[1.06] tracking-[-0.015em] drop-shadow-[0_2px_18px_rgba(0,0,0,0.45)]">
            {settings.heroTitle}
          </h1>

          <p className="mt-6 text-[15px] md:text-[17px] leading-relaxed text-[#F3EFEA]/92 max-w-lg font-light">
            {settings.heroSubtitle}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={onExploreClick}
              className="btn-luxury group inline-flex items-center gap-3.5 px-8 py-4 bg-[#FAF8F5] text-[#161110] text-xs font-medium tracking-[0.16em] uppercase hover:bg-[#E8D5B0] transition-colors whitespace-nowrap"
            >
              <span>{settings.heroCtaText || 'Explorar Coleção'}</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>

            {current && current.items[0] && onSelectProduct && (
              <button
                type="button"
                onClick={() => onSelectProduct(current.items[0])}
                className="px-2 py-3 text-xs tracking-[0.14em] uppercase text-[#E8D5B0] border-b border-[#E8D5B0]/50 hover:border-[#FAF8F5] hover:text-[#FAF8F5] transition-colors whitespace-nowrap"
              >
                Ver {current.items[0].name}
              </button>
            )}
          </div>
        </motion.div>
      </div>

      {/* Bottom strip: quick categories + interactive names of the registered products shown */}
      <div className="absolute bottom-0 inset-x-0 z-20 px-6 md:px-14 lg:px-20 pb-6 md:pb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="hidden sm:flex flex-col gap-2">
          {current && onSelectProduct && (
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#E8D5B0]/90">
              <span className="uppercase tracking-[0.14em] text-[#FAF8F5]/65 mr-1">
                No fundo:
              </span>
              {current.items.map((item, idx) => (
                <React.Fragment key={`cap-${item.id}-${idx}`}>
                  {idx > 0 && <span className="text-[#E8D5B0]/40" aria-hidden="true">·</span>}
                  <button
                    type="button"
                    onClick={() => onSelectProduct(item)}
                    className="font-serif italic text-[13px] hover:text-white underline-offset-4 hover:underline transition-colors whitespace-nowrap"
                  >
                    {item.name}
                  </button>
                </React.Fragment>
              ))}
            </div>
          )}

          <div className="flex items-center gap-5 text-[10px] tracking-[0.16em] uppercase text-[#F3EFEA]/70">
            {quickCollections.map((item, idx) => (
              <React.Fragment key={item.cat}>
                {idx > 0 && <span className="text-[#E8D5B0]/35" aria-hidden="true">·</span>}
                <button
                  type="button"
                  onClick={() => onSelectCategory(item.cat)}
                  className="hover:text-[#E8D5B0] transition-colors whitespace-nowrap"
                >
                  {item.label}
                </button>
              </React.Fragment>
            ))}
          </div>
        </div>

        {slides.length > 1 && (
          <div className="flex items-center gap-3 ml-auto">
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev - 1 + slides.length) % slides.length)}
              aria-label="Slide anterior"
              className="w-9 h-9 border border-[#FAF8F5]/30 text-[#FAF8F5] hover:bg-[#FAF8F5]/15 flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  aria-label={`Ir para slide ${idx + 1}`}
                  onClick={() => setIndex(idx)}
                  className="relative w-9 h-[3px] bg-[#FAF8F5]/25 overflow-hidden"
                >
                  {idx === safeIndex && (
                    <span
                      key={`bar-${safeIndex}`}
                      className="absolute inset-0 bg-[#E8D5B0] animate-slide-progress"
                    />
                  )}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setIndex((prev) => (prev + 1) % slides.length)}
              aria-label="Próximo slide"
              className="w-9 h-9 border border-[#FAF8F5]/30 text-[#FAF8F5] hover:bg-[#FAF8F5]/15 flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
