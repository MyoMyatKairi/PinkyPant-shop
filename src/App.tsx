/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { CartItem, Order, OrderItem, OrderStatus, Product, ProductSelection } from './types/shop';
import { cartLineKey, createOrderRecord, DEFAULT_PRODUCTS } from './services/shopStore';
import { auth, googleProvider, isAdminUser } from './lib/firebase';
import {
  createOrderInFirestore,
  deleteProductFromFirestore,
  saveProductToFirestore,
  seedDefaultProductsToFirestore,
  subscribeOrders,
  subscribeProducts,
  updateOrderStatusInFirestore,
  updateProductFieldsInFirestore,
} from './services/firestoreShop';
import { Storefront } from './components/Storefront';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { AdminDashboard } from './components/AdminDashboard';
import { ProductFormValues } from './components/ProductFormModal';

function isAdminRoute(): boolean {
  const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const hash = window.location.hash.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  return (
    path === '/admin' ||
    hash === '#/admin' ||
    hash === '#admin' ||
    params.get('admin') === '1' ||
    params.get('page') === 'admin'
  );
}

export default function App() {
  const [onAdminRoute, setOnAdminRoute] = useState<boolean>(() => isAdminRoute());
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const [firestoreProducts, setFirestoreProducts] = useState<Product[]>([]);
  const [hasFirestoreProducts, setHasFirestoreProducts] = useState(false);
  const [productsLoaded, setProductsLoaded] = useState(false);
  const [firestoreError, setFirestoreError] = useState<string | null>(null);
  const [firestoreRetryKey, setFirestoreRetryKey] = useState(0);
  const [orders, setOrders] = useState<Order[]>([]);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const isAdmin = isAdminUser(user);

  // Storefront displays live Firestore products once populated, falling back cleanly to studio showcase items
  const storefrontProducts = hasFirestoreProducts ? firestoreProducts : DEFAULT_PRODUCTS;

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const syncRoute = () => setOnAdminRoute(isAdminRoute());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  // Keyboard shortcut (Ctrl+Shift+A / Cmd+Shift+A) to open or leave /admin
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        if (isAdminRoute()) {
          window.history.pushState({}, '', '/');
          setOnAdminRoute(false);
        } else {
          window.history.pushState({}, '', '/admin');
          setOnAdminRoute(true);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Live Firestore products listener (public storefront + admin catalog)
  useEffect(() => {
    const unsubscribe = subscribeProducts(
      (items) => {
        setFirestoreProducts(items);
        setProductsLoaded(true);
        setHasFirestoreProducts(items.length > 0);
        setFirestoreError(null);
      },
      (errMessage) => {
        setFirestoreError(errMessage);
      }
    );
    return unsubscribe;
  }, [firestoreRetryKey]);

  // Live Firestore orders listener (strictly gated to signed-in admin on /admin)
  const adminUid = isAdmin ? user?.uid : null;
  useEffect(() => {
    if (!onAdminRoute || !authReady || !adminUid) return;
    const unsubscribe = subscribeOrders(
      (items) => {
        setOrders(items);
      },
      (errMessage) => {
        setFirestoreError(errMessage);
      }
    );
    return unsubscribe;
  }, [onAdminRoute, authReady, adminUid, firestoreRetryKey]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const navigateToStorefront = () => {
    window.history.pushState({}, '', '/');
    setOnAdminRoute(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unable to sign in with Google.';
      if (msg.includes('unauthorized-domain')) {
        setAuthError(
          `Add "${window.location.hostname}" under Firebase Console → Authentication → Settings → Authorized domains, then try signing in again.`
        );
      } else if (msg.includes('operation-not-allowed')) {
        setAuthError(
          'Enable Google sign-in under Firebase Console → Authentication → Sign-in method, then try again.'
        );
      } else {
        setAuthError(msg);
      }
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setOrders([]);
  };

  // Stock is counted per product, so every size/colour line of it shares the same limit.
  const quantityInCart = (lines: CartItem[], productId: string) =>
    lines.reduce((sum, line) => (line.productId === productId ? sum + line.quantity : sum), 0);

  const handleAddToCart = (productId: string, selection: ProductSelection, quantity: number) => {
    const product = storefrontProducts.find((p) => p.id === productId);
    if (!product || !product.available || product.stock <= 0) return;

    setCart((prev) => {
      const added = Math.min(quantity, product.stock - quantityInCart(prev, productId));
      if (added <= 0) return prev;
      const next: CartItem = { productId, ...selection, quantity: added };
      const key = cartLineKey(next);
      if (prev.some((line) => cartLineKey(line) === key)) {
        return prev.map((line) =>
          cartLineKey(line) === key ? { ...line, quantity: line.quantity + added } : line
        );
      }
      return [...prev, next];
    });
  };

  const handleUpdateCartQuantity = (lineKey: string, nextQty: number) => {
    setCart((prev) =>
      prev.flatMap((line) => {
        if (cartLineKey(line) !== lineKey) return [line];
        if (nextQty <= 0) return [];
        const stock = storefrontProducts.find((p) => p.id === line.productId)?.stock ?? 0;
        const others = quantityInCart(prev, line.productId) - line.quantity;
        return [{ ...line, quantity: Math.min(nextQty, Math.max(1, stock - others)) }];
      })
    );
  };

  const handleRemoveCartItem = (lineKey: string) => {
    setCart((prev) => prev.filter((line) => cartLineKey(line) !== lineKey));
  };

  const handlePlaceOrder = async (details: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    shippingAddress: string;
    paymentMethod: 'Card on Delivery' | 'Cash on Delivery';
    items: OrderItem[];
    subtotal: number;
    shippingFee: number;
  }): Promise<Order> => {
    const newOrder = createOrderRecord(details);

    await createOrderInFirestore(newOrder);
    setCart([]);
    return newOrder;
  };

  // While Firestore is empty the admin lists the built-in shoes, so save them all before the
  // first change. Waits for Firestore to answer so saved products are never overwritten.
  const ensureCatalogSaved = async () => {
    if (productsLoaded && !hasFirestoreProducts) {
      await seedDefaultProductsToFirestore(DEFAULT_PRODUCTS);
    }
  };

  const handleSaveProduct = async (values: ProductFormValues, existingId?: string) => {
    const now = new Date().toISOString();
    const existing = existingId
      ? storefrontProducts.find((item) => item.id === existingId)
      : undefined;

    const product: Product = {
      id: existingId || `prod-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ...values,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    await ensureCatalogSaved();
    await saveProductToFirestore(product);
  };

  const handleQuickPriceUpdate = async (productId: string, nextPrice: number) => {
    await ensureCatalogSaved();
    await updateProductFieldsInFirestore(productId, { price: nextPrice });
  };

  const handleQuickStockUpdate = async (productId: string, nextStock: number) => {
    await ensureCatalogSaved();
    await updateProductFieldsInFirestore(productId, { stock: nextStock });
  };

  const handleToggleAvailability = async (productId: string) => {
    const current = storefrontProducts.find((item) => item.id === productId);
    if (!current) return;
    await ensureCatalogSaved();
    await updateProductFieldsInFirestore(productId, { available: !current.available });
  };

  const handleDeleteProduct = async (productId: string) => {
    await ensureCatalogSaved();
    await deleteProductFromFirestore(productId);
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    await updateOrderStatusInFirestore(orderId, status);
  };

  const handleSeedStarterCatalog = async () => {
    // Only add what is missing, so prices and stock edited in /admin are never overwritten.
    await seedDefaultProductsToFirestore(
      DEFAULT_PRODUCTS.filter((item) => !firestoreProducts.some((p) => p.id === item.id))
    );
  };

  // Dedicated standalone Admin Dashboard route (/admin or #/admin)
  if (onAdminRoute) {
    return (
      <div className="min-h-screen bg-[#FDF1F5] text-[#2B0F1C]">
        <AdminDashboard
          authReady={authReady}
          user={user}
          isAdmin={isAdmin}
          authError={authError}
          firestoreError={firestoreError}
          products={productsLoaded ? storefrontProducts : firestoreProducts}
          orders={orders}
          hasFirestoreProducts={hasFirestoreProducts}
          missingStarterCount={
            DEFAULT_PRODUCTS.filter((item) => !firestoreProducts.some((p) => p.id === item.id)).length
          }
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
          onSaveProduct={handleSaveProduct}
          onQuickPriceUpdate={handleQuickPriceUpdate}
          onQuickStockUpdate={handleQuickStockUpdate}
          onToggleAvailability={handleToggleAvailability}
          onDeleteProduct={handleDeleteProduct}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onSeedStarterCatalog={handleSeedStarterCatalog}
          onRetryFirestore={() => {
            setFirestoreError(null);
            setFirestoreRetryKey((k) => k + 1);
          }}
          onBackToShop={navigateToStorefront}
        />
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white text-[#2B0F1C]">
        <Storefront
          products={storefrontProducts}
          cartCount={cartCount}
          onOpenCart={() => setCartOpen(true)}
          onSelectProduct={setSelectedProduct}
        />

        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
        />

        <CartDrawer
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          cart={cart}
          products={storefrontProducts}
          onUpdateQuantity={handleUpdateCartQuantity}
          onRemoveItem={handleRemoveCartItem}
          onPlaceOrder={handlePlaceOrder}
        />
      </div>
    </MotionConfig>
  );
}
