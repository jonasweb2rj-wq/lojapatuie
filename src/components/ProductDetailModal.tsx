import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Loader2,
  MessageCircle,
  Minus,
  Play,
  Plus,
  ShoppingBag,
  Truck,
  X,
} from 'lucide-react';
import { Product, ShippingOption } from '../types/store';
import { formatBRL, maskCep } from '../lib/format';
import { calculateShippingOptions, fetchAddressByCep } from '../lib/shipping';
import { buildProductWhatsAppUrl } from '../lib/whatsapp';
import { useStore } from '../context/StoreContext';
import { ProductImage } from './ProductImage';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
}) => {
  const { settings, addToCart } = useStore();
  const [selectedMediaIdx, setSelectedMediaIdx] = useState(0);
  const [selectedVariations, setSelectedVariations] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [cep, setCep] = useState('');
  const [shippingLoading, setShippingLoading] = useState(false);
  const [shippingError, setShippingError] = useState<string | null>(null);
  const [shippingOptions, setShippingOptions] = useState<ShippingOption[] | null>(null);
  const [cityLabel, setCityLabel] = useState<string | null>(null);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (!product) return;
    setSelectedMediaIdx(0);
    setQuantity(1);
    setShippingOptions(null);
    setShippingError(null);
    setCityLabel(null);
    setAddedFeedback(false);
    const initial: Record<string, string> = {};
    for (const v of product.variations) {
      if (v.options.length > 0) {
        initial[v.label] = v.options[0];
      }
    }
    setSelectedVariations(initial);
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [product, onClose]);

  if (!product) return null;

  const mediaList = [
    ...product.images.map((url) => ({ type: 'image' as const, url })),
    ...product.videos.map((url) => ({ type: 'video' as const, url })),
  ];
  const activeMedia = mediaList[selectedMediaIdx] || { type: 'image' as const, url: '' };
  const effectivePrice = product.promoPrice ?? product.price;
  const comparePrice = product.originalPrice ?? (product.promoPrice ? product.price : null);
  const isSoldOut = product.status === 'Esgotado';

  const variationSummary = Object.entries(selectedVariations)
    .filter(([, val]) => Boolean(val))
    .map(([k, v]) => `${k}: ${v}`)
    .join(' · ');

  const handleCalcShipping = async (e: React.FormEvent) => {
    e.preventDefault();
    setShippingError(null);
    setShippingLoading(true);
    try {
      const addr = await fetchAddressByCep(cep);
      setCityLabel(`${addr.localidade} - ${addr.uf}`);
      setShippingOptions(
        calculateShippingOptions(
          addr.uf,
          effectivePrice * quantity,
          settings.freeShippingThreshold
        )
      );
    } catch (err) {
      setShippingOptions(null);
      setCityLabel(null);
      setShippingError(err instanceof Error ? err.message : 'CEP inválido.');
    } finally {
      setShippingLoading(false);
    }
  };

  const handleAdd = () => {
    if (isSoldOut) return;
    addToCart(product, selectedVariations, quantity);
    setAddedFeedback(true);
    setTimeout(() => {
      setAddedFeedback(false);
      onClose();
    }, 350);
  };

  const whatsappUrl = buildProductWhatsAppUrl(
    product,
    variationSummary,
    settings.whatsappNumber
  );

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-0 md:p-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-[#161110]/70 backdrop-blur-xs"
        />

        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.98 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 w-full max-w-[1040px] max-h-[100vh] md:max-h-[90vh] overflow-y-auto bg-[#FAF8F5] grid grid-cols-1 md:grid-cols-12"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes do produto"
            className="absolute top-4 right-4 z-20 w-10 h-10 bg-[#FAF8F5]/90 border border-[#E6DBD0] text-[#161110] hover:bg-[#5C0A0A] hover:text-[#FAF8F5] flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Left: Gallery */}
          <div className="md:col-span-6 bg-[#F3EFEA] flex flex-col">
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F3EFEA]">
              {activeMedia.type === 'video' ? (
                <video
                  src={activeMedia.url}
                  controls
                  className="w-full h-full object-cover"
                />
              ) : (
                <ProductImage src={activeMedia.url} alt={product.name} />
              )}
            </div>

            {mediaList.length > 1 && (
              <div className="flex gap-2 p-3 overflow-x-auto bg-[#FAF8F5] border-t border-[#E6DBD0]">
                {mediaList.map((m, idx) => (
                  <button
                    key={`${m.url}-${idx}`}
                    type="button"
                    onClick={() => setSelectedMediaIdx(idx)}
                    className={`relative w-16 h-20 shrink-0 overflow-hidden border transition-colors ${
                      idx === selectedMediaIdx
                        ? 'border-[#5C0A0A]'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    {m.type === 'video' ? (
                      <div className="w-full h-full bg-[#161110] flex items-center justify-center text-[#FAF8F5]">
                        <Play className="w-5 h-5" />
                      </div>
                    ) : (
                      <ProductImage src={m.url} alt={`${product.name} ${idx + 1}`} aspectClass="aspect-auto h-full" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Purchase module */}
          <div className="md:col-span-6 p-6 md:p-10 flex flex-col">
            <div className="flex items-center gap-2 text-xs text-[#6E625D] tracking-[0.1em] uppercase">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className={isSoldOut ? 'text-[#5C0A0A] font-medium' : 'text-[#4D6349]'}>
                {product.status}
              </span>
            </div>

            <h2 className="mt-2 font-serif text-2xl md:text-3xl text-[#161110] leading-tight pr-8">
              {product.name}
            </h2>

            <div className="mt-4 flex items-baseline gap-3 tabular-nums">
              <span className="text-2xl font-medium text-[#5C0A0A]">
                {formatBRL(effectivePrice)}
              </span>
              {comparePrice && comparePrice > effectivePrice && (
                <span className="text-sm text-[#8C7E77] line-through">
                  {formatBRL(comparePrice)}
                </span>
              )}
            </div>

            <p className="mt-5 text-[14px] leading-relaxed text-[#4A403C]">
              {product.description || 'Peça selecionada pela Pantiê Lingerie com alto padrão de acabamento e conforto.'}
            </p>

            {/* Variations */}
            {product.variations.length > 0 && (
              <div className="mt-6 space-y-5 border-t border-[#E6DBD0] pt-5">
                {product.variations.map((group) => (
                  <div key={group.label}>
                    <div className="flex items-center justify-between text-xs mb-2.5">
                      <span className="uppercase tracking-[0.1em] text-[#6E625D] font-medium">
                        {group.label}
                      </span>
                      <span className="text-[#161110] font-medium">
                        {selectedVariations[group.label]}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {group.options.map((opt) => {
                        const active = selectedVariations[group.label] === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              setSelectedVariations((prev) => ({
                                ...prev,
                                [group.label]: opt,
                              }))
                            }
                            className={`px-3.5 py-2 text-xs border transition-colors whitespace-nowrap ${
                              active
                                ? 'bg-[#5C0A0A] border-[#5C0A0A] text-[#FAF8F5]'
                                : 'bg-transparent border-[#D8CBBF] text-[#282120] hover:border-[#5C0A0A]'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Quantity & Primary CTAs */}
            <div className="mt-7 space-y-3">
              {!isSoldOut && (
                <div className="flex items-stretch gap-3">
                  <div className="flex items-center border border-[#D8CBBF] bg-white">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Diminuir quantidade"
                      className="w-10 h-12 flex items-center justify-center text-[#161110] hover:bg-[#F3EFEA]"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-9 text-center text-sm font-medium tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                      aria-label="Aumentar quantidade"
                      className="w-10 h-12 flex items-center justify-center text-[#161110] hover:bg-[#F3EFEA]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAdd}
                    className="flex-1 h-12 bg-[#5C0A0A] text-[#FAF8F5] text-xs font-medium uppercase tracking-[0.14em] hover:bg-[#3F0606] transition-colors flex items-center justify-center gap-2"
                  >
                    {addedFeedback ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Adicionado</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" />
                        <span>Adicionar à sacola</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`w-full h-12 border border-[#161110] text-xs font-medium uppercase tracking-[0.14em] flex items-center justify-center gap-2 transition-colors ${
                  isSoldOut
                    ? 'bg-[#161110] text-[#FAF8F5] hover:bg-[#5C0A0A]'
                    : 'bg-transparent text-[#161110] hover:bg-[#161110] hover:text-[#FAF8F5]'
                }`}
              >
                <MessageCircle className="w-4 h-4" />
                <span>{isSoldOut ? 'Avise-me no WhatsApp' : 'Pedir no WhatsApp'}</span>
              </a>
            </div>

            {/* Shipping Calculator via ViaCEP */}
            <div className="mt-7 pt-5 border-t border-[#E6DBD0]">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.1em] text-[#6E625D] mb-2.5">
                <Truck className="w-3.5 h-3.5 text-[#5C0A0A]" />
                <span>Calcular frete e prazo</span>
              </div>
              <form onSubmit={handleCalcShipping} className="flex gap-2">
                <input
                  type="text"
                  value={cep}
                  onChange={(e) => setCep(maskCep(e.target.value))}
                  placeholder="00000-000"
                  inputMode="numeric"
                  className="flex-1 h-10 px-3 bg-white border border-[#D8CBBF] text-sm text-[#161110] focus:outline-none focus:border-[#5C0A0A] tabular-nums"
                />
                <button
                  type="submit"
                  disabled={shippingLoading}
                  className="px-4 h-10 bg-[#161110] text-[#FAF8F5] text-xs uppercase tracking-[0.1em] hover:bg-[#5C0A0A] transition-colors disabled:opacity-60 whitespace-nowrap"
                >
                  {shippingLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    'Calcular'
                  )}
                </button>
              </form>

              {shippingError && (
                <p className="mt-2 text-xs text-[#9E1C1C]">{shippingError}</p>
              )}

              {shippingOptions && (
                <div className="mt-3 space-y-2 bg-[#F3EFEA] p-3 text-xs">
                  {cityLabel && (
                    <p className="text-[#6E625D] mb-1.5">
                      Entrega estimada para <strong className="text-[#161110]">{cityLabel}</strong>
                    </p>
                  )}
                  {shippingOptions.map((opt) => (
                    <div
                      key={opt.method}
                      className="flex items-center justify-between py-1.5 border-b border-[#E6DBD0] last:border-none"
                    >
                      <div>
                        <span className="font-medium text-[#161110]">{opt.label}</span>
                        <span className="text-[#6E625D] ml-2">· {opt.days}</span>
                      </div>
                      <span className="font-medium text-[#5C0A0A] tabular-nums">
                        {opt.price === 0 ? 'Grátis' : formatBRL(opt.price)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
