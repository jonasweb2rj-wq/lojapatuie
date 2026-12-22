import React, { useState } from 'react';
import { Eye, ShoppingBag } from 'lucide-react';
import { Product } from '../types/store';
import { formatBRL } from '../lib/format';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

const ProductCardBase: React.FC<ProductCardProps> = ({
  product,
  onSelect,
  onQuickAdd,
}) => {
  const [hovered, setHovered] = useState(false);
  const primaryImage = product.images[0];
  const secondaryImage = product.images[1];
  const effectivePrice = product.promoPrice ?? product.price;
  const comparePrice = product.originalPrice ?? (product.promoPrice ? product.price : null);
  const isSoldOut = product.status === 'Esgotado';
  const hasDiscount = Boolean(comparePrice && comparePrice > effectivePrice);

  return (
    <article
      className="group flex flex-col cv-auto-card"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="relative overflow-hidden bg-[#F3EFEA] aspect-[3/4] ring-1 ring-transparent transition-[box-shadow,border-color] duration-300 group-hover:ring-[#C9A96E]/55 group-hover:shadow-[0_18px_42px_-24px_rgba(92,10,10,0.45)]">
        <button
          type="button"
          onClick={() => onSelect(product)}
          className="relative block w-full h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5C0A0A]"
          aria-label={`Ver detalhes de ${product.name}`}
        >
          <ProductImage
            src={primaryImage}
            alt={product.name}
            className="transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />

          {/* Smooth crossfade secondary image layer on hover */}
          {secondaryImage && (
            <div
              className={`absolute inset-0 transition-opacity duration-500 ease-out pointer-events-none ${
                hovered ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <ProductImage
                src={secondaryImage}
                alt={`${product.name} - vista alternativa`}
                className="scale-[1.03]"
              />
            </div>
          )}
        </button>

        {/* Quiet luxury status tag (at most 1) */}
        {(isSoldOut || hasDiscount) && (
          <div className="absolute top-3 left-3 bg-[#FAF8F5]/95 px-2.5 py-1 text-[10px] tracking-[0.14em] uppercase text-[#5C0A0A] font-medium pointer-events-none">
            {isSoldOut ? 'Esgotado' : 'Oferta Especial'}
          </div>
        )}

        {/* Quick view button top-right on desktop hover */}
        <button
          type="button"
          onClick={() => onSelect(product)}
          aria-label={`Visualização rápida de ${product.name}`}
          className="hidden sm:flex absolute top-3 right-3 w-9 h-9 bg-[#FAF8F5]/92 text-[#161110] hover:bg-[#5C0A0A] hover:text-[#FAF8F5] items-center justify-center opacity-0 -translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300"
        >
          <Eye className="w-4 h-4" strokeWidth={1.6} />
        </button>

        {/* Slide-up GPU action bar */}
        {!isSoldOut && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickAdd(product);
            }}
            className="btn-luxury absolute inset-x-0 bottom-0 h-11 bg-[#161110]/92 text-[#FAF8F5] text-[11px] tracking-[0.14em] uppercase font-medium flex items-center justify-center gap-2 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out hover:bg-[#5C0A0A]"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>
              {product.variations.length > 0 ? 'Escolher opção' : 'Adicionar à sacola'}
            </span>
          </button>
        )}
      </div>

      {/* Unboxed editorial metadata */}
      <div className="pt-4 flex flex-col flex-1 transition-transform duration-300 group-hover:-translate-y-0.5">
        <div className="flex items-center gap-1.5 text-[11px] text-[#6E625D] tracking-[0.06em] uppercase">
          <span className="truncate">{product.category}</span>
          {product.variations.length > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="truncate shrink-0">
                {product.variations[0].options.length}{' '}
                {product.variations[0].options.length === 1 ? 'opção' : 'opções'}
              </span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => onSelect(product)}
          className="text-left mt-1.5 font-serif text-[17px] leading-snug text-[#161110] hover:text-[#5C0A0A] transition-colors line-clamp-2"
        >
          {product.name}
        </button>

        <div className="mt-auto pt-2 flex items-baseline gap-2.5 tabular-nums">
          <span
            className={`text-[15px] font-medium ${
              isSoldOut ? 'text-[#6E625D]' : 'text-[#5C0A0A]'
            }`}
          >
            {formatBRL(effectivePrice)}
          </span>
          {comparePrice && comparePrice > effectivePrice && (
            <span className="text-xs text-[#8C7E77] line-through">
              {formatBRL(comparePrice)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
};

export const ProductCard = React.memo(ProductCardBase);
