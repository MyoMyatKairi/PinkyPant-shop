import { useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertCircle,
  Check,
  ExternalLink,
  Lock,
  LogOut,
  Package,
  Pencil,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { Order, OrderStatus, Product, ProductCategory } from '../types/shop';
import { describeSelection, formatCurrency, PRODUCT_CATEGORIES } from '../services/shopStore';
import { ADMIN_EMAILS } from '../lib/firebase';
import { ProductFormModal, ProductFormValues } from './ProductFormModal';
import { ShopImage } from './ShopImage';

interface AdminDashboardProps {
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  authError: string | null;
  firestoreError: string | null;
  products: Product[];
  orders: Order[];
  hasFirestoreProducts: boolean;
  missingStarterCount: number;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSaveProduct: (values: ProductFormValues, existingId?: string) => Promise<void>;
  onQuickPriceUpdate: (productId: string, nextPrice: number) => Promise<void>;
  onQuickStockUpdate: (productId: string, nextStock: number) => Promise<void>;
  onToggleAvailability: (productId: string) => Promise<void>;
  onDeleteProduct: (productId: string) => Promise<void>;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  onSeedStarterCatalog: () => Promise<void>;
  onRetryFirestore: () => void;
  onBackToShop: () => void;
}

type AdminSection = 'inventory' | 'orders';

export function AdminDashboard({
  authReady,
  user,
  isAdmin,
  authError,
  firestoreError,
  products,
  orders,
  hasFirestoreProducts,
  missingStarterCount,
  onSignIn,
  onSignOut,
  onSaveProduct,
  onQuickPriceUpdate,
  onQuickStockUpdate,
  onToggleAvailability,
  onDeleteProduct,
  onUpdateOrderStatus,
  onSeedStarterCatalog,
  onRetryFirestore,
  onBackToShop,
}: AdminDashboardProps) {
  const [section, setSection] = useState<AdminSection>('inventory');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | ProductCategory>('All');
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [draftPrice, setDraftPrice] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setActionError(null);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  const metrics = useMemo(() => {
    const inStock = products.filter((p) => p.available && p.stock > 0).length;
    const lowOrOut = products.filter((p) => !p.available || p.stock <= 5).length;
    const revenue = orders.reduce((sum, o) => sum + o.total, 0);
    return {
      totalProducts: products.length,
      inStock,
      lowOrOut,
      orderCount: orders.length,
      revenue,
    };
  }, [products, orders]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((item) => {
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (q) {
        const hay = `${item.name} ${item.sku} ${item.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, searchQuery, categoryFilter]);

  // Loading auth state
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FFF9FA] flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <img src="/logo.png" alt="PinkyPant admin" className="h-20 w-auto mx-auto" />
          <p className="text-sm text-[#6E545E]">Checking admin session...</p>
        </div>
      </div>
    );
  }

  // Admin Sign-In Gate
  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#FFF9FA] flex items-center justify-center p-5 sm:p-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-md bg-white rounded-2xl border border-[#F1DCE3] p-8 space-y-6"
        >
          <div className="space-y-2 text-center">
            <div className="w-12 h-12 rounded-full bg-[#FDF2F5] text-[#D6246E] mx-auto flex items-center justify-center">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </div>
            <p className="text-xs font-medium text-[#9A4262]">Private Store Portal</p>
            <h1>
              <img src="/logo.png" alt="PinkyPant admin" className="h-24 w-auto mx-auto" />
            </h1>
            <p className="text-sm text-[#6E545E] leading-relaxed">
              Sign in with your authorized Google account to upload items, edit prices, and manage
              Firestore inventory.
            </p>
          </div>

          {user && !isAdmin && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-[#FDF2F5] border border-[#E7B5C7] text-xs text-[#A31E4D] space-y-2"
            >
              <p className="font-medium">Access restricted</p>
              <p>
                Signed in as <strong>{user.email}</strong>, which is not an authorized admin
                account (<strong>{ADMIN_EMAILS.join(', ')}</strong>).
              </p>
            </div>
          )}

          {authError && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-[#FDF2F5] border border-[#E7B5C7] text-xs text-[#A31E4D] leading-relaxed"
            >
              {authError}
            </div>
          )}

          <div className="space-y-3">
            {!user ? (
              <button
                type="button"
                onClick={() => void onSignIn()}
                className="w-full py-3.5 px-5 rounded-full bg-[#D6246E] hover:bg-[#B0185A] text-white text-sm font-medium transition-colors cursor-pointer"
              >
                Sign in with Google
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="w-full py-3.5 px-5 rounded-full bg-[#D6246E] hover:bg-[#B0185A] text-white text-sm font-medium transition-colors cursor-pointer"
              >
                Sign out and switch account
              </button>
            )}

            <button
              type="button"
              onClick={onBackToShop}
              className="w-full py-3 px-5 rounded-full border border-[#E8CCD6] bg-white hover:bg-[#FFF9FA] text-sm font-medium text-[#2B0F1C] transition-colors cursor-pointer"
            >
              Back to PinkyPant Storefront
            </button>
          </div>

          <p className="text-[11px] text-center text-[#8C707A]">
            Connected project: <span className="font-medium text-[#5E454F]">pinkypant-shop</span>
          </p>
        </motion.div>
      </div>
    );
  }

  const startInlinePriceEdit = (product: Product) => {
    setEditingPriceId(product.id);
    setDraftPrice(String(product.price));
  };

  const commitInlinePriceEdit = async (productId: string) => {
    const parsed = Number(draftPrice);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setEditingPriceId(null);
      return;
    }
    const rounded = Math.round(parsed * 100) / 100;
    setEditingPriceId(null);
    try {
      await onQuickPriceUpdate(productId, rounded);
      showToast(`Price updated to ${formatCurrency(rounded)}`);
    } catch {
      setActionError(
        'Could not update price in Firestore. Check that your Firestore database is created and Security Rules are published.'
      );
    }
  };

  const handleSeedStarter = async () => {
    setBusyAction(true);
    setActionError(null);
    try {
      await onSeedStarterCatalog();
      showToast('Shoe list imported');
    } catch {
      setActionError(
        'Could not write starter products to Firestore. Make sure Firestore Database is created and rules allow admin writes.'
      );
    } finally {
      setBusyAction(false);
    }
  };

  const activeDbError = actionError || firestoreError;

  return (
    <div className="min-h-screen bg-[#FFF9FA]">
      <div className="max-w-[1380px] mx-auto px-5 sm:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Workspace Sidebar */}
          <aside className="lg:col-span-3 bg-white rounded-2xl border border-[#F1DCE3] p-4 space-y-5 lg:sticky lg:top-8">
            <div className="px-2 pt-1 space-y-1">
              <p className="text-xs font-medium text-[#9A4262]">Private Store Portal</p>
              <h1>
                <img src="/logo.png" alt="PinkyPant admin" className="h-16 w-auto" />
              </h1>
              <p className="text-xs text-[#7A5E68] truncate">{user.email}</p>
            </div>

            <nav className="flex lg:flex-col gap-1.5" aria-label="Admin sections">
              <button
                type="button"
                onClick={() => setSection('inventory')}
                className={`flex-1 lg:flex-none flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  section === 'inventory'
                    ? 'bg-[#FDF2F5] text-[#D6246E]'
                    : 'text-[#5E454F] hover:bg-[#FFF9FA] hover:text-[#2B0F1C]'
                }`}
              >
                <span className="inline-flex items-center gap-2.5 whitespace-nowrap">
                  <Package className="w-4 h-4" aria-hidden="true" />
                  <span>Products &amp; Pricing</span>
                </span>
                <span className="text-xs tabular-nums">{products.length}</span>
              </button>

              <button
                type="button"
                onClick={() => setSection('orders')}
                className={`flex-1 lg:flex-none flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                  section === 'orders'
                    ? 'bg-[#FDF2F5] text-[#D6246E]'
                    : 'text-[#5E454F] hover:bg-[#FFF9FA] hover:text-[#2B0F1C]'
                }`}
              >
                <span className="inline-flex items-center gap-2.5 whitespace-nowrap">
                  <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                  <span>Orders</span>
                </span>
                <span className="text-xs tabular-nums">{orders.length}</span>
              </button>
            </nav>

            <div className="pt-4 border-t border-[#F1DCE3] space-y-2">
              <button
                type="button"
                onClick={onBackToShop}
                className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-medium text-[#5E454F] hover:bg-[#FFF9FA] hover:text-[#D6246E] transition-colors cursor-pointer"
              >
                <span>View Live Storefront</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => void onSignOut()}
                className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-medium text-[#7A5E68] hover:bg-[#FDF2F5] hover:text-[#B4234E] transition-colors cursor-pointer"
              >
                <span>Sign Out</span>
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </aside>

          {/* Main Admin Viewport */}
          <main className="lg:col-span-9 space-y-6 min-w-0">
            {/* Top Workspace Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#7A5E68]">
                  pinkypant-shop / {section === 'inventory' ? 'Inventory & Pricing' : 'Orders'}
                </p>
                <h2 className="font-serif text-3xl font-semibold text-[#2B0F1C] mt-0.5">
                  {section === 'inventory' ? 'Catalog & Price Manager' : 'Recent Store Orders'}
                </h2>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {toastMessage && (
                  <motion.span
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs font-medium text-[#B0185A] bg-[#FDF2F5] border border-[#ECCCD7] px-3 py-1.5 rounded-full whitespace-nowrap"
                  >
                    {toastMessage}
                  </motion.span>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setEditingProduct(null);
                    setFormOpen(true);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#D6246E] hover:bg-[#B0185A] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Upload New Product</span>
                </button>
              </div>
            </div>

            {/* Firestore Connection / Permission Notice */}
            {activeDbError && (
              <div className="bg-white rounded-2xl border border-[#E7B5C7] p-5 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle
                      className="w-5 h-5 text-[#B4234E] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="space-y-1">
                      <h3 className="text-sm font-semibold text-[#2B0F1C]">
                        Something went wrong with Firestore
                      </h3>
                      <p className="text-xs text-[#5E454F] leading-relaxed break-words">
                        {activeDbError}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActionError(null)}
                    className="p-1 text-[#7A5E68] hover:text-[#2B0F1C] cursor-pointer"
                    aria-label="Dismiss error"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setActionError(null);
                        onRetryFirestore();
                        showToast('Reconnecting to Firestore...');
                      }}
                      className="px-4 py-2 rounded-full bg-[#D6246E] hover:bg-[#B0185A] text-white text-xs font-medium transition-colors cursor-pointer"
                    >
                      Reconnect
                    </button>
                </div>
              </div>
            )}

            {/* Empty Firestore Seed Prompt */}
            {missingStarterCount > 0 && !firestoreError && (
              <div className="bg-white rounded-2xl border border-[#F1DCE3] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[#2B0F1C]">
                    {hasFirestoreProducts
                      ? `${missingStarterCount} shoes from your list are not in Firestore yet`
                      : 'Your shoe list is not saved to Firestore yet'}
                  </p>
                  <p className="text-xs text-[#6E545E]">
                    {hasFirestoreProducts
                      ? 'The shop shows only the products saved in Firestore.'
                      : 'The shoes below come from your shoe list. Import them now, or they are saved automatically with your first change.'}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyAction}
                  onClick={() => void handleSeedStarter()}
                  className="px-5 py-2.5 rounded-full bg-[#FDF2F5] hover:bg-[#D6246E] text-[#B0185A] hover:text-white border border-[#E8C0D0] text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                >
                  {busyAction ? 'Importing...' : `Import ${missingStarterCount} shoes`}
                </button>
              </div>
            )}

            {/* Flat KPI Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 bg-white rounded-2xl border border-[#F1DCE3] divide-y sm:divide-y-0 sm:divide-x divide-[#F1DCE3] overflow-hidden">
              <div className="p-5">
                <p className="text-xs text-[#6E545E]">Catalog Items</p>
                <p className="mt-1 text-2xl font-semibold text-[#2B0F1C] tabular-nums">
                  {metrics.totalProducts}
                </p>
              </div>
              <div className="p-5">
                <p className="text-xs text-[#6E545E]">Available in Shop</p>
                <p className="mt-1 text-2xl font-semibold text-[#2B0F1C] tabular-nums">
                  {metrics.inStock}
                </p>
              </div>
              <div className="p-5">
                <p className="text-xs text-[#6E545E]">Low or Out of Stock</p>
                <p className="mt-1 text-2xl font-semibold text-[#B4234E] tabular-nums">
                  {metrics.lowOrOut}
                </p>
              </div>
              <div className="p-5">
                <p className="text-xs text-[#6E545E]">Order Revenue</p>
                <p className="mt-1 text-2xl font-semibold text-[#2B0F1C] tabular-nums">
                  {formatCurrency(metrics.revenue)}
                </p>
              </div>
            </div>

            {section === 'inventory' ? (
              <div className="bg-white rounded-2xl border border-[#F1DCE3] overflow-hidden">
                {/* Table Filter Toolbar */}
                <div className="p-4 sm:p-5 border-b border-[#F1DCE3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="relative flex-1 max-w-sm">
                    <Search
                      className="w-4 h-4 text-[#8C707A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Filter by product name or SKU..."
                      aria-label="Filter inventory"
                      className="w-full pl-10 pr-4 py-2 text-sm bg-[#FFF9FA] border border-[#ECD3DC] rounded-xl text-[#2B0F1C] placeholder:text-[#9C828C] focus:outline-none focus:border-[#D6246E]"
                    />
                  </div>

                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                    {(['All', ...PRODUCT_CATEGORIES] as const).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategoryFilter(cat)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          categoryFilter === cat
                            ? 'bg-[#FDF2F5] text-[#D6246E]'
                            : 'text-[#6E545E] hover:text-[#2B0F1C]'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Product Inventory Table */}
                {filteredProducts.length === 0 ? (
                  <div className="py-16 px-6 text-center space-y-3">
                    <p className="font-serif text-2xl font-semibold text-[#2B0F1C]">
                      No products found
                    </p>
                    <p className="text-sm text-[#6E545E]">
                      Try another search or category, or upload a product.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProduct(null);
                        setFormOpen(true);
                      }}
                      className="mt-2 px-5 py-2.5 rounded-full bg-[#D6246E] text-white text-sm font-medium cursor-pointer"
                    >
                      Upload Product
                    </button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#F1DCE3] bg-[#FFF9FA] text-xs font-medium text-[#6E545E]">
                          <th className="py-3 px-5">Product</th>
                          <th className="py-3 px-4">Category</th>
                          <th className="py-3 px-4 text-right">Price (Click to Edit)</th>
                          <th className="py-3 px-4 text-right">Stock</th>
                          <th className="py-3 px-4">Availability</th>
                          <th className="py-3 px-5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F6E6EC] text-sm">
                        {filteredProducts.map((product) => {
                          const isEditingPrice = editingPriceId === product.id;
                          const isConfirmingDelete = confirmDeleteId === product.id;
                          const liveAvailable = product.available && product.stock > 0;

                          return (
                            <tr
                              key={product.id}
                              className="hover:bg-[#FFF9FA]/80 transition-colors"
                            >
                              <td className="py-3.5 px-5">
                                <div className="flex items-center gap-3.5 min-w-[220px]">
                                  <div className="w-12 h-10 rounded-lg overflow-hidden border border-[#F1DCE3] bg-[#FFF9FA] shrink-0">
                                    <ShopImage
                                      src={product.imageUrl}
                                      alt={product.name}
                                      fallbackTitle={product.name}
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="font-medium text-[#2B0F1C] truncate">
                                      {product.name}
                                    </p>
                                    <p className="text-xs text-[#7A5E68] tabular-nums">
                                      {product.sku}
                                    </p>
                                  </div>
                                </div>
                              </td>

                              <td className="py-3.5 px-4 text-[#5E454F] whitespace-nowrap">
                                {product.category}
                              </td>

                              <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                {isEditingPrice ? (
                                  <div className="inline-flex items-center justify-end gap-1.5">
                                    <input
                                      type="number"
                                      min="1"
                                      step="1"
                                      value={draftPrice}
                                      onChange={(e) => setDraftPrice(e.target.value)}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                          void commitInlinePriceEdit(product.id);
                                        }
                                        if (e.key === 'Escape') setEditingPriceId(null);
                                      }}
                                      autoFocus
                                      aria-label={`New price for ${product.name}`}
                                      className="w-24 px-2.5 py-1 text-right text-sm rounded-lg border border-[#D6246E] tabular-nums focus:outline-none"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => void commitInlinePriceEdit(product.id)}
                                      className="p-1.5 rounded-lg bg-[#D6246E] text-white hover:bg-[#B0185A] cursor-pointer"
                                      aria-label="Save price"
                                    >
                                      <Check className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingPriceId(null)}
                                      className="p-1.5 rounded-lg border border-[#E5C9D4] text-[#5E454F] hover:bg-[#FDF2F5] cursor-pointer"
                                      aria-label="Cancel price edit"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => startInlinePriceEdit(product)}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg hover:bg-[#FDF2F5] text-[#2B0F1C] font-semibold tabular-nums transition-colors cursor-pointer"
                                    title="Click to quickly update price"
                                  >
                                    <span>{formatCurrency(product.price)}</span>
                                    <Pencil
                                      className="w-3 h-3 text-[#9A7E88]"
                                      aria-hidden="true"
                                    />
                                  </button>
                                )}
                              </td>

                              <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                <div className="inline-flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void onQuickStockUpdate(
                                        product.id,
                                        Math.max(0, product.stock - 1)
                                      ).catch(() => {
                                        setActionError('Unable to update stock in Firestore.');
                                      })
                                    }
                                    className="w-6 h-6 rounded-md border border-[#ECD3DC] text-[#5E454F] hover:border-[#D6246E] hover:text-[#D6246E] text-xs cursor-pointer"
                                    aria-label={`Decrease stock for ${product.name}`}
                                  >
                                    -
                                  </button>
                                  <span
                                    className={`w-8 text-center tabular-nums font-medium ${
                                      product.stock <= 5 ? 'text-[#B4234E]' : 'text-[#2B0F1C]'
                                    }`}
                                  >
                                    {product.stock}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void onQuickStockUpdate(product.id, product.stock + 1).catch(
                                        () => {
                                          setActionError('Unable to update stock in Firestore.');
                                        }
                                      )
                                    }
                                    className="w-6 h-6 rounded-md border border-[#ECD3DC] text-[#5E454F] hover:border-[#D6246E] hover:text-[#D6246E] text-xs cursor-pointer"
                                    aria-label={`Increase stock for ${product.name}`}
                                  >
                                    +
                                  </button>
                                </div>
                              </td>

                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() =>
                                    void onToggleAvailability(product.id)
                                      .then(() =>
                                        showToast(
                                          product.available
                                            ? `${product.name} marked hidden`
                                            : `${product.name} listed in shop`
                                        )
                                      )
                                      .catch(() => {
                                        setActionError(
                                          'Unable to change availability in Firestore.'
                                        );
                                      })
                                  }
                                  className={`text-xs font-medium px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                                    liveAvailable
                                      ? 'bg-[#F3FAF5] border-[#CBEAD5] text-[#1D6A3B]'
                                      : 'bg-[#FDF2F5] border-[#ECCCD7] text-[#A31E4D]'
                                  }`}
                                >
                                  {liveAvailable
                                    ? 'Available'
                                    : product.stock === 0
                                      ? 'Out of Stock'
                                      : 'Hidden'}
                                </button>
                              </td>

                              <td className="py-3.5 px-5 text-right whitespace-nowrap">
                                {isConfirmingDelete ? (
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        void onDeleteProduct(product.id)
                                          .then(() => {
                                            setConfirmDeleteId(null);
                                            showToast(`Deleted ${product.name}`);
                                          })
                                          .catch(() => {
                                            setActionError('Unable to delete item in Firestore.');
                                          })
                                      }
                                      className="px-2.5 py-1 rounded-lg bg-[#B4234E] text-white text-xs font-medium cursor-pointer"
                                    >
                                      Confirm Delete
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteId(null)}
                                      className="px-2.5 py-1 rounded-lg border border-[#E5C9D4] text-xs text-[#2B0F1C] cursor-pointer"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                ) : (
                                  <div className="inline-flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingProduct(product);
                                        setFormOpen(true);
                                      }}
                                      className="px-3 py-1.5 rounded-lg border border-[#ECD3DC] text-xs font-medium text-[#2B0F1C] hover:border-[#D6246E] hover:text-[#D6246E] transition-colors cursor-pointer"
                                    >
                                      Edit
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteId(product.id)}
                                      className="p-1.5 rounded-lg text-[#8C707A] hover:text-[#B4234E] hover:bg-[#FDF2F5] transition-colors cursor-pointer"
                                      aria-label={`Delete ${product.name}`}
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ) : (
              /* Orders Section */
              <div className="bg-white rounded-2xl border border-[#F1DCE3] overflow-hidden">
                {orders.length === 0 ? (
                  <div className="py-16 px-6 text-center space-y-2">
                    <p className="font-serif text-2xl font-semibold text-[#2B0F1C]">
                      No orders placed yet
                    </p>
                    <p className="text-sm text-[#6E545E]">
                      Customer orders submitted from the PinkyPant storefront will appear here live.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-[#F1DCE3]">
                    {orders.map((order) => (
                      <div
                        key={order.id}
                        className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E545E]">
                            <span className="font-semibold text-[#2B0F1C] tabular-nums">
                              {order.id}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{order.customerName}</span>
                            <span aria-hidden="true">·</span>
                            <span>{order.paymentMethod}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {new Date(order.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-sm text-[#2B0F1C]">
                            {order.items
                              .map((item) =>
                                [`${item.name} × ${item.quantity}`, describeSelection(item)]
                                  .filter(Boolean)
                                  .join(': ')
                              )
                              .join('; ')}
                          </p>
                          <p className="text-xs text-[#7A5E68]">
                            {order.shippingAddress} · {order.customerPhone}
                          </p>
                        </div>

                        <div className="flex items-center justify-between md:justify-end gap-4 shrink-0">
                          <span className="text-base font-semibold text-[#2B0F1C] tabular-nums">
                            {formatCurrency(order.total)}
                          </span>

                          <select
                            value={order.status}
                            onChange={(e) => {
                              const nextStatus = e.target.value as OrderStatus;
                              void onUpdateOrderStatus(order.id, nextStatus)
                                .then(() => showToast(`Order ${order.id} set to ${nextStatus}`))
                                .catch(() => {
                                  setActionError('Unable to update order status in Firestore.');
                                });
                            }}
                            aria-label={`Order status for ${order.id}`}
                            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#ECD3DC] bg-[#FFF9FA] text-[#2B0F1C] focus:outline-none focus:border-[#D6246E] cursor-pointer"
                          >
                            <option value="Preparing">Preparing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </main>
        </div>
      </div>

      <ProductFormModal
        open={formOpen}
        editingProduct={editingProduct}
        onClose={() => setFormOpen(false)}
        onSave={(values, existingId) => {
          void onSaveProduct(values, existingId)
            .then(() =>
              showToast(existingId ? `Updated ${values.name}` : `Published ${values.name}`)
            )
            .catch(() => {
              setActionError(
                'Could not save product to Firestore. Verify Firestore is created and Security Rules allow admin writes.'
              );
            });
        }}
      />
    </div>
  );
}
