import { Order, Product } from '../types/store';
import { formatBRL } from './format';
import { cleanDigits } from './shipping';

export function buildOrderWhatsAppUrl(order: Order, storeWhatsapp: string): string {
  const phone = cleanDigits(storeWhatsapp) || '5521999999999';
  const itemsText = order.items
    .map(
      (item, idx) =>
        `${idx + 1}. *${item.name}*${item.variation ? `\n   Variação: ${item.variation}` : ''}\n   Qtd: ${item.quantity} × ${formatBRL(item.unitPrice)} = ${formatBRL(item.subtotal)}`
    )
    .join('\n\n');

  const addressLine = [
    `${order.street}, nº ${order.number}`,
    order.complement ? order.complement : null,
    order.neighborhood,
    `${order.city} - ${order.state}`,
    `CEP: ${order.cep}`,
  ]
    .filter(Boolean)
    .join(' · ');

  const lines = [
    `✨ *NOVO PEDIDO — PANTIÊ LINGERIE* ✨`,
    `Pedido: *${order.orderNumber}*`,
    ``,
    `👤 *Dados da Cliente*`,
    `Nome: ${order.customerName}`,
    `Telefone: ${order.customerPhone}`,
    `Endereço: ${addressLine}`,
    ``,
    `🛍️ *Peças Selecionadas*`,
    itemsText,
    ``,
    `📦 *Entrega*`,
    `Modalidade: ${order.shippingMethod}${order.shippingDays ? ` (${order.shippingDays})` : ''}`,
    `Subtotal: ${formatBRL(order.subtotal)}`,
    `Frete: ${order.shippingCost === 0 ? 'Grátis' : formatBRL(order.shippingCost)}`,
    `*Total do Pedido: ${formatBRL(order.total)}*`,
  ];

  if (order.notes && order.notes.trim()) {
    lines.push('', `📝 *Observações*`, order.notes.trim());
  }

  lines.push('', `_Enviado pela boutique online Pantiê Lingerie_`);

  const text = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${phone}?text=${text}`;
}

export function buildProductWhatsAppUrl(
  product: Product,
  variationSummary: string,
  storeWhatsapp: string
): string {
  const phone = cleanDigits(storeWhatsapp) || '5521999999999';
  const effectivePrice = product.promoPrice ?? product.price;
  const lines = [
    `Olá! Vim pelo site da *Pantiê Lingerie* e gostaria de pedir:`,
    ``,
    `*${product.name}*`,
    `Valor: ${formatBRL(effectivePrice)}`,
  ];
  if (variationSummary) {
    lines.push(`Variação: ${variationSummary}`);
  }
  lines.push(`Status no site: ${product.status}`);
  lines.push('', 'Poderia confirmar a disponibilidade e o envio?');

  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`;
}
