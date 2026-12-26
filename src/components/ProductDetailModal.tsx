import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Product, ProductSelection } from '../types/shop';
import { useI18n } from '../i18n';
import { ShopImage } from './ShopImage';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (productId: string, selection: ProductSelection, quantity: number) => void;
}

export function ProductDetailModal({ product, onClose, onAddToCart }: ProductDetailModalProps) {
  const { t } = useI18n();
  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  return (
    <AnimatePresence>
      {product && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-ink/50"
          />
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="relative z-10 w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label={t('close')}
              className="absolute top-3 right-3 z-20 w-10 h-10 rounded-full bg-white border border-line flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            {/* key resets photo and choices when another product opens */}
            <ProductDetails key={product.id} product={product} onAddToCart={onAddToCart} />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function ProductDetails({
  product,
  onAddToCart,
}: {
  product: Product;
  onAddToCart: ProductDetailModalProps['onAddToCart'];
}) {
  const { lang, t, tv, price, list } = useI18n();
  const photos = [product.imageUrl, ...product.images.filter((url) => url !== product.imageUrl)];
  const only = (options: string[]) => (options.length === 1 ? options[0] : undefined);

  const [photo, setPhoto] = useState(photos[0]);
  const [size, setSize] = useState(only(product.sizes));
  const [color, setColor] = useState(only(product.colors));
  const [heelHeight, setHeelHeight] = useState(only(product.heelHeights));
  const [justAdded, setJustAdded] = useState(false);

  const inStock = product.available && product.stock > 0;
  const missing = [
    product.sizes.length > 0 && !size && t('size'),
    product.colors.length > 0 && !color && t('color'),
    product.heelHeights.length > 0 && !heelHeight && t('heelHeight'),
  ].filter((item) => typeof item === 'string');

  const handleAdd = () => {
    onAddToCart(product.id, { size, color, heelHeight }, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <div className="grid md:grid-cols-2">
      <div className="bg-blush p-4 space-y-3">
        <ShopImage
          key={photo}
          src={photo}
          alt={product.name}
          className="w-full aspect-[3/4] max-h-[70vh] object-contain rounded-xl"
        />
        {photos.length > 1 && (
          <div className="flex gap-2 justify-center">
            {photos.map((url, i) => (
              <button
                key={url}
                type="button"
                onClick={() => setPhoto(url)}
                aria-label={`${t('photo')} ${i + 1}`}
                aria-pressed={photo === url}
                className="w-16 h-16 rounded-lg overflow-hidden border-2 border-transparent aria-pressed:border-pink cursor-pointer"
              >
                <ShopImage src={url} alt="" className="w-full h-full object-contain bg-white" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="p-6 sm:p-8 space-y-5">
        <div>
          <h2 id="product-modal-title" className="font-serif text-3xl font-semibold leading-tight pr-8">
            {lang === 'my' ? product.nameMm || product.name : product.name}
          </h2>
          {product.nameMm && (
            <p lang={lang === 'my' ? 'en' : 'my'} className="text-sm text-muted">
              {lang === 'my' ? product.name : product.nameMm}
            </p>
          )}
          <p className="mt-2 text-2xl font-semibold text-pink-deep tabular-nums">
            {price(product.price)}
          </p>
        </div>

        <p className="text-sm leading-relaxed">
          {(lang === 'my' && product.descriptionMm) || product.description}
        </p>
        {product.details && <p className="text-xs text-muted">{product.details}</p>}

        <Options label={t('size')} options={product.sizes} value={size} onChange={setSize} />
        <Options label={t('color')} display={tv} options={product.colors} value={color} onChange={setColor} />
        <Options
          label={t('heelHeight')}
          options={product.heelHeights}
          value={heelHeight}
          onChange={setHeelHeight}
        />

        <button
          type="button"
          onClick={handleAdd}
          disabled={!inStock || missing.length > 0}
          aria-live="polite"
          className="w-full py-4 rounded-full bg-pink hover:bg-pink-deep text-white font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:bg-line disabled:text-muted disabled:cursor-not-allowed"
        >
          {!inStock ? (
            t('soldOut')
          ) : justAdded ? (
            <>
              <Check className="w-4 h-4" aria-hidden="true" /> {t('added')}
            </>
          ) : missing.length > 0 ? (
            t('choose', { items: list(missing) })
          ) : (
            t('addToBag')
          )}
        </button>
        <p className="text-xs text-muted">{t('itemCode')} {product.sku}</p>
      </div>
    </div>
  );
}

function Options({
  label,
  options,
  value,
  onChange,
  display = (option) => option,
}: {
  label: string;
  options: string[];
  value?: string;
  onChange: (next: string) => void;
  display?: (option: string) => string;
}) {
  if (options.length === 0) return null;
  return (
    <fieldset>
      <legend className="text-sm font-semibold mb-2">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={value === option}
            onClick={() => onChange(option)}
            className="min-w-11 px-3 py-2 rounded-full border border-line text-sm hover:border-pink aria-pressed:bg-ink aria-pressed:border-ink aria-pressed:text-white cursor-pointer"
          >
            {display(option)}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
