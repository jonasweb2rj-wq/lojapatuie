export type ProductCategory =
  | 'Meias'
  | 'Sexy Shop'
  | 'Kits'
  | 'Sutiã avulso'
  | 'Cuecas'
  | 'Pijamas'
  | 'Calcinhas'
  | 'Avulsos'
  | 'Conjunto com bojo'
  | 'Conjuntos sem bojo';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Meias',
  'Sexy Shop',
  'Kits',
  'Sutiã avulso',
  'Cuecas',
  'Pijamas',
  'Calcinhas',
  'Avulsos',
  'Conjunto com bojo',
  'Conjuntos sem bojo',
];

export type ProductStatus = 'Disponível' | 'Esgotado';

export interface ProductVariation {
  label: string;
  options: string[];
}

export interface Product {
  id: string;
  name: string;
  price: number;
  promoPrice?: number | null;
  originalPrice?: number | null;
  category: ProductCategory;
  description: string;
  status: ProductStatus;
  images: string[];
  videos: string[];
  variations: ProductVariation[];
  featured: boolean;
  stockCount?: number;
  salesCount?: number;
  createdAt?: string | number;
  updatedAt?: string | number;
}

export interface CartItem {
  key: string; // productId + selected variation hash
  productId: string;
  name: string;
  image: string;
  unitPrice: number;
  quantity: number;
  selectedVariations: Record<string, string>;
  variationSummary: string;
}

export type ShippingMethod = 'PAC' | 'SEDEX' | 'Retirada';

export interface ShippingOption {
  method: ShippingMethod;
  label: string;
  price: number;
  days: string;
  description: string;
}

export interface ViaCepAddress {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
  erro?: boolean;
}

export type OrderStatus =
  | 'Pendente'
  | 'Confirmado'
  | 'Em preparo'
  | 'Enviado'
  | 'Entregue'
  | 'Cancelado';

export interface OrderItem {
  productId: string;
  name: string;
  variation: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  cep: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
  items: OrderItem[];
  shippingMethod: ShippingMethod;
  shippingCost: number;
  shippingDays?: string;
  subtotal: number;
  total: number;
  notes?: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface StoreSettings {
  storeName: string;
  slogan: string;
  announcementBar: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCtaText: string;
  aboutTitle: string;
  aboutParagraph1: string;
  aboutParagraph2: string;
  aboutQuote: string;
  whatsappNumber: string;
  instagramUrl: string;
  tiktokUrl: string;
  email: string;
  address: string;
  freeShippingThreshold: number;
  updatedAt?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  read: boolean;
  createdAt: string;
}
