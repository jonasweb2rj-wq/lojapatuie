import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowLeft,
  CloudUpload,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  MessageCircle,
  Package,
  Pencil,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  OrderStatus,
  PRODUCT_CATEGORIES,
  Product,
  StoreSettings,
} from '../../types/store';
import { formatBRL, formatShortDate } from '../../lib/format';
import { BrandLogo } from '../BrandLogo';
import { ProductImage } from '../ProductImage';
import { AdminProductForm } from './AdminProductForm';
import { cleanDigits } from '../../lib/shipping';

type AdminTab = 'dashboard' | 'produtos' | 'pedidos' | 'mensagens' | 'config';

const ORDER_STATUSES: OrderStatus[] = [
  'Pendente',
  'Confirmado',
  'Em preparo',
  'Enviado',
  'Entregue',
  'Cancelado',
];

interface AdminPanelProps {
  onBackToStore: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ onBackToStore }) => {
  const {
    products,
    orders,
    messages,
    settings,
    isFirebaseAdmin,
    cloudHasProducts,
    firebaseUser,
    loginAdminGoogle,
    logoutAdmin,
    saveProduct,
    deleteProduct,
    saveSettings,
    updateOrderStatus,
    deleteOrder,
    markMessageRead,
    deleteMessage,
    seedCatalogToFirestore,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [prodSearch, setProdSearch] = useState('');
  const [prodCategory, setProdCategory] = useState('Todos');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [creatingProduct, setCreatingProduct] = useState(false);
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(settings);
  const [toast, setToast] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  // Dashboard metrics
  const metrics = useMemo(() => {
    const now = Date.now();
    const dayMs = 86400000;
    const validOrders = orders.filter((o) => o.status !== 'Cancelado');
    const revDay = validOrders
      .filter((o) => now - new Date(o.createdAt).getTime() <= dayMs)
      .reduce((acc, o) => acc + o.total, 0);
    const revWeek = validOrders
      .filter((o) => now - new Date(o.createdAt).getTime() <= dayMs * 7)
      .reduce((acc, o) => acc + o.total, 0);
    const revMonth = validOrders
      .filter((o) => now - new Date(o.createdAt).getTime() <= dayMs * 30)
      .reduce((acc, o) => acc + o.total, 0);

    const availableCount = products.filter((p) => p.status === 'Disponível').length;
    const soldOutCount = products.filter((p) => p.status === 'Esgotado').length;

    const bestSellers = [...products]
      .sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0))
      .slice(0, 6)
      .map((p) => ({
        name: p.name.length > 18 ? `${p.name.slice(0, 18)}…` : p.name,
        vendas: p.salesCount || 0,
      }));

    const stockChart = [
      { name: 'Disponíveis', value: availableCount, color: '#5C0A0A' },
      { name: 'Esgotados', value: soldOutCount, color: '#C9B9AA' },
    ];

    return {
      totalOrders: orders.length,
      revDay,
      revWeek,
      revMonth,
      availableCount,
      soldOutCount,
      bestSellers,
      stockChart,
    };
  }, [orders, products]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat = prodCategory === 'Todos' || p.category === prodCategory;
      const matchSearch =
        !prodSearch.trim() ||
        p.name.toLowerCase().includes(prodSearch.toLowerCase()) ||
        p.category.toLowerCase().includes(prodSearch.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [products, prodCategory, prodSearch]);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const res = await seedCatalogToFirestore();
      showToast(`${res.count} produtos publicados no banco Firebase dedicado.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro ao publicar catálogo.');
    } finally {
      setSeeding(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await saveSettings(settingsDraft);
      showToast(
        res.savedToCloud
          ? 'Configurações salvas na nuvem Firebase.'
          : 'Configurações atualizadas nesta sessão.'
      );
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSaveProduct = async (
    data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
  ) => {
    const res = await saveProduct(data);
    setEditingProduct(null);
    setCreatingProduct(false);
    showToast(
      res.savedToCloud
        ? 'Produto salvo no banco Firebase.'
        : 'Produto salvo localmente nesta sessão.'
    );
  };

  const unreadMessages = messages.filter((m) => !m.read).length;

  const navTabs: { id: AdminTab; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'produtos',
      label: 'Produtos',
      icon: <Package className="w-4 h-4" />,
      count: products.length,
    },
    {
      id: 'pedidos',
      label: 'Pedidos',
      icon: <ShoppingBag className="w-4 h-4" />,
      count: orders.length,
    },
    {
      id: 'mensagens',
      label: 'Mensagens',
      icon: <Mail className="w-4 h-4" />,
      count: unreadMessages || undefined,
    },
    { id: 'config', label: 'Configurações', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#F3EFEA] text-[#161110] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#161110] text-[#FAF8F5] flex flex-col shrink-0">
        <div className="px-6 py-6 border-b border-[#FAF8F5]/10 flex items-center justify-between lg:flex-col lg:items-start lg:gap-2">
          <BrandLogo tone="light" size="sm" className="items-start" />
          <span className="text-[10px] tracking-[0.2em] uppercase text-[#E8D5B0]">
            Painel Admin
          </span>
        </div>

        <nav className="flex lg:flex-col overflow-x-auto lg:overflow-visible p-3 gap-1 flex-1">
          {navTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex items-center justify-between gap-3 px-4 py-3 text-xs font-medium tracking-[0.04em] transition-colors whitespace-nowrap shrink-0 ${
                tab === t.id
                  ? 'bg-[#5C0A0A] text-[#FAF8F5]'
                  : 'text-[#D8CBBF] hover:bg-[#282120] hover:text-[#FAF8F5]'
              }`}
            >
              <span className="flex items-center gap-2.5">
                {t.icon}
                <span>{t.label}</span>
              </span>
              {t.count !== undefined && (
                <span className="text-[11px] text-[#E8D5B0] tabular-nums">{t.count}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-[#FAF8F5]/10 space-y-2">
          <button
            type="button"
            onClick={onBackToStore}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[#D8CBBF] hover:text-[#E8D5B0] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Ver loja online</span>
          </button>
          <button
            type="button"
            onClick={async () => {
              await logoutAdmin();
              onBackToStore();
            }}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[#D8CBBF] hover:text-[#E8D5B0] transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sair do painel</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-w-0 p-5 md:p-8 lg:p-10">
        {/* Subtle Cloud sync banner */}
        <div className="mb-6 bg-[#FAF8F5] border border-[#E6DBD0] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[#4A403C]">
            {isFirebaseAdmin ? (
              <span>
                Conectado ao Firebase como <strong>{firebaseUser?.email}</strong>
                {cloudHasProducts
                  ? ' · Catálogo sincronizado na nuvem'
                  : ' · Pronto para publicar os 36 produtos'}
              </span>
            ) : (
              <span>
                Sessão local ativa. Conecte sua conta Google administradora para gravar alterações diretamente no banco Firebase.
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {!isFirebaseAdmin ? (
              <button
                type="button"
                onClick={async () => {
                  const res = await loginAdminGoogle();
                  if (!res.ok) showToast(res.error || 'Erro ao conectar.');
                  else showToast('Conta Google Firebase conectada.');
                }}
                className="px-3.5 py-2 bg-[#5C0A0A] text-[#FAF8F5] text-xs font-medium hover:bg-[#3F0606] transition-colors whitespace-nowrap"
              >
                Conectar Firebase
              </button>
            ) : (
              !cloudHasProducts && (
                <button
                  type="button"
                  disabled={seeding}
                  onClick={handleSeed}
                  className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#5C0A0A] text-[#FAF8F5] text-xs font-medium hover:bg-[#3F0606] transition-colors disabled:opacity-60 whitespace-nowrap"
                >
                  {seeding ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <CloudUpload className="w-3.5 h-3.5" />
                  )}
                  <span>Publicar 36 produtos no Firebase</span>
                </button>
              )
            )}
          </div>
        </div>

        {toast && (
          <div className="mb-6 bg-[#161110] text-[#E8D5B0] px-4 py-3 text-xs">
            {toast}
          </div>
        )}

        {/* TAB: DASHBOARD */}
        {tab === 'dashboard' && (
          <div className="space-y-8">
            <div>
              <h1 className="font-serif text-3xl text-[#161110]">Visão Geral</h1>
              <p className="text-sm text-[#6E625D] mt-1">
                Acompanhe pedidos, faturamento e desempenho do catálogo Pantiê Lingerie.
              </p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total de Pedidos', value: String(metrics.totalOrders) },
                { label: 'Faturamento · Hoje', value: formatBRL(metrics.revDay) },
                { label: 'Faturamento · Semana', value: formatBRL(metrics.revWeek) },
                { label: 'Faturamento · Mês', value: formatBRL(metrics.revMonth) },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="bg-[#FAF8F5] border border-[#E6DBD0] p-5"
                >
                  <p className="text-[11px] uppercase tracking-[0.1em] text-[#6E625D]">
                    {kpi.label}
                  </p>
                  <p className="mt-2 font-serif text-2xl md:text-3xl text-[#5C0A0A] tabular-nums">
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 bg-[#FAF8F5] border border-[#E6DBD0] p-6">
                <h2 className="font-serif text-xl text-[#161110] mb-5">
                  Produtos mais vendidos
                </h2>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={metrics.bestSellers} layout="vertical" margin={{ left: 10, right: 20 }}>
                      <XAxis type="number" tick={{ fontSize: 11, fill: '#6E625D' }} />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={130}
                        tick={{ fontSize: 11, fill: '#282120' }}
                      />
                      <Tooltip />
                      <Bar dataKey="vendas" fill="#5C0A0A" radius={[0, 2, 2, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="lg:col-span-4 bg-[#FAF8F5] border border-[#E6DBD0] p-6 flex flex-col">
                <h2 className="font-serif text-xl text-[#161110] mb-4">
                  Status de Estoque
                </h2>
                <div className="h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={metrics.stockChart}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={52}
                        outerRadius={80}
                        paddingAngle={3}
                      >
                        {metrics.stockChart.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 pt-4 border-t border-[#E6DBD0] space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#4A403C]">Disponíveis</span>
                    <strong className="text-[#5C0A0A] tabular-nums">{metrics.availableCount}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#4A403C]">Esgotados</span>
                    <strong className="text-[#6E625D] tabular-nums">{metrics.soldOutCount}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB: PRODUTOS */}
        {tab === 'produtos' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-serif text-3xl text-[#161110]">Produtos</h1>
                <p className="text-sm text-[#6E625D] mt-1">
                  {products.length} peças cadastradas no catálogo.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCreatingProduct(true)}
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#5C0A0A] text-[#FAF8F5] text-xs font-medium uppercase tracking-[0.12em] hover:bg-[#3F0606]"
              >
                <Plus className="w-4 h-4" />
                <span>Novo Produto</span>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#8C7E77] absolute left-3 top-3" />
                <input
                  type="text"
                  value={prodSearch}
                  onChange={(e) => setProdSearch(e.target.value)}
                  placeholder="Buscar por nome ou categoria..."
                  className="w-full h-10 pl-9 pr-3 bg-[#FAF8F5] border border-[#D8CBBF] text-sm focus:outline-none focus:border-[#5C0A0A]"
                />
              </div>
              <select
                value={prodCategory}
                onChange={(e) => setProdCategory(e.target.value)}
                className="h-10 px-3 bg-[#FAF8F5] border border-[#D8CBBF] text-sm focus:outline-none focus:border-[#5C0A0A]"
              >
                <option value="Todos">Todas categorias</option>
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-[#FAF8F5] border border-[#E6DBD0] overflow-x-auto">
              <table className="w-full text-left text-sm min-w-[700px]">
                <thead className="border-b border-[#E6DBD0] text-[11px] uppercase tracking-[0.1em] text-[#6E625D]">
                  <tr>
                    <th className="py-3.5 px-4 font-medium">Peça</th>
                    <th className="py-3.5 px-4 font-medium">Categoria</th>
                    <th className="py-3.5 px-4 font-medium">Preço</th>
                    <th className="py-3.5 px-4 font-medium">Status</th>
                    <th className="py-3.5 px-4 font-medium text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6DBD0]">
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-[#F3EFEA]/60">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-12 bg-[#F3EFEA] shrink-0 overflow-hidden">
                            <ProductImage src={p.images[0]} alt={p.name} aspectClass="aspect-auto h-full" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-[#161110] truncate max-w-[260px]">
                              {p.name}
                            </p>
                            <p className="text-[11px] text-[#6E625D]">
                              {p.images.length} foto(s)
                              {p.variations.length > 0 ? ` · ${p.variations.map((v) => v.label).join(', ')}` : ''}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-[#4A403C]">{p.category}</td>
                      <td className="py-3 px-4 tabular-nums">
                        <span className="font-medium text-[#5C0A0A]">
                          {formatBRL(p.promoPrice ?? p.price)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs">
                        <button
                          type="button"
                          onClick={async () => {
                            await saveProduct({
                              ...p,
                              status: p.status === 'Disponível' ? 'Esgotado' : 'Disponível',
                            });
                            showToast('Status atualizado.');
                          }}
                          className={`underline underline-offset-4 ${
                            p.status === 'Disponível' ? 'text-[#4D6349]' : 'text-[#9E1C1C]'
                          }`}
                        >
                          {p.status}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingProduct(p)}
                            aria-label="Editar"
                            className="p-2 text-[#4A403C] hover:text-[#5C0A0A]"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteProduct(p.id);
                              showToast('Produto removido.');
                            }}
                            aria-label="Excluir"
                            className="p-2 text-[#8C7E77] hover:text-[#9E1C1C]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: PEDIDOS */}
        {tab === 'pedidos' && (
          <div className="space-y-6">
            <div>
              <h1 className="font-serif text-3xl text-[#161110]">Pedidos Recebidos</h1>
              <p className="text-sm text-[#6E625D] mt-1">
                Gerencie os pedidos finalizados na boutique online.
              </p>
            </div>

            {orders.length === 0 ? (
              <div className="bg-[#FAF8F5] border border-[#E6DBD0] p-12 text-center">
                <ShoppingBag className="w-8 h-8 text-[#C9B9AA] mx-auto mb-3" strokeWidth={1.4} />
                <p className="font-serif text-xl text-[#161110]">Nenhum pedido recebido ainda</p>
                <p className="text-sm text-[#6E625D] mt-1">
                  Assim que uma cliente finalizar o checkout, o pedido aparecerá aqui automaticamente.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-[#FAF8F5] border border-[#E6DBD0] p-5 md:p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E6DBD0] pb-4">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-[#6E625D]">
                          <strong className="text-[#5C0A0A]">{order.orderNumber}</strong>
                          <span>·</span>
                          <span>{formatShortDate(order.createdAt)}</span>
                        </div>
                        <h3 className="font-serif text-xl text-[#161110] mt-1">
                          {order.customerName}
                        </h3>
                        <p className="text-xs text-[#4A403C] mt-0.5">
                          {order.customerPhone} · {order.street}, {order.number} — {order.neighborhood}, {order.city}/{order.state} (CEP {order.cep})
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={order.status}
                          onChange={(e) =>
                            updateOrderStatus(order.id, e.target.value as OrderStatus)
                          }
                          className="h-9 px-3 bg-white border border-[#D8CBBF] text-xs"
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                        <a
                          href={`https://wa.me/${cleanDigits(order.customerPhone)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="h-9 px-3 bg-[#161110] text-[#FAF8F5] text-xs inline-flex items-center gap-1.5 hover:bg-[#5C0A0A]"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => deleteOrder(order.id)}
                          aria-label="Excluir pedido"
                          className="h-9 px-2.5 border border-[#D8CBBF] text-[#9E1C1C] hover:bg-[#9E1C1C]/10"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <ul className="space-y-1 text-xs text-[#4A403C]">
                      {order.items.map((item, idx) => (
                        <li key={idx} className="flex justify-between">
                          <span>
                            {item.quantity}× {item.name}
                            {item.variation ? ` (${item.variation})` : ''}
                          </span>
                          <span className="tabular-nums">{formatBRL(item.subtotal)}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="pt-3 border-t border-[#E6DBD0] flex flex-wrap justify-between items-center gap-2 text-sm">
                      <span className="text-xs text-[#6E625D]">
                        Frete: {order.shippingMethod} ({order.shippingCost === 0 ? 'Grátis' : formatBRL(order.shippingCost)})
                        {order.notes ? ` · Obs: ${order.notes}` : ''}
                      </span>
                      <span className="font-serif text-xl text-[#5C0A0A] tabular-nums">
                        Total: {formatBRL(order.total)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB: MENSAGENS */}
        {tab === 'mensagens' && (
          <div className="space-y-6">
            <div>
              <h1 className="font-serif text-3xl text-[#161110]">Mensagens de Contato</h1>
              <p className="text-sm text-[#6E625D] mt-1">
                Contatos enviados pelo formulário da boutique.
              </p>
            </div>

            {messages.length === 0 ? (
              <div className="bg-[#FAF8F5] border border-[#E6DBD0] p-12 text-center">
                <Mail className="w-8 h-8 text-[#C9B9AA] mx-auto mb-3" strokeWidth={1.4} />
                <p className="font-serif text-xl text-[#161110]">Caixa de entrada vazia</p>
              </div>
            ) : (
              <div className="space-y-3">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`bg-[#FAF8F5] border p-5 space-y-2 ${
                      m.read ? 'border-[#E6DBD0]' : 'border-[#5C0A0A]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <strong className="font-serif text-lg text-[#161110]">{m.name}</strong>
                        <span className="text-xs text-[#6E625D] ml-2">
                          {m.email}
                          {m.phone ? ` · ${m.phone}` : ''}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="text-[#8C7E77]">{formatShortDate(m.createdAt)}</span>
                        <button
                          type="button"
                          onClick={() => markMessageRead(m.id, !m.read)}
                          className="text-[#5C0A0A] underline underline-offset-4"
                        >
                          {m.read ? 'Marcar não lida' : 'Marcar como lida'}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteMessage(m.id)}
                          className="text-[#9E1C1C]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-[#4A403C] leading-relaxed">{m.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB: CONFIGURAÇÕES */}
        {tab === 'config' && (
          <form onSubmit={handleSaveSettings} className="space-y-8 max-w-3xl">
            <div>
              <h1 className="font-serif text-3xl text-[#161110]">Configurações da Marca</h1>
              <p className="text-sm text-[#6E625D] mt-1">
                Edite textos principais do site, redes sociais, WhatsApp e frete grátis.
              </p>
            </div>

            <div className="bg-[#FAF8F5] border border-[#E6DBD0] p-6 space-y-5">
              <h2 className="font-serif text-xl text-[#161110] pb-2 border-b border-[#E6DBD0]">
                Banner & Hero
              </h2>
              <div>
                <label className="block text-xs text-[#6E625D] mb-1.5">Barra de anúncio superior</label>
                <input
                  type="text"
                  value={settingsDraft.announcementBar}
                  onChange={(e) =>
                    setSettingsDraft((s) => ({ ...s, announcementBar: e.target.value }))
                  }
                  className="w-full h-10 px-3 bg-white border border-[#D8CBBF] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#6E625D] mb-1.5">Título principal (Hero)</label>
                <input
                  type="text"
                  value={settingsDraft.heroTitle}
                  onChange={(e) =>
                    setSettingsDraft((s) => ({ ...s, heroTitle: e.target.value }))
                  }
                  className="w-full h-10 px-3 bg-white border border-[#D8CBBF] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#6E625D] mb-1.5">Subtítulo do Hero</label>
                <textarea
                  rows={2}
                  value={settingsDraft.heroSubtitle}
                  onChange={(e) =>
                    setSettingsDraft((s) => ({ ...s, heroSubtitle: e.target.value }))
                  }
                  className="w-full p-3 bg-white border border-[#D8CBBF] text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#6E625D] mb-1.5">Texto do botão CTA</label>
                  <input
                    type="text"
                    value={settingsDraft.heroCtaText}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({ ...s, heroCtaText: e.target.value }))
                    }
                    className="w-full h-10 px-3 bg-white border border-[#D8CBBF] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6E625D] mb-1.5">
                    Valor mínimo frete grátis (R$)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={settingsDraft.freeShippingThreshold}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({
                        ...s,
                        freeShippingThreshold: Number(e.target.value || 0),
                      }))
                    }
                    className="w-full h-10 px-3 bg-white border border-[#D8CBBF] text-sm tabular-nums"
                  />
                </div>
              </div>
            </div>

            <div className="bg-[#FAF8F5] border border-[#E6DBD0] p-6 space-y-5">
              <h2 className="font-serif text-xl text-[#161110] pb-2 border-b border-[#E6DBD0]">
                Seção Sobre Nós
              </h2>
              <div>
                <label className="block text-xs text-[#6E625D] mb-1.5">Título</label>
                <input
                  type="text"
                  value={settingsDraft.aboutTitle}
                  onChange={(e) =>
                    setSettingsDraft((s) => ({ ...s, aboutTitle: e.target.value }))
                  }
                  className="w-full h-10 px-3 bg-white border border-[#D8CBBF] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#6E625D] mb-1.5">Primeiro parágrafo</label>
                <textarea
                  rows={3}
                  value={settingsDraft.aboutParagraph1}
                  onChange={(e) =>
                    setSettingsDraft((s) => ({ ...s, aboutParagraph1: e.target.value }))
                  }
                  className="w-full p-3 bg-white border border-[#D8CBBF] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#6E625D] mb-1.5">Segundo parágrafo</label>
                <textarea
                  rows={3}
                  value={settingsDraft.aboutParagraph2}
                  onChange={(e) =>
                    setSettingsDraft((s) => ({ ...s, aboutParagraph2: e.target.value }))
                  }
                  className="w-full p-3 bg-white border border-[#D8CBBF] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#6E625D] mb-1.5">Frase de destaque / Slogan</label>
                <input
                  type="text"
                  value={settingsDraft.aboutQuote}
                  onChange={(e) =>
                    setSettingsDraft((s) => ({ ...s, aboutQuote: e.target.value }))
                  }
                  className="w-full h-10 px-3 bg-white border border-[#D8CBBF] text-sm"
                />
              </div>
            </div>

            <div className="bg-[#FAF8F5] border border-[#E6DBD0] p-6 space-y-5">
              <h2 className="font-serif text-xl text-[#161110] pb-2 border-b border-[#E6DBD0]">
                Redes Sociais & Contato
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#6E625D] mb-1.5">
                    WhatsApp (DDI + DDD + número)
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.whatsappNumber}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({ ...s, whatsappNumber: e.target.value }))
                    }
                    placeholder="5521999999999"
                    className="w-full h-10 px-3 bg-white border border-[#D8CBBF] text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6E625D] mb-1.5">E-mail de contato</label>
                  <input
                    type="email"
                    value={settingsDraft.email}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({ ...s, email: e.target.value }))
                    }
                    className="w-full h-10 px-3 bg-white border border-[#D8CBBF] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6E625D] mb-1.5">Link do Instagram</label>
                  <input
                    type="url"
                    value={settingsDraft.instagramUrl}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({ ...s, instagramUrl: e.target.value }))
                    }
                    className="w-full h-10 px-3 bg-white border border-[#D8CBBF] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6E625D] mb-1.5">Link do TikTok</label>
                  <input
                    type="url"
                    value={settingsDraft.tiktokUrl}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({ ...s, tiktokUrl: e.target.value }))
                    }
                    className="w-full h-10 px-3 bg-white border border-[#D8CBBF] text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#6E625D] mb-1.5">Endereço / Localização</label>
                  <input
                    type="text"
                    value={settingsDraft.address}
                    onChange={(e) =>
                      setSettingsDraft((s) => ({ ...s, address: e.target.value }))
                    }
                    className="w-full h-10 px-3 bg-white border border-[#D8CBBF] text-sm"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="px-8 py-3.5 bg-[#5C0A0A] text-[#FAF8F5] text-xs font-medium uppercase tracking-[0.14em] hover:bg-[#3F0606] inline-flex items-center gap-2 disabled:opacity-60"
            >
              {savingSettings && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Salvar Alterações</span>
            </button>
          </form>
        )}
      </main>

      {(creatingProduct || editingProduct) && (
        <AdminProductForm
          initial={editingProduct}
          onCancel={() => {
            setCreatingProduct(false);
            setEditingProduct(null);
          }}
          onSave={handleSaveProduct}
        />
      )}
    </div>
  );
};
