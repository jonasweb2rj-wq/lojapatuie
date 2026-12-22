import React from 'react';
import { Instagram, Lock, MessageCircle } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useStore } from '../context/StoreContext';
import { cleanDigits } from '../lib/shipping';

interface FooterProps {
  onSelectSection: (sectionId: string) => void;
  onSelectCategory: (cat: string) => void;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onSelectSection,
  onSelectCategory,
  onOpenAdmin,
}) => {
  const { settings } = useStore();
  const waHref = `https://wa.me/${cleanDigits(settings.whatsappNumber) || '5521999999999'}`;

  return (
    <footer className="bg-[#0F0B0A] text-[#D8CBBF] border-t border-[#FAF8F5]/10 px-6 md:px-12 lg:px-16 pt-16 pb-10">
      <div className="max-w-[1280px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-12 pb-14 border-b border-[#FAF8F5]/10">
        <div className="md:col-span-4 space-y-5">
          <BrandLogo tone="light" size="md" className="items-start" />
          <p className="text-sm text-[#A89A92] leading-relaxed max-w-xs">
            “{settings.slogan}”. Lingerie de alto padrão, entrega discreta para todo o Brasil e atendimento exclusivo.
          </p>
          <div className="flex items-center gap-4 pt-1">
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="w-9 h-9 border border-[#FAF8F5]/20 flex items-center justify-center hover:border-[#E8D5B0] hover:text-[#E8D5B0] transition-colors"
            >
              <Instagram className="w-4 h-4" />
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="w-9 h-9 border border-[#FAF8F5]/20 flex items-center justify-center hover:border-[#E8D5B0] hover:text-[#E8D5B0] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
            </a>
            {settings.tiktokUrl && (
              <a
                href={settings.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 h-9 border border-[#FAF8F5]/20 flex items-center justify-center text-xs hover:border-[#E8D5B0] hover:text-[#E8D5B0] transition-colors"
              >
                TikTok
              </a>
            )}
          </div>
        </div>

        <div className="md:col-span-3 space-y-3 text-sm">
          <h4 className="font-serif text-[#FAF8F5] text-base mb-4">Navegação</h4>
          {[
            { id: 'inicio', label: 'Início' },
            { id: 'colecao', label: 'Coleção Completa' },
            { id: 'sobre', label: 'Sobre Nós' },
            { id: 'depoimentos', label: 'Depoimentos' },
            { id: 'contato', label: 'Contato' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              className="block text-[#A89A92] hover:text-[#E8D5B0] transition-colors"
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="md:col-span-3 space-y-3 text-sm">
          <h4 className="font-serif text-[#FAF8F5] text-base mb-4">Categorias</h4>
          {[
            'Conjuntos sem bojo',
            'Conjunto com bojo',
            'Kits',
            'Pijamas',
            'Calcinhas',
            'Sexy Shop',
          ].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onSelectCategory(cat)}
              className="block text-[#A89A92] hover:text-[#E8D5B0] transition-colors"
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="md:col-span-2 space-y-3 text-sm">
          <h4 className="font-serif text-[#FAF8F5] text-base mb-4">Gestão</h4>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#E8D5B0]/40 text-[#E8D5B0] text-xs uppercase tracking-[0.12em] hover:bg-[#5C0A0A] hover:border-[#5C0A0A] hover:text-[#FAF8F5] transition-colors whitespace-nowrap"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Painel Admin</span>
          </button>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8C7E77]">
        <p>© {new Date().getFullYear()} {settings.storeName}. Todos os direitos reservados.</p>
        <p>Entrega discreta em todo o Brasil</p>
      </div>
    </footer>
  );
};
