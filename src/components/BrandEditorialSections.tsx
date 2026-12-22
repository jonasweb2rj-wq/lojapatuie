import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Instagram, Mail, MapPin, MessageCircle, Send } from 'lucide-react';
import { HERO_MEDIA, TESTIMONIALS } from '../data/seedProducts';
import { useStore } from '../context/StoreContext';
import { cleanDigits } from '../lib/shipping';

export const BrandEditorialSections: React.FC = () => {
  const { settings, submitContactMessage } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || !email.trim() || message.trim().length < 5) return;
    setSending(true);
    try {
      await submitContactMessage({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        subject: 'Atendimento pelo site',
        message: message.trim(),
      });
      setSent(true);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } finally {
      setSending(false);
    }
  };

  const whatsappHref = `https://wa.me/${cleanDigits(settings.whatsappNumber) || '5521999999999'}?text=${encodeURIComponent(
    'Olá! Vim pelo site da Pantiê Lingerie e gostaria de atendimento.'
  )}`;

  return (
    <>
      {/* Sobre Nós */}
      <section id="sobre" className="bg-[#F3EFEA] py-20 md:py-28 px-6 md:px-12 lg:px-16 border-y border-[#E6DBD0]">
        <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5 aspect-[3/4] lg:aspect-auto lg:min-h-[520px] overflow-hidden bg-[#E6DBD0]"
          >
            <img
              src={HERO_MEDIA.atelier}
              alt="Detalhes de renda bordô, fita champagne e acabamentos de ateliê"
              referrerPolicy="no-referrer"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-center"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, delay: 0.08 }}
            className="lg:col-span-7 flex flex-col justify-center"
          >
            <p className="text-xs tracking-[0.22em] uppercase text-[#8C6E45] mb-4">
              Nossa Essência
            </p>
            <h2 className="font-serif text-3xl md:text-5xl text-[#161110] leading-[1.12]">
              {settings.aboutTitle}
            </h2>
            <p className="mt-7 text-[15px] leading-[1.8] text-[#4A403C] max-w-xl">
              {settings.aboutParagraph1}
            </p>
            <p className="mt-5 text-[15px] leading-[1.8] text-[#4A403C] max-w-xl">
              {settings.aboutParagraph2}
            </p>

            <blockquote className="mt-9 pt-7 border-t border-[#D8CBBF] font-serif italic text-xl md:text-2xl text-[#5C0A0A]">
              “{settings.aboutQuote || settings.slogan}”
            </blockquote>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
              <div className="aspect-[4/3] overflow-hidden bg-[#E6DBD0]">
                <img
                  src={HERO_MEDIA.packaging}
                  alt="Embalagem de presente bordô Pantiê Lingerie com laço champagne"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-2">
                <h3 className="font-serif text-xl text-[#161110]">
                  Envio Discreto & Apresentação Impecável
                </h3>
                <p className="text-sm text-[#6E625D] leading-relaxed">
                  Cada pedido segue em embalagem neutra e segura, protegendo sua privacidade com o cuidado de uma boutique de luxo.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Depoimentos */}
      <section id="depoimentos" className="bg-[#FAF8F5] py-20 md:py-24 px-6 md:px-12 lg:px-16">
        <div className="max-w-[1280px] mx-auto">
          <div className="max-w-lg mb-14">
            <p className="text-xs tracking-[0.22em] uppercase text-[#8C6E45] mb-3">
              Experiências Reais
            </p>
            <h2 className="font-serif text-3xl md:text-4xl text-[#161110]">
              Palavras de quem veste Pantiê
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
            {TESTIMONIALS.map((item) => (
              <figure
                key={item.id}
                className="flex flex-col pt-7 border-t border-[#D8CBBF]"
              >
                <blockquote className="font-serif italic text-[17px] leading-[1.65] text-[#282120] flex-1">
                  “{item.quote}”
                </blockquote>
                <figcaption className="mt-6 text-xs text-[#6E625D]">
                  <span className="font-medium text-[#161110]">{item.name}</span>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span>{item.city}</span>
                  <span className="block mt-1 text-[#8C6E45]">{item.item}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Contato & Redes Sociais */}
      <section id="contato" className="bg-[#161110] text-[#FAF8F5] py-20 md:py-28 px-6 md:px-12 lg:px-16">
        <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-14">
          <div className="lg:col-span-5 space-y-7">
            <div>
              <p className="text-xs tracking-[0.22em] uppercase text-[#E8D5B0] mb-3">
                Atendimento Exclusivo
              </p>
              <h2 className="font-serif text-3xl md:text-4xl text-[#FAF8F5] leading-tight">
                Fale com nossa consultoria íntima
              </h2>
              <p className="mt-4 text-sm text-[#D8CBBF] leading-relaxed">
                Dúvidas sobre tamanhos, disponibilidade de peças avulsas ou presentes personalizados? Estamos à disposição.
              </p>
            </div>

            <div className="space-y-4 pt-4 border-t border-[#FAF8F5]/15 text-sm">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-[#FAF8F5] hover:text-[#E8D5B0] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#E8D5B0]" />
                <span>WhatsApp da Boutique</span>
              </a>
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-[#FAF8F5] hover:text-[#E8D5B0] transition-colors"
              >
                <Instagram className="w-4 h-4 text-[#E8D5B0]" />
                <span>Instagram</span>
              </a>
              <a
                href={`mailto:${settings.email}`}
                className="flex items-center gap-3 text-[#FAF8F5] hover:text-[#E8D5B0] transition-colors"
              >
                <Mail className="w-4 h-4 text-[#E8D5B0]" />
                <span>{settings.email}</span>
              </a>
              <p className="flex items-center gap-3 text-[#D8CBBF]">
                <MapPin className="w-4 h-4 text-[#E8D5B0]" />
                <span>{settings.address}</span>
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs text-[#D8CBBF] mb-1.5">Seu nome *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-11 px-3.5 bg-[#282120] border border-[#FAF8F5]/15 text-sm text-[#FAF8F5] placeholder-[#8C7E77] focus:outline-none focus:border-[#E8D5B0]"
                  placeholder="Nome completo"
                />
              </div>
              <div>
                <label className="block text-xs text-[#D8CBBF] mb-1.5">Seu e-mail *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 px-3.5 bg-[#282120] border border-[#FAF8F5]/15 text-sm text-[#FAF8F5] placeholder-[#8C7E77] focus:outline-none focus:border-[#E8D5B0]"
                  placeholder="voce@email.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#D8CBBF] mb-1.5">Telefone / WhatsApp</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full h-11 px-3.5 bg-[#282120] border border-[#FAF8F5]/15 text-sm text-[#FAF8F5] placeholder-[#8C7E77] focus:outline-none focus:border-[#E8D5B0]"
                placeholder="(21) 99999-9999"
              />
            </div>

            <div>
              <label className="block text-xs text-[#D8CBBF] mb-1.5">Mensagem *</label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full p-3.5 bg-[#282120] border border-[#FAF8F5]/15 text-sm text-[#FAF8F5] placeholder-[#8C7E77] focus:outline-none focus:border-[#E8D5B0]"
                placeholder="Como podemos ajudar?"
              />
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-[#E8D5B0] text-[#161110] text-xs font-medium uppercase tracking-[0.14em] hover:bg-[#FAF8F5] transition-colors disabled:opacity-60"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{sending ? 'Enviando...' : 'Enviar Mensagem'}</span>
              </button>

              {sent && (
                <span className="inline-flex items-center gap-1.5 text-xs text-[#E8D5B0]">
                  <Check className="w-4 h-4" />
                  Mensagem recebida. Retornaremos em breve.
                </span>
              )}
            </div>
          </form>
        </div>
      </section>
    </>
  );
};
