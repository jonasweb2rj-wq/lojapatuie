import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatBRL } from '../lib/format';
import { ProductImage } from './ProductImage';

interface CartDrawerProps {
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ onProceedToCheckout }) => {
  const {
    cart,
    isCartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    cartSubtotal,
    settings,
  } = useStore();

  const threshold = settings.freeShippingThreshold || 249;
  const remaining = Math.max(0, threshold - cartSubtotal);
  const progress = Math.min(100, (cartSubtotal / threshold) * 100);

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="absolute inset-0 bg-[#161110]/60 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-[440px] h-full bg-[#FAF8F5] flex flex-col border-l border-[#E6DBD0]"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#E6DBD0] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4 text-[#5C0A0A]" />
                <h2 className="font-serif text-xl text-[#161110]">Sua Sacola</h2>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Fechar sacola"
                className="p-2 text-[#6E625D] hover:text-[#161110] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Free shipping indicator */}
            {cart.length > 0 && threshold > 0 && (
              <div className="px-6 py-3.5 bg-[#F3EFEA] border-b border-[#E6DBD0]">
                <p className="text-xs text-[#4A403C]">
                  {remaining > 0 ? (
                    <>
                      Faltam <strong className="text-[#5C0A0A] tabular-nums">{formatBRL(remaining)}</strong> para{' '}
                      <strong>frete grátis (PAC)</strong>.
                    </>
                  ) : (
                    <span className="text-[#4D6349] font-medium">
                      Você desbloqueou frete grátis via PAC.
                    </span>
                  )}
                </p>
                <div className="mt-2 h-[3px] w-full bg-[#E6DBD0] overflow-hidden">
                  <div
                    className="h-full bg-[#5C0A0A] transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="w-10 h-10 text-[#C9B9AA] mb-4" strokeWidth={1.3} />
                  <p className="font-serif text-xl text-[#161110]">Sua sacola está vazia</p>
                  <p className="text-sm text-[#6E625D] mt-2 max-w-[260px]">
                    Explore nossa coleção exclusiva e escolha suas peças favoritas.
                  </p>
                  <button
                    type="button"
                    onClick={() => setCartOpen(false)}
                    className="mt-6 px-6 py-3 bg-[#161110] text-[#FAF8F5] text-xs uppercase tracking-[0.14em] hover:bg-[#5C0A0A] transition-colors"
                  >
                    Continuar comprando
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[#E6DBD0]">
                  {cart.map((item) => (
                    <li key={item.key} className="py-5 first:pt-0 flex gap-4">
                      <div className="w-20 h-24 shrink-0 overflow-hidden bg-[#F3EFEA]">
                        <ProductImage src={item.image} alt={item.name} aspectClass="aspect-auto h-full" />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-serif text-[15px] leading-snug text-[#161110] line-clamp-2">
                            {item.name}
                          </h3>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.key)}
                            aria-label={`Remover ${item.name}`}
                            className="p-1 text-[#8C7E77] hover:text-[#5C0A0A] transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {item.variationSummary && (
                          <p className="text-xs text-[#6E625D] mt-1">{item.variationSummary}</p>
                        )}

                        <div className="mt-auto pt-3 flex items-center justify-between">
                          <div className="flex items-center border border-[#D8CBBF] bg-white">
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.key, -1)}
                              aria-label="Diminuir"
                              className="w-7 h-7 flex items-center justify-center text-[#161110] hover:bg-[#F3EFEA]"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-7 text-center text-xs font-medium tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.key, 1)}
                              aria-label="Aumentar"
                              className="w-7 h-7 flex items-center justify-center text-[#161110] hover:bg-[#F3EFEA]"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <span className="text-sm font-medium text-[#5C0A0A] tabular-nums">
                            {formatBRL(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="px-6 py-5 border-t border-[#E6DBD0] bg-[#FAF8F5] space-y-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs uppercase tracking-[0.12em] text-[#6E625D]">
                    Subtotal
                  </span>
                  <span className="font-serif text-2xl text-[#161110] tabular-nums">
                    {formatBRL(cartSubtotal)}
                  </span>
                </div>
                <p className="text-[11px] text-[#6E625D]">
                  Frete calculado automaticamente pelo CEP na próxima etapa.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    onProceedToCheckout();
                  }}
                  className="w-full h-12 bg-[#5C0A0A] text-[#FAF8F5] text-xs font-medium uppercase tracking-[0.14em] hover:bg-[#3F0606] transition-colors flex items-center justify-center gap-2"
                >
                  <span>Finalizar Pedido</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
