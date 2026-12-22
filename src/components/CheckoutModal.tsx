import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Loader2,
  MapPin,
  MessageCircle,
  Truck,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Order, ShippingMethod, ShippingOption } from '../types/store';
import { formatBRL, maskCep, maskPhone } from '../lib/format';
import { calculateShippingOptions, cleanDigits, fetchAddressByCep } from '../lib/shipping';
import { buildOrderWhatsAppUrl } from '../lib/whatsapp';

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ open, onClose }) => {
  const { cart, cartSubtotal, settings, createOrder } = useStore();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [cep, setCep] = useState('');
  const [street, setStreet] = useState('');
  const [number, setNumber] = useState('');
  const [complement, setComplement] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [city, setCity] = useState('');
  const [stateUf, setStateUf] = useState('');
  const [notes, setNotes] = useState('');
  const [cepLoading, setCepLoading] = useState(false);
  const [cepError, setCepError] = useState<string | null>(null);
  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>([]);
  const [selectedMethod, setSelectedMethod] = useState<ShippingMethod>('PAC');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [whatsappUrl, setWhatsappUrl] = useState<string>('');

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
      setFormError(null);
      if (cart.length > 0) {
        setCompletedOrder(null);
        setWhatsappUrl('');
      }
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open, cart.length]);

  const handleCepLookup = async (raw: string) => {
    const masked = maskCep(raw);
    setCep(masked);
    setCepError(null);
    const digits = cleanDigits(masked);
    if (digits.length !== 8) return;

    setCepLoading(true);
    try {
      const addr = await fetchAddressByCep(digits);
      setStreet(addr.logradouro || '');
      setNeighborhood(addr.bairro || '');
      setCity(addr.localidade || '');
      setStateUf(addr.uf || '');
      const opts = calculateShippingOptions(
        addr.uf,
        cartSubtotal,
        settings.freeShippingThreshold
      );
      setShippingOptions(opts);
      setSelectedMethod(opts[0]?.method || 'PAC');
    } catch (err) {
      setCepError(err instanceof Error ? err.message : 'CEP não encontrado.');
      setShippingOptions([]);
    } finally {
      setCepLoading(false);
    }
  };

  if (!open) return null;

  const activeShipping =
    shippingOptions.find((o) => o.method === selectedMethod) || {
      method: 'Retirada' as ShippingMethod,
      label: 'A calcular',
      price: 0,
      days: 'A combinar',
      description: '',
    };

  const total = cartSubtotal + activeShipping.price;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (customerName.trim().length < 2) {
      setFormError('Informe seu nome completo.');
      return;
    }
    if (cleanDigits(customerPhone).length < 10) {
      setFormError('Informe um telefone/WhatsApp válido com DDD.');
      return;
    }
    if (cleanDigits(cep).length !== 8 || !street.trim() || !number.trim() || !city.trim() || !stateUf.trim()) {
      setFormError('Preencha o CEP e o endereço completo (incluindo número).');
      return;
    }
    if (cart.length === 0) {
      setFormError('Sua sacola está vazia.');
      return;
    }

    setSubmitting(true);
    try {
      const orderItems = cart.map((item) => ({
        productId: item.productId,
        name: item.name,
        variation: item.variationSummary,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        subtotal: item.unitPrice * item.quantity,
      }));

      const order = await createOrder({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        cep: maskCep(cep),
        street: street.trim(),
        number: number.trim(),
        complement: complement.trim(),
        neighborhood: neighborhood.trim() || 'Centro',
        city: city.trim(),
        state: stateUf.trim().toUpperCase().slice(0, 2),
        items: orderItems,
        shippingMethod: activeShipping.method,
        shippingCost: activeShipping.price,
        shippingDays: activeShipping.days,
        subtotal: cartSubtotal,
        total,
        notes: notes.trim(),
      });

      const waLink = buildOrderWhatsAppUrl(order, settings.whatsappNumber);
      setCompletedOrder(order);
      setWhatsappUrl(waLink);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Não foi possível finalizar o pedido. Tente novamente.'
      );
    } finally {
      setSubmitting(false);
    }
  };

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
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.25 }}
          className="relative z-10 w-full max-w-[960px] max-h-[100vh] md:max-h-[92vh] overflow-y-auto bg-[#FAF8F5] border border-[#E6DBD0]"
        >
          <div className="sticky top-0 z-10 bg-[#FAF8F5]/95 backdrop-blur-sm px-6 md:px-10 py-5 border-b border-[#E6DBD0] flex items-center justify-between">
            <div>
              <p className="text-[10px] tracking-[0.18em] uppercase text-[#8C6E45]">
                Checkout Seguro · Pantiê Lingerie
              </p>
              <h2 className="font-serif text-2xl text-[#161110]">
                {completedOrder ? 'Pedido Confirmado' : 'Finalizar Pedido'}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar checkout"
              className="p-2 text-[#6E625D] hover:text-[#161110]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {completedOrder ? (
            <div className="p-8 md:p-14 text-center max-w-xl mx-auto">
              <CheckCircle2 className="w-12 h-12 text-[#4D6349] mx-auto mb-5" strokeWidth={1.4} />
              <p className="text-xs tracking-[0.18em] uppercase text-[#8C6E45]">
                Pedido {completedOrder.orderNumber}
              </p>
              <h3 className="mt-2 font-serif text-3xl text-[#161110]">
                Obrigada pela sua escolha, {completedOrder.customerName.split(' ')[0]}
              </h3>
              <p className="mt-4 text-sm text-[#4A403C] leading-relaxed">
                Seu pedido no valor de{' '}
                <strong className="text-[#5C0A0A] tabular-nums">
                  {formatBRL(completedOrder.total)}
                </strong>{' '}
                foi registrado. Clique abaixo para enviar a mensagem pronta no nosso WhatsApp e concluir o pagamento e envio.
              </p>

              <div className="mt-6 bg-[#F3EFEA] p-4 text-left text-xs text-[#4A403C] space-y-1.5">
                <p>
                  <strong>Entrega:</strong> {completedOrder.shippingMethod} ({completedOrder.shippingDays})
                </p>
                <p>
                  <strong>Endereço:</strong> {completedOrder.street}, {completedOrder.number} —{' '}
                  {completedOrder.neighborhood}, {completedOrder.city}/{completedOrder.state}
                </p>
              </div>

              <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#5C0A0A] text-[#FAF8F5] text-xs font-medium uppercase tracking-[0.14em] hover:bg-[#3F0606] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Enviar Pedido no WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-4 border border-[#161110] text-[#161110] text-xs font-medium uppercase tracking-[0.14em] hover:bg-[#F3EFEA] transition-colors"
                >
                  Voltar à loja
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12">
              {/* Form fields */}
              <div className="lg:col-span-7 p-6 md:p-10 space-y-7">
                <div>
                  <h3 className="font-serif text-lg text-[#161110] mb-4">
                    1. Seus Dados
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs text-[#6E625D] mb-1.5">
                        Nome completo *
                      </label>
                      <input
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Ex.: Mariana Silva"
                        className="w-full h-11 px-3.5 bg-white border border-[#D8CBBF] text-sm focus:outline-none focus:border-[#5C0A0A]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs text-[#6E625D] mb-1.5">
                        Telefone / WhatsApp *
                      </label>
                      <input
                        type="tel"
                        required
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(maskPhone(e.target.value))}
                        placeholder="(21) 99999-9999"
                        className="w-full h-11 px-3.5 bg-white border border-[#D8CBBF] text-sm focus:outline-none focus:border-[#5C0A0A] tabular-nums"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <MapPin className="w-4 h-4 text-[#5C0A0A]" />
                    <h3 className="font-serif text-lg text-[#161110]">
                      2. Endereço de Entrega
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-6 gap-4">
                    <div className="sm:col-span-3">
                      <label className="block text-xs text-[#6E625D] mb-1.5">
                        CEP * (preenchimento automático)
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          required
                          value={cep}
                          onChange={(e) => handleCepLookup(e.target.value)}
                          placeholder="00000-000"
                          inputMode="numeric"
                          className="w-full h-11 px-3.5 bg-white border border-[#D8CBBF] text-sm focus:outline-none focus:border-[#5C0A0A] tabular-nums"
                        />
                        {cepLoading && (
                          <Loader2 className="w-4 h-4 animate-spin text-[#5C0A0A] absolute right-3 top-3.5" />
                        )}
                      </div>
                      {cepError && <p className="mt-1 text-xs text-[#9E1C1C]">{cepError}</p>}
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block text-xs text-[#6E625D] mb-1.5">Estado (UF) *</label>
                      <input
                        type="text"
                        required
                        maxLength={2}
                        value={stateUf}
                        onChange={(e) => {
                          const nextUf = e.target.value.toUpperCase();
                          setStateUf(nextUf);
                          if (nextUf.length === 2) {
                            setShippingOptions(
                              calculateShippingOptions(
                                nextUf,
                                cartSubtotal,
                                settings.freeShippingThreshold
                              )
                            );
                          }
                        }}
                        placeholder="RJ"
                        className="w-full h-11 px-3.5 bg-white border border-[#D8CBBF] text-sm uppercase focus:outline-none focus:border-[#5C0A0A]"
                      />
                    </div>

                    <div className="sm:col-span-4">
                      <label className="block text-xs text-[#6E625D] mb-1.5">Rua / Avenida *</label>
                      <input
                        type="text"
                        required
                        value={street}
                        onChange={(e) => setStreet(e.target.value)}
                        placeholder="Rua das Flores"
                        className="w-full h-11 px-3.5 bg-white border border-[#D8CBBF] text-sm focus:outline-none focus:border-[#5C0A0A]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs text-[#6E625D] mb-1.5">Número *</label>
                      <input
                        type="text"
                        required
                        value={number}
                        onChange={(e) => setNumber(e.target.value)}
                        placeholder="120"
                        className="w-full h-11 px-3.5 bg-white border border-[#D8CBBF] text-sm focus:outline-none focus:border-[#5C0A0A]"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block text-xs text-[#6E625D] mb-1.5">Bairro *</label>
                      <input
                        type="text"
                        required
                        value={neighborhood}
                        onChange={(e) => setNeighborhood(e.target.value)}
                        className="w-full h-11 px-3.5 bg-white border border-[#D8CBBF] text-sm focus:outline-none focus:border-[#5C0A0A]"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block text-xs text-[#6E625D] mb-1.5">Cidade *</label>
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full h-11 px-3.5 bg-white border border-[#D8CBBF] text-sm focus:outline-none focus:border-[#5C0A0A]"
                      />
                    </div>

                    <div className="sm:col-span-6">
                      <label className="block text-xs text-[#6E625D] mb-1.5">
                        Complemento (opcional)
                      </label>
                      <input
                        type="text"
                        value={complement}
                        onChange={(e) => setComplement(e.target.value)}
                        placeholder="Apartamento, bloco, ponto de referência"
                        className="w-full h-11 px-3.5 bg-white border border-[#D8CBBF] text-sm focus:outline-none focus:border-[#5C0A0A]"
                      />
                    </div>
                  </div>
                </div>

                {/* Shipping options */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Truck className="w-4 h-4 text-[#5C0A0A]" />
                    <h3 className="font-serif text-lg text-[#161110]">
                      3. Opção de Frete
                    </h3>
                  </div>

                  {shippingOptions.length === 0 ? (
                    <p className="text-xs text-[#6E625D] bg-[#F3EFEA] p-4">
                      Digite seu CEP acima para consultar automaticamente os valores e prazos de PAC e SEDEX.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {shippingOptions.map((opt) => {
                        const active = selectedMethod === opt.method;
                        return (
                          <button
                            key={opt.method}
                            type="button"
                            onClick={() => setSelectedMethod(opt.method)}
                            className={`w-full text-left p-4 border flex items-center justify-between transition-colors ${
                              active
                                ? 'border-[#5C0A0A] bg-[#5C0A0A]/5'
                                : 'border-[#D8CBBF] bg-white hover:border-[#5C0A0A]/50'
                            }`}
                          >
                            <div>
                              <p className="text-sm font-medium text-[#161110]">
                                {opt.label}
                              </p>
                              <p className="text-xs text-[#6E625D] mt-0.5">
                                {opt.days} · {opt.description}
                              </p>
                            </div>
                            <span className="text-sm font-medium text-[#5C0A0A] tabular-nums shrink-0 ml-4">
                              {opt.price === 0 ? 'Grátis' : formatBRL(opt.price)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs text-[#6E625D] mb-1.5">
                    Observações do pedido (opcional)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Embalagem para presente, horário preferencial de entrega..."
                    className="w-full p-3.5 bg-white border border-[#D8CBBF] text-sm focus:outline-none focus:border-[#5C0A0A]"
                  />
                </div>

                {formError && (
                  <p className="text-xs text-[#9E1C1C] bg-[#9E1C1C]/8 border border-[#9E1C1C]/20 p-3">
                    {formError}
                  </p>
                )}
              </div>

              {/* Order summary sidebar */}
              <div className="lg:col-span-5 bg-[#F3EFEA] p-6 md:p-10 border-t lg:border-t-0 lg:border-l border-[#E6DBD0] flex flex-col">
                <h3 className="font-serif text-lg text-[#161110] mb-5">
                  Resumo do Pedido
                </h3>

                <ul className="space-y-4 flex-1">
                  {cart.map((item) => (
                    <li
                      key={item.key}
                      className="flex justify-between gap-3 text-sm pb-3 border-b border-[#E6DBD0]"
                    >
                      <div className="min-w-0">
                        <p className="text-[#161110] font-medium truncate">
                          {item.quantity}× {item.name}
                        </p>
                        {item.variationSummary && (
                          <p className="text-xs text-[#6E625D] mt-0.5">
                            {item.variationSummary}
                          </p>
                        )}
                      </div>
                      <span className="text-[#161110] tabular-nums shrink-0">
                        {formatBRL(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 space-y-2.5 text-sm">
                  <div className="flex justify-between text-[#4A403C]">
                    <span>Subtotal</span>
                    <span className="tabular-nums">{formatBRL(cartSubtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#4A403C]">
                    <span>Frete ({activeShipping.method})</span>
                    <span className="tabular-nums">
                      {shippingOptions.length === 0
                        ? 'Informe o CEP'
                        : activeShipping.price === 0
                        ? 'Grátis'
                        : formatBRL(activeShipping.price)}
                    </span>
                  </div>
                  <div className="pt-3 border-t border-[#D8CBBF] flex justify-between items-baseline">
                    <span className="font-serif text-lg text-[#161110]">Total</span>
                    <span className="font-serif text-2xl text-[#5C0A0A] tabular-nums">
                      {formatBRL(total)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting || cart.length === 0}
                  className="mt-7 w-full h-13 bg-[#5C0A0A] text-[#FAF8F5] text-xs font-medium uppercase tracking-[0.14em] hover:bg-[#3F0606] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <MessageCircle className="w-4 h-4" />
                      <span>Confirmar e Pedir no WhatsApp</span>
                    </>
                  )}
                </button>
                <p className="mt-3 text-[11px] text-[#6E625D] text-center leading-relaxed">
                  Ao confirmar, você será direcionada ao WhatsApp oficial da Pantiê Lingerie com o resumo completo do pedido.
                </p>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
