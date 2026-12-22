import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Send, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { cleanDigits } from '../lib/shipping';
import { formatBRL } from '../lib/format';
import { OfficialInstagramIcon, OfficialWhatsAppIcon } from './WhatsAppConcierge';

const SOFIA_AVATAR = '/src/assets/images/assistant_sofia_avatar_1797954169522.jpg';

interface ChatMessage {
  id: string;
  sender: 'sofia' | 'user';
  text: string;
  showSocials?: boolean;
}

const QUICK_TOPICS = [
  'Frete e prazo',
  'Envio discreto',
  'Tamanhos e caimento',
  'Formas de pagamento',
  'Falar nas redes',
];

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export const VirtualAssistant: React.FC = () => {
  const { settings } = useStore();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'sofia',
      text: 'Olá! Eu sou a Sofia, consultora virtual da Pantiê Lingerie. Posso tirar dúvidas rápidas sobre frete, tamanhos, envio discreto ou te levar direto para o nosso WhatsApp e Instagram.',
      showSocials: true,
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  const phone = cleanDigits(settings.whatsappNumber) || '5521999999999';
  const waHref = `https://wa.me/${phone}?text=${encodeURIComponent(
    'Olá! Conversei com a Sofia no site da Pantiê Lingerie e gostaria de atendimento.'
  )}`;
  const igHref = settings.instagramUrl || 'https://instagram.com/pantielingerie';
  const tiktokHref = settings.tiktokUrl || '';

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const buildReply = (rawQuestion: string): { text: string; showSocials: boolean } => {
    const q = normalizeText(rawQuestion);
    const threshold = formatBRL(settings.freeShippingThreshold || 249);

    if (/(frete|cep|entrega|prazo|pac|sedex|envio gratis|correio)/.test(q)) {
      return {
        text: `Enviamos para todo o Brasil via PAC e SEDEX. Você pode calcular o valor exato digitando seu CEP na página do produto ou no checkout — e compras a partir de ${threshold} têm frete grátis via PAC. Quer confirmar um prazo especial?`,
        showSocials: true,
      };
    }

    if (/(discreto|discreta|discrecao|embalagem|caixa|sigilo|presente)/.test(q)) {
      return {
        text: 'Total privacidade garantida! Todos os pedidos seguem em embalagem neutra e lacrada, sem identificação de conteúdo no exterior. Também preparamos kits para presente com todo carinho.',
        showSocials: true,
      };
    }

    if (/(tamanho|medida|caimento|bojo|p |m |g |gg|xg|xxg|serve)/.test(q)) {
      return {
        text: 'Cada peça informa os tamanhos e cores disponíveis logo ao abrir o produto. Se ficar em dúvida entre dois tamanhos, me chama no WhatsApp que nossa equipe te orienta com calma.',
        showSocials: true,
      };
    }

    if (/(pagar|pagamento|pix|cartao|parcela|boleto|dinheiro)/.test(q)) {
      return {
        text: 'Ao finalizar seu pedido na sacola, enviamos o resumo completo para o nosso WhatsApp e combinamos a forma de pagamento ideal para você (Pix, cartão e outras opções disponíveis).',
        showSocials: true,
      };
    }

    if (/(troca|devolucao|defeito|garantia)/.test(q)) {
      return {
        text: 'Peças íntimas seguem cuidados especiais de higiene, mas se houver qualquer problema de tamanho em peças aplicáveis ou defeito de fabricação, nossa equipe resolve rapidinho pelo WhatsApp.',
        showSocials: true,
      };
    }

    if (/(kit|marsala|robe|avuls|separad|promocao|desconto|oferta)/.test(q)) {
      return {
        text: 'Nosso Kit Marsala é um dos queridinhos e também vendemos peças separadas! Quer conferir novidades, ofertas e provadores em vídeo? Acompanhe nosso Instagram ou chame no WhatsApp.',
        showSocials: true,
      };
    }

    if (/(whatsapp|instagram|insta|tiktok|rede|social|contato|atendimento|falar)/.test(q)) {
      return {
        text: 'Será um prazer conversar com você! Escolha abaixo por onde prefere seguir — respondemos rapidinho no WhatsApp e postamos novidades todos os dias no Instagram.',
        showSocials: true,
      };
    }

    if (/(oi|ola|bom dia|boa tarde|boa noite|tudo bem)/.test(q)) {
      return {
        text: 'Olá, seja muito bem-vinda à Pantiê Lingerie! Em que posso ajudar hoje? Você pode escolher uma opção rápida abaixo ou falar direto com nossa equipe nas redes.',
        showSocials: true,
      };
    }

    if (/(obrigad|valeu|perfeito|amei|otimo)/.test(q)) {
      return {
        text: 'Eu que agradeço pela visita! Se quiser acompanhar lançamentos e inspirações, te espero no nosso Instagram e no WhatsApp.',
        showSocials: true,
      };
    }

    return {
      text: 'Para te dar uma resposta bem certinha sobre essa dúvida, recomendo falar direto com nossa consultoria no WhatsApp ou mandar um direct no Instagram. Será um prazer atender você!',
      showSocials: true,
    };
  };

  const handleSend = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const reply = buildReply(trimmed);
    const ts = Date.now();
    setMessages((prev) => [
      ...prev,
      { id: `u-${ts}`, sender: 'user', text: trimmed },
      { id: `s-${ts + 1}`, sender: 'sofia', text: reply.text, showSocials: reply.showSocials },
    ]);
    setInput('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend(input);
  };

  return (
    <div className="fixed bottom-5 left-4 md:left-6 z-30 flex flex-col items-start">
      <AnimatePresence>
        {open && (
          <motion.section
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Chat com Sofia, assistente virtual Pantiê Lingerie"
            className="mb-3 w-[calc(100vw-2rem)] sm:w-[348px] max-h-[72vh] bg-[#FAF8F5] border border-[#D8CBBF] shadow-[0_24px_60px_-20px_rgba(22,17,16,0.45)] flex flex-col overflow-hidden"
          >
            {/* Header with Sofia portrait */}
            <div className="bg-[#5C0A0A] text-[#FAF8F5] px-4 py-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={SOFIA_AVATAR}
                  alt="Sofia, consultora da Pantiê Lingerie"
                  className="w-11 h-11 rounded-full object-cover border border-[#E8D5B0]/70 shrink-0"
                />
                <div className="min-w-0">
                  <p className="font-serif text-base leading-tight text-[#FAF8F5] truncate">
                    Sofia
                  </p>
                  <p className="text-[11px] text-[#E8D5B0] truncate">
                    Assistente Pantiê Lingerie
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Fechar conversa com Sofia"
                className="p-1.5 text-[#E8D5B0] hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F3EFEA]/70 max-h-[300px]">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] px-3.5 py-2.5 text-[13px] leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-[#5C0A0A] text-[#FAF8F5]'
                        : 'bg-white text-[#282120] border border-[#E6DBD0]'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {msg.sender === 'sofia' && msg.showSocials && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#25D366] text-white text-[11px] font-medium hover:bg-[#20bd5a] transition-colors"
                      >
                        <OfficialWhatsAppIcon className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>
                      <a
                        href={igHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-white text-[11px] font-medium hover:opacity-90 transition-opacity"
                        style={{
                          background:
                            'linear-gradient(45deg, #f09433 0%, #dc2743 50%, #bc1888 100%)',
                        }}
                      >
                        <OfficialInstagramIcon className="w-3.5 h-3.5" />
                        <span>Instagram</span>
                      </a>
                      {tiktokHref && (
                        <a
                          href={tiktokHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#161110] text-[#FAF8F5] text-[11px] font-medium hover:bg-[#282120] transition-colors"
                        >
                          <span>TikTok</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              ))}
              <div ref={endRef} />
            </div>

            {/* Quick reply suggestions */}
            <div className="px-3 py-2 bg-[#FAF8F5] border-t border-[#E6DBD0] flex gap-1.5 overflow-x-auto no-scrollbar">
              {QUICK_TOPICS.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => handleSend(topic)}
                  className="px-2.5 py-1 text-[11px] border border-[#D8CBBF] text-[#4A403C] hover:border-[#5C0A0A] hover:text-[#5C0A0A] whitespace-nowrap shrink-0 transition-colors bg-white"
                >
                  {topic}
                </button>
              ))}
            </div>

            {/* Message input */}
            <form
              onSubmit={handleSubmit}
              className="p-2.5 bg-[#FAF8F5] border-t border-[#E6DBD0] flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Digite sua dúvida..."
                className="flex-1 h-9 px-3 bg-white border border-[#D8CBBF] text-xs text-[#161110] placeholder-[#8C7E77] focus:outline-none focus:border-[#5C0A0A]"
              />
              <button
                type="submit"
                aria-label="Enviar mensagem"
                className="w-9 h-9 bg-[#5C0A0A] text-[#FAF8F5] flex items-center justify-center hover:bg-[#3F0606] transition-colors shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Humanized floating avatar button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Fechar assistente Sofia' : 'Conversar com a assistente Sofia'}
        className="group flex items-center gap-2.5 pr-3.5 sm:pr-4 pl-1 py-1 rounded-full bg-[#FAF8F5] border border-[#C9A96E]/70 shadow-[0_12px_30px_-10px_rgba(22,17,16,0.45)] hover:border-[#5C0A0A] transition-all duration-200 hover:scale-[1.03] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5C0A0A]"
      >
        <img
          src={SOFIA_AVATAR}
          alt="Sofia"
          className="w-10 h-10 rounded-full object-cover object-top border border-[#E6DBD0] shrink-0"
        />
        <span className="flex flex-col items-start text-left leading-tight">
          <span className="font-serif text-[14px] text-[#5C0A0A] font-medium">
            Sofia
          </span>
          <span className="text-[10px] text-[#6E625D] whitespace-nowrap">
            Posso ajudar?
          </span>
        </span>
      </button>
    </div>
  );
};
