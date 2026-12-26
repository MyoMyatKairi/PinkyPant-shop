import { Order, OrderItem, OrderStatus, Product, ProductCategory, ProductSelection } from '../types/shop';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Formal shoes',
  'Heels',
  'Clothing',
  'Accessories',
];

// Files are grouped by item code: shoe-photos-full/SH-101/SH-101-1.jpg
const photo = (file: string) =>
  `/assets/shoe-photos-full/${file.slice(0, file.lastIndexOf('-'))}/${file}.jpg`;

export const STUDIO_IMAGE_PRESETS: { label: string; url: string }[] = [101, 102, 103, 104, 105].map(
  (n) => ({ label: `SH-${n}`, url: photo(`SH-${n}-1`) })
);

/** Seeded stock for "in stock" rows: the shoe list only says yes/no. Edit real counts in /admin. */
const DEFAULT_STOCK = 10;

const sizeRange = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => String(from + i));

type ShoeRow = Pick<
  Product,
  | 'sku'
  | 'name'
  | 'nameMm'
  | 'category'
  | 'gender'
  | 'sizes'
  | 'colors'
  | 'price'
  | 'description'
  | 'descriptionMm'
  | 'keywords'
> & { inStock: boolean; heelHeights?: string[] };

// Mirrors public/assets/Shoe_List.xlsx
const SHOE_LIST: ShoeRow[] = [
  {
    sku: 'SH-101',
    name: 'Chunky-sole lace-up derby',
    nameMm: 'အောက်ခံထူ ကြိုးချည်ဖိနပ် (အနက်ပြောင်)',
    category: 'Formal shoes',
    gender: 'Men',
    sizes: sizeRange(41, 46),
    colors: ['Black'],
    price: 375000,
    inStock: true,
    description:
      'Glossy black lace-up with a stitched seam around a squared toe, thick chunky black tread sole and low heel. The underside of the sole is red.',
    descriptionMm:
      'အနက်ပြောင် ကြိုးချည်ဖိနပ်။ လေးထောင့်ဆန်ဆန် ဦးပိုင်းမှာ အပ်ချုပ်ရိုးပါပြီး အောက်ခံ အနက်ထူထူနဲ့ ဒေါက်နိမ့်ဖြစ်ပါတယ်။ ဖိနပ်အောက်ခြေက အနီရောင်ပါ။',
    keywords: 'derby, lace up, chunky sole, black formal shoe, red sole',
  },
  {
    sku: 'SH-102',
    name: 'Patent cap-toe oxford',
    nameMm: 'အနက်ပြောင် ကြိုးချည်ဖိနပ် (oxford)',
    category: 'Formal shoes',
    gender: 'Men',
    sizes: sizeRange(38, 46),
    colors: ['Black'],
    price: 295000,
    inStock: true,
    description:
      'Slim shiny black patent lace-up with a straight seam across a narrow toe, thin flat sole and low heel. Red lining inside and red underside.',
    descriptionMm:
      'ပါးလျသွယ်လျတဲ့ အနက်ပြောင် ကြိုးချည်ဖိနပ်။ ဦးသွယ်သွယ်ပေါ်မှာ အပ်ချုပ်ရိုးဖြောင့်ပါပြီး အောက်ခံပါး၊ ဒေါက်နိမ့်ဖြစ်ပါတယ်။ အတွင်းခံနဲ့ အောက်ခြေက အနီရောင်ပါ။',
    keywords: 'oxford, lace up, dress shoe, office shoe, wedding, red sole',
  },
  {
    sku: 'SH-103',
    name: 'Patent pointed pump',
    nameMm: 'ဒေါက်ချွန်ဖိနပ် (အပြောင်)',
    category: 'Heels',
    gender: 'Women',
    sizes: sizeRange(35, 45),
    colors: ['Black', 'Nude'],
    heelHeights: ['6 cm', '8 cm', '10 cm', '12 cm'],
    price: 215000,
    inStock: true,
    description:
      'Shiny patent closed pump with a sharp pointed toe, a plain thin stiletto heel in the same colour as the shoe, and a red underside.',
    descriptionMm:
      'အပြောင်သား ဒေါက်ချွန်ဖိနပ်။ ဦးချွန်ချွန်၊ ဖိနပ်နဲ့ အရောင်တူ သွယ်လျတဲ့ ဒေါက်၊ အောက်ခြေ အနီရောင်ဖြစ်ပါတယ်။',
    keywords: 'stiletto, high heel, pointed, pump, black heel, nude heel, red sole',
  },
  {
    sku: 'SH-104',
    name: 'Dagger-heel pointed pump',
    nameMm: 'ဓားပုံဒေါက် ဒေါက်ချွန်ဖိနပ်',
    category: 'Heels',
    gender: 'Women',
    sizes: sizeRange(34, 43),
    colors: ['Gold heel', 'Silver heel'],
    heelHeights: ['8 cm', '10 cm'],
    price: 160000,
    inStock: true,
    description:
      'Shiny black patent closed pump with a pointed toe. The metal heel is shaped like a dagger, with its handle on the back of the shoe. Red glitter underside. The shoe is black; you choose the colour of the metal heel.',
    descriptionMm:
      'အနက်ပြောင် ဦးချွန်ဒေါက်ဖိနပ်။ သတ္တုဒေါက်က ဓားပုံစံဖြစ်ပြီး ဓားရိုးက ဖိနပ်နောက်ဘက်မှာ ပါပါတယ်။ အောက်ခြေက အနီရောင် တောက်ပပါ။ ဖိနပ်က အနက်ရောင်ဖြစ်ပြီး ဒေါက်အရောင်ကို ရွေးနိုင်ပါတယ်။',
    keywords: 'dagger heel, sword heel, metal heel, gold heel, silver heel, stiletto, ဓားဒေါက်',
  },
  {
    sku: 'SH-105',
    name: 'Fang-heel strappy sandal',
    nameMm: 'အစွယ်ပုံဒေါက် ကြိုးသိုင်းဖိနပ်',
    category: 'Heels',
    gender: 'Women',
    sizes: sizeRange(35, 44),
    colors: ['Black', 'Silver', 'Gold'],
    price: 185000,
    inStock: true,
    description:
      'Open-toe slip-on sandal with thin crossing straps. The wedge heel is sculpted like an open jaw, with long fangs above and small teeth below. Glossy black or mirror-metallic silver or gold.',
    descriptionMm:
      'ကြိုးပါးကြက်ခြေခတ် ခြေချောင်းပေါ် စွပ်စီးဖိနပ်။ ဒေါက်က ပါးစပ်ဟထားသလို အပေါ်မှာ အစွယ်ရှည်၊ အောက်မှာ သွားငယ်လေးတွေ ပါပါတယ်။ အနက်ပြောင်၊ ငွေရောင်၊ ရွှေရောင် ရနိုင်ပါတယ်။',
    keywords: 'fang heel, teeth heel, monster heel, sandal, wedge, အစွယ်ဒေါက်',
  },
];

export const DEFAULT_PRODUCTS: Product[] = SHOE_LIST.map(({ inStock, heelHeights, ...row }, i) => ({
  ...row,
  id: row.sku.toLowerCase(),
  heelHeights: heelHeights ?? [],
  stock: inStock ? DEFAULT_STOCK : 0,
  available: inStock,
  featured: inStock,
  details: '',
  imageUrl: photo(`${row.sku}-1`),
  images: [photo(`${row.sku}-2`), photo(`${row.sku}-3`)],
  createdAt: `2026-12-26T0${i}:00:00.000Z`,
  updatedAt: `2026-12-26T0${9 - i}:00:00.000Z`,
}));

/** One cart line per product + size + colour + heel height. */
export function cartLineKey(line: ProductSelection & { productId: string }): string {
  return [line.productId, line.size, line.color, line.heelHeight].join('|');
}

export function describeSelection({ size, color, heelHeight }: ProductSelection): string {
  return [size && `Size ${size}`, color, heelHeight && `${heelHeight} heel`].filter(Boolean).join(', ');
}

export function generateSku(category: ProductCategory): string {
  const prefixMap: Record<ProductCategory, string> = {
    'Formal shoes': 'SH',
    Heels: 'HL',
    Clothing: 'CL',
    Accessories: 'AC',
  };
  const num = Math.floor(100 + Math.random() * 899);
  return `PP-${prefixMap[category]}-${num}`;
}

export function createOrderRecord(params: {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  paymentMethod: 'Card on Delivery' | 'Cash on Delivery';
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
}): Order {
  // Time-based so two shoppers don't get the same ID (customers cannot read existing orders).
  const orderNumber = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 4)}`.toUpperCase();
  return {
    id: `PP-${orderNumber}`,
    customerName: params.customerName.trim(),
    customerEmail: params.customerEmail.trim(),
    customerPhone: params.customerPhone.trim(),
    shippingAddress: params.shippingAddress.trim(),
    paymentMethod: params.paymentMethod,
    items: params.items,
    subtotal: params.subtotal,
    shippingFee: params.shippingFee,
    total: params.subtotal + params.shippingFee,
    status: 'Preparing' as OrderStatus,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Compresses an uploaded image file to a clean JPEG data URL sized nicely
 * for both local persistence and future cloud upload.
 */
export function compressImageFile(file: File, maxDimension = 640): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.76));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function formatCurrency(value: number): string {
  return `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(value)} Ks`;
}
