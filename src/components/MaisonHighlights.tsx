import React, { useRef } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Gift, MessageCircle, ShieldCheck, Sparkles } from 'lucide-react';
import { HERO_MEDIA } from '../data/seedProducts';
import { Product } from '../types/store';
import { formatBRL } from '../lib/format';
import { ProductImage } from './ProductImage';

interface MaisonHighlightsProps {
  featuredProducts: Product[];
  onSelectProduct: (product: Product) => void;
  onSelectCategory: (category: string) => void;
}

const MARQUEE_PHRASES = [
  'O look começa pela lingerie',
  'Envio discreto em todo o Brasil',
  'Peças de alto padrão',
  'Atendimento exclusivo pelo WhatsApp',
  'Acabamento em renda antialérgica',
];

const SERVICE_PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Envio Discreto',
    desc: 'Embalagem neutra e lacrada para sua total privacidade.',
  },
  {
    icon: Sparkles,
    title: 'Alta Delicadeza',
    desc: 'Rendas macias, suéde aveludado e algodão selecionado.',
  },
  {
    icon: MessageCircle,
    title: 'Consultoria Íntima',
    desc: 'Atendimento próximo no WhatsApp para ajudar no tamanho ideal.',
  },
  {
    icon: Gift,
    title: 'Pronto para Presentear',
    desc: 'Apresentação cuidadosa em cada peça enviada.',
  },
];

export const MaisonHighlights: React.FC<MaisonHighlightsProps> = ({
  featuredProducts,
  onSelectProduct,
  onSelectCategory,
}) => {
  const railRef = useRef<HTMLDivElement>(null);

  const scrollRail = (dir: 'prev' | 'next') => {
    const el = railRef.current;
    if (!el) return;
    const distance = Math.min(el.clientWidth * 0.78, 620);
    el.scrollBy({ left: dir === 'next' ? distance : -distance, behavior: 'smooth' });
  };

  return (
    <>
      {/* Sleek GPU Marquee Ribbon */}
      <div className="marquee-wrapper bg-[#5C0A0A] text-[#E8D5B0] border-y border-[#3F0606] py-3.5 overflow-hidden select-none">
        <div className="animate-maison-marquee flex items-center gap-12 whitespace-nowrap">
          {[...MARQUEE_PHRASES, ...MARQUEE_PHRASES, ...MARQUEE_PHRASES, ...MARQUEE_PHRASES].map(
            (phrase, idx) => (
              <span
                key={`${phrase}-${idx}`}
                className="font-serif italic text-[13px] md:text-sm tracking-[0.06em] inline-flex items-center gap-12"
              >
                <span>{phrase}</span>
                <span className="w-1.5 h-1.5 rotate-45 border border-[#E8D5B0]/60 inline-block" aria-hidden="true" />
              </span>
            )
          )}
        </div>
      </div>

      {/* Minimal Luxury Service Pillars */}
      <section className="max-w-[1360px] mx-auto px-6 md:px-12 lg:px-16 py-12 md:py-14 border-b border-[#E6DBD0]">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6">
          {SERVICE_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className="flex items-start gap-3.5">
                <Icon className="w-5 h-5 text-[#5C0A0A] shrink-0 mt-0.5" strokeWidth={1.4} />
                <div>
                  <h3 className="font-serif text-base text-[#161110]">{pillar.title}</h3>
                  <p className="text-xs text-[#6E625D] leading-relaxed mt-1">{pillar.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Horizontal Spotlight Carousel: Mais Desejados */}
      {featuredProducts.length > 0 && (
        <section
          id="destaques"
          className="cv-auto-section max-w-[1360px] mx-auto px-6 md:px-12 lg:px-16 pt-20 pb-10 scroll-mt-24"
        >
          <div className="flex items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs tracking-[0.22em] uppercase text-[#8C6E45] mb-3">
                Seleção do Ateliê
              </p>
              <h2 className="font-serif text-3xl md:text-4xl text-[#161110]">
                Mais Desejados
              </h2>
            </div>

            <div className="hidden sm:flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => scrollRail('prev')}
                aria-label="Anterior"
                className="w-10 h-10 border border-[#D8CBBF] text-[#161110] hover:border-[#5C0A0A] hover:text-[#5C0A0A] flex items-center justify-center transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollRail('next')}
                aria-label="Próximo"
                className="w-10 h-10 border border-[#D8CBBF] text-[#161110] hover:border-[#5C0A0A] hover:text-[#5C0A0A] flex items-center justify-center transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            ref={railRef}
            className="flex gap-5 md:gap-7 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-4 -mx-6 px-6 md:mx-0 md:px-0"
          >
            {featuredProducts.map((item) => {
              const price = item.promoPrice ?? item.price;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectProduct(item)}
                  className="snap-start shrink-0 w-[68vw] sm:w-[270px] md:w-[290px] group text-left flex flex-col focus:outline-none"
                >
                  <div className="relative w-full aspect-[3/4] overflow-hidden bg-[#F3EFEA] ring-1 ring-transparent group-hover:ring-[#C9A96E]/60 transition-[box-shadow,border-color] duration-300">
                    <ProductImage
                      src={item.images[0]}
                      alt={item.name}
                      priority
                      className="transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                    />
                    <span className="absolute bottom-3 left-3 bg-[#FAF8F5]/92 px-2.5 py-1 text-[10px] tracking-[0.14em] uppercase text-[#5C0A0A]">
                      Destaque
                    </span>
                  </div>
                  <span className="mt-3.5 text-[11px] uppercase tracking-[0.08em] text-[#6E625D]">
                    {item.category}
                  </span>
                  <span className="mt-1 font-serif text-lg text-[#161110] group-hover:text-[#5C0A0A] transition-colors truncate">
                    {item.name}
                  </span>
                  <span className="mt-1 text-sm font-medium text-[#5C0A0A] tabular-nums">
                    {formatBRL(price)}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Editorial Lookbook Mosaic */}
      <section className="cv-auto-section max-w-[1360px] mx-auto px-6 md:px-12 lg:px-16 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-6">
          <button
            type="button"
            onClick={() => onSelectCategory('Kits')}
            className="md:col-span-7 group relative aspect-[16/10] md:aspect-auto md:min-h-[420px] overflow-hidden bg-[#161110] text-left focus:outline-none"
          >
            <img
              src={HERO_MEDIA.packaging}
              alt="Kits Especiais Pantiê Lingerie"
              referrerPolicy="no-referrer"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#120C0B]/85 via-[#120C0B]/25 to-transparent" />
            <div className="absolute bottom-7 left-7 right-7">
              <p className="text-[10px] tracking-[0.24em] uppercase text-[#E8D5B0] mb-2">
                Especial para Presentear
              </p>
              <h3 className="font-serif text-2xl md:text-4xl text-[#FAF8F5]">
                Kits & Edições Especiais
              </h3>
              <span className="mt-3 inline-flex items-center gap-2 text-xs tracking-[0.14em] uppercase text-[#E8D5B0] group-hover:text-white transition-colors">
                <span>Descobrir</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </button>

          <div className="md:col-span-5 grid grid-cols-1 gap-5 md:gap-6">
            <button
              type="button"
              onClick={() => onSelectCategory('Conjuntos sem bojo')}
              className="group relative aspect-[16/9] md:aspect-auto md:min-h-[200px] overflow-hidden bg-[#161110] text-left focus:outline-none"
            >
              <img
                src={HERO_MEDIA.main}
                alt="Conjuntos em renda Pantiê Lingerie"
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#120C0B]/82 via-[#120C0B]/20 to-transparent" />
              <div className="absolute bottom-5 left-6 right-6">
                <h3 className="font-serif text-xl md:text-2xl text-[#FAF8F5]">
                  Conjuntos em Renda
                </h3>
                <span className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] tracking-[0.14em] uppercase text-[#E8D5B0]">
                  <span>Explorar</span>
                  <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onSelectCategory('Pijamas')}
              className="group relative aspect-[16/9] md:aspect-auto md:min-h-[200px] overflow-hidden bg-[#161110] text-left focus:outline-none"
            >
              <img
                src={HERO_MEDIA.silk}
                alt="Pijamas e Baby Doll Pantiê Lingerie"
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#120C0B]/82 via-[#120C0B]/20 to-transparent" />
              <div className="absolute bottom-5 left-6 right-6">
                <h3 className="font-serif text-xl md:text-2xl text-[#FAF8F5]">
                  Pijamas & Baby Doll
                </h3>
                <span className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] tracking-[0.14em] uppercase text-[#E8D5B0]">
                  <span>Explorar</span>
                  <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </button>
          </div>
        </div>
      </section>
    </>
  );
};
