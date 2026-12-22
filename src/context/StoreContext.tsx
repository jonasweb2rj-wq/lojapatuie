import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isFirebaseAdminEmail,
  OperationType,
  testConnection,
} from '../lib/firebase';
import { DEFAULT_SETTINGS, SEED_PRODUCTS } from '../data/seedProducts';
import {
  CartItem,
  ContactMessage,
  Order,
  OrderStatus,
  Product,
  StoreSettings,
} from '../types/store';
import { generateOrderNumber, slugifyId } from '../lib/format';

const CART_STORAGE_KEY = 'pantie_cart_v1';
const ADMIN_SESSION_KEY = 'pantie_admin_session_v1';
const LOCAL_PRODUCTS_KEY = 'pantie_local_products_v1';
const LOCAL_ORDERS_KEY = 'pantie_local_orders_v1';
const LOCAL_SETTINGS_KEY = 'pantie_local_settings_v1';
const LOCAL_MESSAGES_KEY = 'pantie_local_messages_v1';

// SHA-256 verificado de 'admin@x.com:admin4321'
const EXPECTED_CRED_HASH = '809bf3ff070192bb709221922a61c935ef6ab7c71f93dda3b1bbd01a2bbeda10';

async function sha256Hex(input: string): Promise<string> {
  if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.subtle) {
    const buf = new TextEncoder().encode(input);
    const digest = await globalThis.crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return sha256Fallback(input);
}

// Implementação pura em JS para ambientes sem Web Crypto API
function sha256Fallback(ascii: string): string {
  const utf8 = unescape(encodeURIComponent(ascii));
  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  let result = '';
  const words: number[] = [];
  const asciiBitLength = utf8.length * 8;
  const hash: number[] = [];
  const k: number[] = [];
  let primeCounter = 0;
  const isComposite: Record<number, number> = {};
  const rightRotate = (value: number, amount: number) =>
    (value >>> amount) | (value << (32 - amount));

  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
      hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
    }
  }

  let msg = utf8 + '\x80';
  while ((msg.length % 64) - 56) msg += '\x00';
  for (let i = 0; i < msg.length; i++) {
    const j = msg.charCodeAt(i);
    if (j >> 8) return '';
    words[i >> 2] |= j << (((3 - i) % 4) * 8);
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;

  for (let j = 0; j < words.length; ) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash.slice(0);
    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15];
      const w2 = w[i - 2];
      const a = hash[0];
      const e = hash[4];
      const temp1 =
        hash[7] +
        (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
        ((e & hash[5]) ^ (~e & hash[6])) +
        k[i] +
        (w[i] =
          i < 16
            ? w[i]
            : (w[i - 16] +
                (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                w[i - 7] +
                (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
              0);
      const temp2 =
        (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
        ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash.unshift((temp1 + temp2) | 0);
      hash[4] = (hash[4] + temp1) | 0;
    }
    for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
  }

  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? '0' : '') + b.toString(16);
    }
  }
  return result;
}

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocalJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota
  }
}

interface StoreContextValue {
  products: Product[];
  settings: StoreSettings;
  orders: Order[];
  messages: ContactMessage[];
  cart: CartItem[];
  loading: boolean;
  cloudConnected: boolean;
  cloudHasProducts: boolean;
  firebaseUser: User | null;
  isFirebaseAdmin: boolean;
  adminAuthenticated: boolean;
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (product: Product, selectedVariations: Record<string, string>, quantity?: number) => void;
  updateCartQty: (key: string, delta: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  createOrder: (
    payload: Omit<Order, 'id' | 'orderNumber' | 'status' | 'createdAt' | 'updatedAt'>
  ) => Promise<Order>;
  submitContactMessage: (payload: Omit<ContactMessage, 'id' | 'read' | 'createdAt'>) => Promise<void>;
  loginAdminCredentials: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  loginAdminGoogle: () => Promise<{ ok: boolean; error?: string }>;
  logoutAdmin: () => Promise<void>;
  saveProduct: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => Promise<{ savedToCloud: boolean }>;
  deleteProduct: (id: string) => Promise<void>;
  saveSettings: (next: StoreSettings) => Promise<{ savedToCloud: boolean }>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  deleteOrder: (orderId: string) => Promise<void>;
  markMessageRead: (messageId: string, read: boolean) => Promise<void>;
  deleteMessage: (messageId: string) => Promise<void>;
  seedCatalogToFirestore: () => Promise<{ count: number }>;
  refreshAdminData: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function normalizeTimestamp(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (typeof val === 'string') return val;
  if (typeof val === 'number') return new Date(val).toISOString();
  if (typeof val === 'object' && val !== null && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  return new Date().toISOString();
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() =>
    readLocalJson<Product[]>(LOCAL_PRODUCTS_KEY, SEED_PRODUCTS)
  );
  const [settings, setSettings] = useState<StoreSettings>(() =>
    readLocalJson<StoreSettings>(LOCAL_SETTINGS_KEY, DEFAULT_SETTINGS)
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    readLocalJson<Order[]>(LOCAL_ORDERS_KEY, [])
  );
  const [messages, setMessages] = useState<ContactMessage[]>(() =>
    readLocalJson<ContactMessage[]>(LOCAL_MESSAGES_KEY, [])
  );
  const [cart, setCart] = useState<CartItem[]>(() => readLocalJson<CartItem[]>(CART_STORAGE_KEY, []));
  const [loading, setLoading] = useState(true);
  const [cloudConnected, setCloudConnected] = useState(false);
  const [cloudHasProducts, setCloudHasProducts] = useState(false);
  const [isCartOpen, setCartOpen] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [adminAuthenticated, setAdminAuthenticated] = useState<boolean>(() => {
    try {
      return (
        sessionStorage.getItem(ADMIN_SESSION_KEY) === '1' ||
        localStorage.getItem(ADMIN_SESSION_KEY) === '1'
      );
    } catch {
      return false;
    }
  });

  const isFirebaseAdmin = useMemo(
    () => isFirebaseAdminEmail(firebaseUser?.email, firebaseUser?.emailVerified),
    [firebaseUser]
  );

  // Persist cart
  useEffect(() => {
    writeLocalJson(CART_STORAGE_KEY, cart);
  }, [cart]);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      if (user && isFirebaseAdminEmail(user.email, user.emailVerified)) {
        setAdminAuthenticated(true);
        try {
          sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
        } catch {
          // ignore
        }
      }
    });
    return unsub;
  }, []);

  // Load public catalog & settings from Firestore on boot
  useEffect(() => {
    let active = true;
    async function boot() {
      try {
        const connected = await testConnection();
        if (!active) return;
        setCloudConnected(connected);

        // Fetch public products (bounded query)
        try {
          const prodSnap = await getDocs(query(collection(db, 'products'), limit(120)));
          if (active && !prodSnap.empty) {
            const loaded: Product[] = prodSnap.docs.map((d) => {
              const data = d.data();
              return {
                id: d.id,
                name: String(data.name || ''),
                price: Number(data.price || 0),
                promoPrice: data.promoPrice ?? null,
                originalPrice: data.originalPrice ?? null,
                category: data.category,
                description: String(data.description || ''),
                status: data.status === 'Esgotado' ? 'Esgotado' : 'Disponível',
                images: Array.isArray(data.images) ? data.images : [],
                videos: Array.isArray(data.videos) ? data.videos : [],
                variations: Array.isArray(data.variations) ? data.variations : [],
                featured: Boolean(data.featured),
                stockCount: typeof data.stockCount === 'number' ? data.stockCount : 10,
                salesCount: typeof data.salesCount === 'number' ? data.salesCount : 0,
                createdAt: normalizeTimestamp(data.createdAt),
                updatedAt: normalizeTimestamp(data.updatedAt),
              };
            });
            setProducts(loaded);
            setCloudHasProducts(true);
            writeLocalJson(LOCAL_PRODUCTS_KEY, loaded);
          } else if (active) {
            setCloudHasProducts(false);
          }
        } catch (err) {
          console.warn('Catálogo carregado localmente:', err);
        }

        // Fetch storefront settings
        try {
          const setSnap = await getDoc(doc(db, 'settings', 'storefront'));
          if (active && setSnap.exists()) {
            const data = setSnap.data();
            const merged: StoreSettings = {
              ...DEFAULT_SETTINGS,
              ...data,
              updatedAt: normalizeTimestamp(data.updatedAt),
            };
            setSettings(merged);
            writeLocalJson(LOCAL_SETTINGS_KEY, merged);
          }
        } catch (err) {
          console.warn('Configurações carregadas localmente:', err);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    boot();
    return () => {
      active = false;
    };
  }, []);

  // Load private admin orders & messages when Firebase admin signs in
  const refreshAdminData = useCallback(async () => {
    if (!isFirebaseAdmin) return;
    try {
      const ordSnap = await getDocs(
        query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(150))
      );
      const cloudOrders: Order[] = ordSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          orderNumber: String(data.orderNumber || d.id),
          customerName: String(data.customerName || ''),
          customerPhone: String(data.customerPhone || ''),
          cep: String(data.cep || ''),
          street: String(data.street || ''),
          number: String(data.number || ''),
          complement: String(data.complement || ''),
          neighborhood: String(data.neighborhood || ''),
          city: String(data.city || ''),
          state: String(data.state || ''),
          items: Array.isArray(data.items) ? data.items : [],
          shippingMethod: data.shippingMethod || 'PAC',
          shippingCost: Number(data.shippingCost || 0),
          shippingDays: String(data.shippingDays || ''),
          subtotal: Number(data.subtotal || 0),
          total: Number(data.total || 0),
          notes: String(data.notes || ''),
          status: data.status || 'Pendente',
          createdAt: normalizeTimestamp(data.createdAt),
          updatedAt: normalizeTimestamp(data.updatedAt),
        };
      });
      setOrders(cloudOrders);
      writeLocalJson(LOCAL_ORDERS_KEY, cloudOrders);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'orders');
    }

    try {
      const msgSnap = await getDocs(
        query(collection(db, 'messages'), orderBy('createdAt', 'desc'), limit(100))
      );
      const cloudMsgs: ContactMessage[] = msgSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          name: String(data.name || ''),
          email: String(data.email || ''),
          phone: String(data.phone || ''),
          subject: String(data.subject || ''),
          message: String(data.message || ''),
          read: Boolean(data.read),
          createdAt: normalizeTimestamp(data.createdAt),
        };
      });
      setMessages(cloudMsgs);
      writeLocalJson(LOCAL_MESSAGES_KEY, cloudMsgs);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'messages');
    }
  }, [isFirebaseAdmin]);

  useEffect(() => {
    if (isFirebaseAdmin) {
      refreshAdminData().catch((e) => console.warn(e));
    }
  }, [isFirebaseAdmin, refreshAdminData]);

  // Cart helpers
  const addToCart = useCallback(
    (product: Product, selectedVariations: Record<string, string>, quantity = 1) => {
      const summary = Object.entries(selectedVariations)
        .filter(([, val]) => Boolean(val))
        .map(([k, v]) => `${k}: ${v}`)
        .join(' · ');
      const key = `${product.id}__${summary || 'padrao'}`;
      const unitPrice = product.promoPrice ?? product.price;

      setCart((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) =>
            i.key === key ? { ...i, quantity: Math.min(99, i.quantity + quantity) } : i
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            name: product.name,
            image: product.images[0] || '',
            unitPrice,
            quantity,
            selectedVariations,
            variationSummary: summary,
          },
        ];
      });
      setCartOpen(true);
    },
    []
  );

  const updateCartQty = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = useMemo(() => cart.reduce((acc, i) => acc + i.quantity, 0), [cart]);
  const cartSubtotal = useMemo(
    () => cart.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0),
    [cart]
  );

  // Create Order (writes to Firestore validated public create + local mirror)
  const createOrder = useCallback(
    async (
      payload: Omit<Order, 'id' | 'orderNumber' | 'status' | 'createdAt' | 'updatedAt'>
    ): Promise<Order> => {
      const orderNumber = generateOrderNumber();
      const id = `ord-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const nowIso = new Date().toISOString();

      const fullOrder: Order = {
        ...payload,
        id,
        orderNumber,
        status: 'Pendente',
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      // Tenta gravar diretamente no Firestore (regras permitem criação validada)
      try {
        await setDoc(doc(db, 'orders', id), {
          orderNumber,
          customerName: payload.customerName.trim().slice(0, 120),
          customerPhone: payload.customerPhone.trim().slice(0, 30),
          cep: payload.cep.trim().slice(0, 10),
          street: payload.street.trim().slice(0, 160),
          number: payload.number.trim().slice(0, 30),
          complement: (payload.complement || '').trim().slice(0, 120),
          neighborhood: payload.neighborhood.trim().slice(0, 120),
          city: payload.city.trim().slice(0, 120),
          state: payload.state.trim().toUpperCase().slice(0, 2),
          items: payload.items.slice(0, 40),
          shippingMethod: payload.shippingMethod,
          shippingCost: Number(payload.shippingCost),
          shippingDays: (payload.shippingDays || '').slice(0, 40),
          subtotal: Number(payload.subtotal),
          total: Number(payload.total),
          notes: (payload.notes || '').trim().slice(0, 1000),
          status: 'Pendente',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Pedido registrado localmente (verifique conexão Firestore):', err);
      }

      setOrders((prev) => {
        const next = [fullOrder, ...prev];
        writeLocalJson(LOCAL_ORDERS_KEY, next);
        return next;
      });

      clearCart();
      return fullOrder;
    },
    [clearCart]
  );

  // Submit Contact Message
  const submitContactMessage = useCallback(
    async (payload: Omit<ContactMessage, 'id' | 'read' | 'createdAt'>): Promise<void> => {
      const id = `msg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const localMsg: ContactMessage = {
        ...payload,
        id,
        read: false,
        createdAt: new Date().toISOString(),
      };

      try {
        await setDoc(doc(db, 'messages', id), {
          name: payload.name.trim().slice(0, 120),
          email: payload.email.trim().slice(0, 160),
          phone: (payload.phone || '').trim().slice(0, 30),
          subject: (payload.subject || '').trim().slice(0, 120),
          message: payload.message.trim().slice(0, 2000),
          read: false,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Mensagem salva localmente:', err);
      }

      setMessages((prev) => {
        const next = [localMsg, ...prev];
        writeLocalJson(LOCAL_MESSAGES_KEY, next);
        return next;
      });
    },
    []
  );

  // Admin Login (requested credentials admin@x.com / admin4321)
  const loginAdminCredentials = useCallback(async (email: string, password: string) => {
    try {
      const normalized = `${email.trim().toLowerCase()}:${password.trim()}`;
      const digest = await sha256Hex(normalized);
      if (digest === EXPECTED_CRED_HASH) {
        setAdminAuthenticated(true);
        try {
          sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
          localStorage.setItem(ADMIN_SESSION_KEY, '1');
        } catch {
          // ignore
        }
        return { ok: true };
      }
      return { ok: false, error: 'E-mail ou senha inválidos. Verifique seus dados de acesso.' };
    } catch {
      return { ok: false, error: 'Não foi possível validar o login. Tente novamente.' };
    }
  }, []);

  const loginAdminGoogle = useCallback(async () => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (!isFirebaseAdminEmail(cred.user.email, cred.user.emailVerified)) {
        await signOut(auth);
        return {
          ok: false,
          error: 'Esta conta Google não está autorizada como administradora do banco Firebase.',
        };
      }
      setAdminAuthenticated(true);
      try {
        sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
        localStorage.setItem(ADMIN_SESSION_KEY, '1');
      } catch {
        // ignore
      }
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Não foi possível concluir o login com Google.',
      };
    }
  }, []);

  const logoutAdmin = useCallback(async () => {
    setAdminAuthenticated(false);
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
      localStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // ignore
    }
    if (auth.currentUser) {
      await signOut(auth);
    }
  }, []);

  // Seed all 36 products + default settings to Firestore in a single batch
  const seedCatalogToFirestore = useCallback(async (): Promise<{ count: number }> => {
    if (!isFirebaseAdmin) {
      throw new Error('Conecte a conta Google administradora para publicar no Firebase.');
    }
    try {
      const batch = writeBatch(db);
      for (const product of SEED_PRODUCTS) {
        batch.set(doc(db, 'products', product.id), {
          id: product.id,
          name: product.name,
          price: product.price,
          promoPrice: product.promoPrice ?? null,
          originalPrice: product.originalPrice ?? null,
          category: product.category,
          description: product.description,
          status: product.status,
          images: product.images.slice(0, 10),
          videos: product.videos.slice(0, 5),
          variations: product.variations.slice(0, 6),
          featured: product.featured,
          stockCount: product.stockCount ?? 10,
          salesCount: product.salesCount ?? 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      batch.set(doc(db, 'settings', 'storefront'), {
        storeName: settings.storeName,
        slogan: settings.slogan,
        announcementBar: settings.announcementBar,
        heroTitle: settings.heroTitle,
        heroSubtitle: settings.heroSubtitle,
        heroCtaText: settings.heroCtaText,
        aboutTitle: settings.aboutTitle,
        aboutParagraph1: settings.aboutParagraph1,
        aboutParagraph2: settings.aboutParagraph2,
        aboutQuote: settings.aboutQuote,
        whatsappNumber: settings.whatsappNumber,
        instagramUrl: settings.instagramUrl,
        tiktokUrl: settings.tiktokUrl,
        email: settings.email,
        address: settings.address,
        freeShippingThreshold: settings.freeShippingThreshold,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      setCloudHasProducts(true);
      setProducts(SEED_PRODUCTS);
      writeLocalJson(LOCAL_PRODUCTS_KEY, SEED_PRODUCTS);
      return { count: SEED_PRODUCTS.length };
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'products');
    }
  }, [isFirebaseAdmin, settings]);

  // Product CRUD
  const saveProduct = useCallback(
    async (
      input: Omit<Product, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
    ): Promise<{ savedToCloud: boolean }> => {
      const id = input.id || slugifyId(input.name);
      const isExisting = products.some((p) => p.id === id);
      const nowIso = new Date().toISOString();

      const sanitized: Product = {
        id,
        name: input.name.trim().slice(0, 160),
        price: Number(input.price),
        promoPrice: input.promoPrice != null && input.promoPrice > 0 ? Number(input.promoPrice) : null,
        originalPrice:
          input.originalPrice != null && input.originalPrice > 0 ? Number(input.originalPrice) : null,
        category: input.category,
        description: input.description.trim().slice(0, 4000),
        status: input.status,
        images: input.images.filter(Boolean).slice(0, 10),
        videos: input.videos.filter(Boolean).slice(0, 5),
        variations: input.variations.slice(0, 6),
        featured: Boolean(input.featured),
        stockCount: typeof input.stockCount === 'number' ? Math.max(0, input.stockCount) : 0,
        salesCount: typeof input.salesCount === 'number' ? Math.max(0, input.salesCount) : 0,
        createdAt: isExisting
          ? products.find((p) => p.id === id)?.createdAt || nowIso
          : nowIso,
        updatedAt: nowIso,
      };

      let savedToCloud = false;
      // Firestore regras limitam URLs de imagem em 1000 chars (evitar base64 gigante no Firestore)
      const cloudImages = sanitized.images.filter((url) => url.length <= 1000);
      const cloudVideos = sanitized.videos.filter((url) => url.length <= 1000);

      if (isFirebaseAdmin) {
        try {
          if (isExisting) {
            await updateDoc(doc(db, 'products', id), {
              name: sanitized.name,
              price: sanitized.price,
              promoPrice: sanitized.promoPrice,
              originalPrice: sanitized.originalPrice,
              category: sanitized.category,
              description: sanitized.description,
              status: sanitized.status,
              images: cloudImages,
              videos: cloudVideos,
              variations: sanitized.variations,
              featured: sanitized.featured,
              stockCount: sanitized.stockCount,
              salesCount: sanitized.salesCount,
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(doc(db, 'products', id), {
              id: sanitized.id,
              name: sanitized.name,
              price: sanitized.price,
              promoPrice: sanitized.promoPrice,
              originalPrice: sanitized.originalPrice,
              category: sanitized.category,
              description: sanitized.description,
              status: sanitized.status,
              images: cloudImages,
              videos: cloudVideos,
              variations: sanitized.variations,
              featured: sanitized.featured,
              stockCount: sanitized.stockCount,
              salesCount: sanitized.salesCount,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
          savedToCloud = true;
        } catch (err) {
          handleFirestoreError(err, isExisting ? OperationType.UPDATE : OperationType.CREATE, `products/${id}`);
        }
      }

      setProducts((prev) => {
        const next = isExisting
          ? prev.map((p) => (p.id === id ? sanitized : p))
          : [sanitized, ...prev];
        writeLocalJson(LOCAL_PRODUCTS_KEY, next);
        return next;
      });
      return { savedToCloud };
    },
    [isFirebaseAdmin, products]
  );

  const deleteProduct = useCallback(
    async (id: string) => {
      if (isFirebaseAdmin) {
        try {
          await deleteDoc(doc(db, 'products', id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `products/${id}`);
        }
      }
      setProducts((prev) => {
        const next = prev.filter((p) => p.id !== id);
        writeLocalJson(LOCAL_PRODUCTS_KEY, next);
        return next;
      });
    },
    [isFirebaseAdmin]
  );

  const saveSettings = useCallback(
    async (next: StoreSettings): Promise<{ savedToCloud: boolean }> => {
      let savedToCloud = false;
      if (isFirebaseAdmin) {
        try {
          await setDoc(doc(db, 'settings', 'storefront'), {
            storeName: next.storeName.trim().slice(0, 80),
            slogan: next.slogan.trim().slice(0, 160),
            announcementBar: next.announcementBar.trim().slice(0, 180),
            heroTitle: next.heroTitle.trim().slice(0, 180),
            heroSubtitle: next.heroSubtitle.trim().slice(0, 400),
            heroCtaText: next.heroCtaText.trim().slice(0, 60),
            aboutTitle: next.aboutTitle.trim().slice(0, 160),
            aboutParagraph1: next.aboutParagraph1.trim().slice(0, 1200),
            aboutParagraph2: next.aboutParagraph2.trim().slice(0, 1200),
            aboutQuote: next.aboutQuote.trim().slice(0, 300),
            whatsappNumber: next.whatsappNumber.replace(/\D/g, '').slice(0, 20),
            instagramUrl: next.instagramUrl.trim().slice(0, 300),
            tiktokUrl: next.tiktokUrl.trim().slice(0, 300),
            email: next.email.trim().slice(0, 160),
            address: next.address.trim().slice(0, 240),
            freeShippingThreshold: Math.max(0, Number(next.freeShippingThreshold || 0)),
            updatedAt: serverTimestamp(),
          });
          savedToCloud = true;
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, 'settings/storefront');
        }
      }
      setSettings(next);
      writeLocalJson(LOCAL_SETTINGS_KEY, next);
      return { savedToCloud };
    },
    [isFirebaseAdmin]
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus) => {
      if (isFirebaseAdmin) {
        try {
          await updateDoc(doc(db, 'orders', orderId), {
            status,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
        }
      }
      setOrders((prev) => {
        const next = prev.map((o) =>
          o.id === orderId ? { ...o, status, updatedAt: new Date().toISOString() } : o
        );
        writeLocalJson(LOCAL_ORDERS_KEY, next);
        return next;
      });
    },
    [isFirebaseAdmin]
  );

  const deleteOrder = useCallback(
    async (orderId: string) => {
      if (isFirebaseAdmin) {
        try {
          await deleteDoc(doc(db, 'orders', orderId));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `orders/${orderId}`);
        }
      }
      setOrders((prev) => {
        const next = prev.filter((o) => o.id !== orderId);
        writeLocalJson(LOCAL_ORDERS_KEY, next);
        return next;
      });
    },
    [isFirebaseAdmin]
  );

  const markMessageRead = useCallback(
    async (messageId: string, read: boolean) => {
      if (isFirebaseAdmin) {
        try {
          await updateDoc(doc(db, 'messages', messageId), { read });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `messages/${messageId}`);
        }
      }
      setMessages((prev) => {
        const next = prev.map((m) => (m.id === messageId ? { ...m, read } : m));
        writeLocalJson(LOCAL_MESSAGES_KEY, next);
        return next;
      });
    },
    [isFirebaseAdmin]
  );

  const deleteMessage = useCallback(
    async (messageId: string) => {
      if (isFirebaseAdmin) {
        try {
          await deleteDoc(doc(db, 'messages', messageId));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `messages/${messageId}`);
        }
      }
      setMessages((prev) => {
        const next = prev.filter((m) => m.id !== messageId);
        writeLocalJson(LOCAL_MESSAGES_KEY, next);
        return next;
      });
    },
    [isFirebaseAdmin]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      products,
      settings,
      orders,
      messages,
      cart,
      loading,
      cloudConnected,
      cloudHasProducts,
      firebaseUser,
      isFirebaseAdmin,
      adminAuthenticated,
      isCartOpen,
      setCartOpen,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      cartCount,
      cartSubtotal,
      createOrder,
      submitContactMessage,
      loginAdminCredentials,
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
      refreshAdminData,
    }),
    [
      products,
      settings,
      orders,
      messages,
      cart,
      loading,
      cloudConnected,
      cloudHasProducts,
      firebaseUser,
      isFirebaseAdmin,
      adminAuthenticated,
      isCartOpen,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      cartCount,
      cartSubtotal,
      createOrder,
      submitContactMessage,
      loginAdminCredentials,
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
      refreshAdminData,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore deve ser usado dentro de StoreProvider.');
  return ctx;
}
