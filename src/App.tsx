import React, {
  Suspense,
  lazy,
  useCallback,
  useDeferredValue,
  useMemo,
  useRef,
  useState,
} from 'react';
import { MotionConfig } from 'framer-motion';
import { Loader2, Search, SlidersHorizontal, X } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { HeroCarousel } from './components/HeroCarousel';
import { MaisonHighlights } from './components/MaisonHighlights';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { BrandEditorialSections } from './components/BrandEditorialSections';
import { Footer } from './components/Footer';
import { WhatsAppConcierge } from './components/WhatsAppConcierge';
import { VirtualAssistant } from './components/VirtualAssistant';
import { PRODUCT_CATEGORIES, Product } from './types/store';

// Code-split admin dashboard & login so storefront initial load is ultra-fast
const AdminLogin = lazy(() =>
  import('./components/admin/AdminLogin').then((m) => ({ default: m.AdminLogin }))
);
const AdminPanel = lazy(() =>
  import('./components/admin/AdminPanel').then((m) => ({ default: m.AdminPanel }))
);

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';
type AppRoute = 'store' | 'admin';

const AdminFallback: React.FC = () => (
  <div className="min-h-screen bg-[#161110] text-[#E8D5B0] flex flex-col items-center justify-center gap-3">
    <Loader2 className="w-6 h-6 animate-spin" />
    <span className="text-xs tracking-[0.2em] uppercase">Carregando Painel...</span>
  </div>
);

const Storefront: React.FC<{ onOpenAdmin: () => void }> = ({ onOpenAdmin }) => {
  const { products, addToCart } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearch = useDeferredValue(searchQuery);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const allCategories = useMemo(() => ['Todos', ...PRODUCT_CATEGORIES], []);

  const featuredProducts = useMemo(
    () =>
      products
        .filter((p) => p.featured || (p.status === 'Disponível' && (p.salesCount || 0) >= 30))
        .slice(0, 8),
    [products]
  );

  const scrollToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleNavigateHome = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenSearch = useCallback(() => {
    scrollToSection('colecao');
    setTimeout(() => searchInputRef.current?.focus(), 320);
  }, [scrollToSection]);

  const handleSelectCategoryAndScroll = useCallback(
    (cat: string) => {
      setSelectedCategory(cat);
      scrollToSection('colecao');
    },
    [scrollToSection]
  );

  const handleQuickAdd = useCallback(
    (product: Product) => {
      if (product.variations.length > 0) {
        setActiveProduct(product);
        return;
      }
      addToCart(product, {}, 1);
    },
    [addToCart]
  );

  const filteredProducts = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    const list = products.filter((p) => {
      const catOk = selectedCategory === 'Todos' || p.category === selectedCategory;
      const availOk = !onlyAvailable || p.status === 'Disponível';
      const searchOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return catOk && availOk && searchOk;
    });

    return [...list].sort((a, b) => {
      const priceA = a.promoPrice ?? a.price;
      const priceB = b.promoPrice ?? b.price;
      if (sortBy === 'price-asc') return priceA - priceB;
      if (sortBy === 'price-desc') return priceB - priceA;
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name, 'pt-BR');
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      if (a.status !== b.status) return a.status === 'Disponível' ? -1 : 1;
      return (b.salesCount || 0) - (a.salesCount || 0);
    });
  }, [products, selectedCategory, deferredSearch, sortBy, onlyAvailable]);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#161110]">
      <Navbar
        onNavigateHome={handleNavigateHome}
        onOpenSearch={handleOpenSearch}
        onSelectSection={scrollToSection}
      />

      <main>
        <HeroCarousel
          onExploreClick={() => scrollToSection('colecao')}
          onSelectCategory={handleSelectCategoryAndScroll}
          onSelectProduct={setActiveProduct}
        />

        <MaisonHighlights
          featuredProducts={featuredProducts}
          onSelectProduct={setActiveProduct}
          onSelectCategory={handleSelectCategoryAndScroll}
        />

        {/* Catalog Section */}
        <section
          id="colecao"
          className="max-w-[1360px] mx-auto px-6 md:px-12 lg:px-16 py-16 md:py-24 scroll-mt-24"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs tracking-[0.22em] uppercase text-[#8C6E45] mb-3">
                Coleção Pantiê
              </p>
              <h2 className="font-serif text-3xl md:text-5xl text-[#161110] leading-tight">
                Coleção Completa
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <button
                type="button"
                onClick={() => setOnlyAvailable((v) => !v)}
                className={`px-3.5 py-2 border transition-colors whitespace-nowrap ${
                  onlyAvailable
                    ? 'bg-[#5C0A0A] border-[#5C0A0A] text-[#FAF8F5]'
                    : 'bg-transparent border-[#D8CBBF] text-[#282120] hover:border-[#5C0A0A]'
                }`}
              >
                Apenas disponíveis
              </button>

              <div className="flex items-center gap-2 border border-[#D8CBBF] bg-white px-3 h-9">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#6E625D]" />
                <select
                  aria-label="Ordenar produtos"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="bg-transparent text-xs text-[#161110] focus:outline-none"
                >
                  <option value="featured">Destaques</option>
                  <option value="price-asc">Menor preço</option>
                  <option value="price-desc">Maior preço</option>
                  <option value="name-asc">Ordem alfabética</option>
                </select>
              </div>
            </div>
          </div>

          {/* Search bar */}
          <div className="mb-8 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between border-y border-[#E6DBD0] py-4">
            <div className="relative w-full sm:max-w-md">
              <Search className="w-4 h-4 text-[#8C7E77] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar conjuntos, pijamas, kits, meias..."
                className="w-full h-10 pl-10 pr-9 bg-white border border-[#D8CBBF] text-sm text-[#161110] placeholder-[#8C7E77] focus:outline-none focus:border-[#5C0A0A]"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Limpar busca"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#8C7E77] hover:text-[#161110]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <p className="text-xs text-[#6E625D] tabular-nums whitespace-nowrap">
              {filteredProducts.length}{' '}
              {filteredProducts.length === 1 ? 'peça encontrada' : 'peças encontradas'}
            </p>
          </div>

          {/* Category filter bar */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-10">
            {allCategories.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 text-xs tracking-[0.06em] whitespace-nowrap shrink-0 transition-colors border ${
                    active
                      ? 'bg-[#5C0A0A] border-[#5C0A0A] text-[#FAF8F5]'
                      : 'bg-transparent border-[#D8CBBF] text-[#4A403C] hover:border-[#5C0A0A] hover:text-[#5C0A0A]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Product Grid (Zero-stutter memoized cards) */}
          {filteredProducts.length === 0 ? (
            <div className="py-20 text-center bg-[#F3EFEA] border border-[#E6DBD0] px-6">
              <p className="font-serif text-2xl text-[#161110]">
                Nenhuma peça encontrada com esse filtro
              </p>
              <p className="text-sm text-[#6E625D] mt-2">
                Tente limpar a busca ou explorar outra categoria.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('Todos');
                  setSearchQuery('');
                  setOnlyAvailable(false);
                }}
                className="mt-6 px-6 py-3 bg-[#161110] text-[#FAF8F5] text-xs uppercase tracking-[0.14em]"
              >
                Ver toda a coleção
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-11 md:gap-x-7 md:gap-y-14">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onSelect={setActiveProduct}
                  onQuickAdd={handleQuickAdd}
                />
              ))}
            </div>
          )}
        </section>

        <div className="cv-auto-section">
          <BrandEditorialSections />
        </div>
      </main>

      <Footer
        onSelectSection={scrollToSection}
        onSelectCategory={handleSelectCategoryAndScroll}
        onOpenAdmin={onOpenAdmin}
      />

      <WhatsAppConcierge />

      <VirtualAssistant />

      <ProductDetailModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
      />

      <CartDrawer onProceedToCheckout={() => setCheckoutOpen(true)} />

      <CheckoutModal open={checkoutOpen} onClose={() => setCheckoutOpen(false)} />
    </div>
  );
};

const AppShell: React.FC = () => {
  const { adminAuthenticated } = useStore();
  const [route, setRoute] = useState<AppRoute>('store');

  if (route === 'admin') {
    if (!adminAuthenticated) {
      return (
        <Suspense fallback={<AdminFallback />}>
          <AdminLogin
            onBackToStore={() => setRoute('store')}
            onSuccess={() => setRoute('admin')}
          />
        </Suspense>
      );
    }
    return (
      <Suspense fallback={<AdminFallback />}>
        <AdminPanel onBackToStore={() => setRoute('store')} />
      </Suspense>
    );
  }

  return (
    <Storefront
      onOpenAdmin={() => {
        window.scrollTo({ top: 0 });
        setRoute('admin');
      }}
    />
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <StoreProvider>
          <AppShell />
        </StoreProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
