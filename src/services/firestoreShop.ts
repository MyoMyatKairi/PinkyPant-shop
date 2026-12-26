import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { Order, OrderStatus, Product } from '../types/shop';

const PRODUCTS_COLLECTION = 'products';
const ORDERS_COLLECTION = 'orders';
const MAX_IMAGE_STRING_LENGTH = 500_000; // Keep documents well below Firestore's 1MB cap

function sanitizeProductForFirestore(product: Product): Record<string, unknown> {
  if (product.imageUrl.length > MAX_IMAGE_STRING_LENGTH) {
    throw new Error('Image is too large for Firestore. Please choose a smaller image or use an image URL.');
  }

  const data: Record<string, unknown> = {
    id: product.id,
    sku: product.sku.slice(0, 40),
    name: product.name.slice(0, 140),
    nameMm: (product.nameMm ?? '').slice(0, 200),
    descriptionMm: (product.descriptionMm ?? '').slice(0, 1000),
    category: product.category,
    gender: product.gender,
    sizes: product.sizes.slice(0, 40),
    colors: product.colors.slice(0, 20),
    heelHeights: product.heelHeights.slice(0, 20),
    keywords: product.keywords.slice(0, 300),
    images: product.images.filter((url) => url.length <= 2000).slice(0, 8),
    price: Number(product.price),
    stock: Math.max(0, Math.floor(Number(product.stock) || 0)),
    available: Boolean(product.available),
    featured: Boolean(product.featured),
    description: product.description.slice(0, 1000),
    details: product.details.slice(0, 500),
    imageUrl: product.imageUrl,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };

  if (typeof product.compareAtPrice === 'number' && product.compareAtPrice > product.price) {
    data.compareAtPrice = product.compareAtPrice;
  }

  return data;
}

function toStringList(value: unknown): string[] {
  return Array.isArray(value) ? value.map(String) : [];
}

export function subscribeProducts(
  onData: (products: Product[]) => void,
  onError: (message: string) => void
): () => void {
  const productsQuery = query(collection(db, PRODUCTS_COLLECTION), limit(100));
  return onSnapshot(
    productsQuery,
    (snapshot) => {
      const items: Product[] = snapshot.docs.map((snap) => {
        const d = snap.data();
        return {
          id: snap.id,
          sku: String(d.sku ?? ''),
          name: String(d.name ?? 'Untitled Item'),
          nameMm: String(d.nameMm ?? ''),
          descriptionMm: String(d.descriptionMm ?? ''),
          category: d.category ?? 'Formal shoes',
          gender: d.gender ?? 'Unisex',
          sizes: toStringList(d.sizes),
          colors: toStringList(d.colors),
          heelHeights: toStringList(d.heelHeights),
          keywords: String(d.keywords ?? ''),
          images: toStringList(d.images),
          price: Number(d.price ?? 0),
          compareAtPrice: typeof d.compareAtPrice === 'number' ? d.compareAtPrice : undefined,
          stock: Number(d.stock ?? 0),
          available: Boolean(d.available ?? true),
          featured: Boolean(d.featured ?? false),
          description: String(d.description ?? ''),
          details: String(d.details ?? ''),
          imageUrl: String(d.imageUrl ?? ''),
          createdAt: String(d.createdAt ?? new Date().toISOString()),
          updatedAt: String(d.updatedAt ?? new Date().toISOString()),
        };
      });
      items.sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
      onData(items);
    },
    (error) => {
      if (error.code === 'permission-denied') {
        onError(
          'Firestore denied access to "products". Publish the rules in firestore.rules under Firebase Console → Firestore Database → Rules, then click Reconnect.'
        );
        return;
      }
      onError(error.message || 'Unable to read products from Firestore.');
    }
  );
}

export function subscribeOrders(
  onData: (orders: Order[]) => void,
  onError: (message: string) => void
): () => void {
  const ordersQuery = query(collection(db, ORDERS_COLLECTION), limit(100));
  return onSnapshot(
    ordersQuery,
    (snapshot) => {
      const items: Order[] = snapshot.docs.map((snap) => {
        const d = snap.data();
        return {
          id: snap.id,
          customerName: String(d.customerName ?? ''),
          customerEmail: String(d.customerEmail ?? ''),
          customerPhone: String(d.customerPhone ?? ''),
          shippingAddress: String(d.shippingAddress ?? ''),
          paymentMethod:
            d.paymentMethod === 'Cash on Delivery' ? 'Cash on Delivery' : 'Card on Delivery',
          items: Array.isArray(d.items) ? d.items : [],
          subtotal: Number(d.subtotal ?? 0),
          shippingFee: Number(d.shippingFee ?? 0),
          total: Number(d.total ?? 0),
          status: (d.status as OrderStatus) ?? 'Preparing',
          createdAt: String(d.createdAt ?? new Date().toISOString()),
        };
      });
      items.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      onData(items);
    },
    (error) => {
      if (error.code === 'permission-denied') {
        onError(
          'Firestore denied access to "orders". Publish the rules in firestore.rules under Firebase Console → Firestore Database → Rules, then click Reconnect.'
        );
        return;
      }
      onError(error.message || 'Unable to read orders from Firestore.');
    }
  );
}

export async function saveProductToFirestore(product: Product): Promise<void> {
  const path = `${PRODUCTS_COLLECTION}/${product.id}`;
  try {
    const sanitized = sanitizeProductForFirestore(product);
    await setDoc(doc(db, PRODUCTS_COLLECTION, product.id), sanitized);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateProductFieldsInFirestore(
  productId: string,
  updates: Partial<Pick<Product, 'price' | 'stock' | 'available'>>
): Promise<void> {
  const path = `${PRODUCTS_COLLECTION}/${productId}`;
  try {
    await updateDoc(doc(db, PRODUCTS_COLLECTION, productId), {
      ...updates,
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProductFromFirestore(productId: string): Promise<void> {
  const path = `${PRODUCTS_COLLECTION}/${productId}`;
  try {
    await deleteDoc(doc(db, PRODUCTS_COLLECTION, productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedDefaultProductsToFirestore(products: Product[]): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const product of products) {
      const ref = doc(db, PRODUCTS_COLLECTION, product.id);
      batch.set(ref, sanitizeProductForFirestore(product));
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, PRODUCTS_COLLECTION);
  }
}

export async function createOrderInFirestore(order: Order): Promise<void> {
  const path = `${ORDERS_COLLECTION}/${order.id}`;
  try {
    await setDoc(doc(db, ORDERS_COLLECTION, order.id), {
      id: order.id,
      customerName: order.customerName.slice(0, 120),
      customerEmail: order.customerEmail.slice(0, 160),
      customerPhone: order.customerPhone.slice(0, 40),
      shippingAddress: order.shippingAddress.slice(0, 400),
      paymentMethod: order.paymentMethod,
      items: order.items.slice(0, 50),
      subtotal: Number(order.subtotal),
      shippingFee: Number(order.shippingFee),
      total: Number(order.total),
      status: order.status,
      createdAt: order.createdAt,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateOrderStatusInFirestore(
  orderId: string,
  status: OrderStatus
): Promise<void> {
  const path = `${ORDERS_COLLECTION}/${orderId}`;
  try {
    await updateDoc(doc(db, ORDERS_COLLECTION, orderId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
