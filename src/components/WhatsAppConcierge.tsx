import React from 'react';
import { useStore } from '../context/StoreContext';
import { cleanDigits } from '../lib/shipping';

const OfficialInstagramIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
  </svg>
);

const OfficialWhatsAppIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.274.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.1.824zm-3.423-14.416c-6.627 0-12 5.373-12 12 0 2.625.846 5.059 2.284 7.033l-1.491 5.447 5.573-1.461c1.908 1.258 4.19 1.981 6.634 1.981 6.627 0 12-5.373 12-12s-5.373-12-12-12zm0 21.84c-2.228 0-4.306-.733-6.006-1.976l-.429-.314-3.307.868.882-3.222-.346-.451c-1.367-1.78-2.091-3.922-2.091-6.197 0-5.432 4.419-9.851 9.851-9.851s9.851 4.419 9.851 9.851-4.419 9.851-9.851 9.851z" />
  </svg>
);

export const WhatsAppConcierge: React.FC = () => {
  const { settings } = useStore();
  const phone = cleanDigits(settings.whatsappNumber) || '5521999999999';
  const waHref = `https://wa.me/${phone}?text=${encodeURIComponent(
    'Olá! Vim pelo site da Pantiê Lingerie e gostaria de atendimento.'
  )}`;
  const igHref = settings.instagramUrl || 'https://instagram.com/pantielingerie';

  return (
    <div
      className="fixed bottom-5 right-4 md:right-6 z-30 flex flex-col items-end gap-3"
      aria-label="Redes sociais oficiais"
    >
      {/* Official Instagram floating button */}
      <a
        href={igHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Seguir Pantiê Lingerie no Instagram"
        className="group relative flex items-center justify-center w-12 h-12 rounded-full text-white shadow-[0_10px_26px_-6px_rgba(225,48,108,0.55)] transition-transform duration-200 hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#E1306C]"
        style={{
          background:
            'radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%)',
        }}
      >
        <OfficialInstagramIcon className="w-[22px] h-[22px]" />
        <span className="hidden md:block absolute right-14 px-2.5 py-1 bg-[#161110] text-[#FAF8F5] text-[11px] whitespace-nowrap opacity-0 translate-x-1 pointer-events-none transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 shadow-md">
          Instagram
        </span>
      </a>

      {/* Official WhatsApp floating button */}
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Falar com a Pantiê Lingerie no WhatsApp"
        className="group relative flex items-center justify-center w-12 h-12 rounded-full bg-[#25D366] text-white shadow-[0_10px_26px_-6px_rgba(37,211,102,0.58)] transition-transform duration-200 hover:scale-110 hover:bg-[#20bd5a] focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#25D366]"
      >
        <OfficialWhatsAppIcon className="w-6 h-6" />
        <span className="hidden md:block absolute right-14 px-2.5 py-1 bg-[#161110] text-[#FAF8F5] text-[11px] whitespace-nowrap opacity-0 translate-x-1 pointer-events-none transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 shadow-md">
          WhatsApp
        </span>
      </a>
    </div>
  );
};

export { OfficialInstagramIcon, OfficialWhatsAppIcon };
