export type ProductCategory = 'Formal shoes' | 'Heels' | 'Clothing' | 'Accessories';

export type Gender = 'Men' | 'Women' | 'Unisex';

export interface Product {
  id: string;
  sku: string;
  name: string;
  nameMm?: string;
  descriptionMm?: string;
  category: ProductCategory;
  gender: Gender;
  sizes: string[];
  colors: string[];
  heelHeights: string[];
  keywords: string;
  /** Extra gallery photos, shown after imageUrl. */
  images: string[];
  price: number;
  compareAtPrice?: number;
  stock: number;
  available: boolean;
  featured: boolean;
  description: string;
  details: string;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductSelection {
  size?: string;
  color?: string;
  heelHeight?: string;
}

export interface CartItem extends ProductSelection {
  productId: string;
  quantity: number;
}

export type OrderStatus = 'Preparing' | 'Shipped' | 'Delivered';

export interface OrderItem extends ProductSelection {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  paymentMethod: 'Card on Delivery' | 'Cash on Delivery';
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
}

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';
