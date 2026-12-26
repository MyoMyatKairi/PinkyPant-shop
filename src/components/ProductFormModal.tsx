import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { ImagePlus, Link as LinkIcon, Upload, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Gender, Product, ProductCategory } from '../types/shop';
import {
  compressImageFile,
  generateSku,
  PRODUCT_CATEGORIES,
  STUDIO_IMAGE_PRESETS,
} from '../services/shopStore';
import { ShopImage } from './ShopImage';

export interface ProductFormValues {
  name: string;
  nameMm: string;
  descriptionMm: string;
  sku: string;
  category: ProductCategory;
  gender: Gender;
  sizes: string[];
  colors: string[];
  heelHeights: string[];
  keywords: string;
  images: string[];
  price: number;
  compareAtPrice?: number;
  stock: number;
  available: boolean;
  featured: boolean;
  description: string;
  details: string;
  imageUrl: string;
}

interface ProductFormModalProps {
  open: boolean;
  editingProduct: Product | null;
  onClose: () => void;
  onSave: (values: ProductFormValues, existingId?: string) => void;
}

const splitList = (value: string, separator: RegExp = /,/) =>
  value
    .split(separator)
    .map((part) => part.trim())
    .filter(Boolean);

export function ProductFormModal({
  open,
  editingProduct,
  onClose,
  onSave,
}: ProductFormModalProps) {
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [nameMm, setNameMm] = useState('');
  const [descriptionMm, setDescriptionMm] = useState('');
  const [gender, setGender] = useState<Gender>('Women');
  const [sizes, setSizes] = useState('');
  const [colors, setColors] = useState('');
  const [heelHeights, setHeelHeights] = useState('');
  const [keywords, setKeywords] = useState('');
  const [images, setImages] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Heels');
  const [price, setPrice] = useState('');
  const [compareAtPrice, setCompareAtPrice] = useState('');
  const [stock, setStock] = useState('12');
  const [available, setAvailable] = useState(true);
  const [featured, setFeatured] = useState(true);
  const [description, setDescription] = useState('');
  const [details, setDetails] = useState('');
  const [imageUrl, setImageUrl] = useState(STUDIO_IMAGE_PRESETS[0].url);
  const [imageMode, setImageMode] = useState<'upload' | 'url' | 'preset'>('upload');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingProduct) {
      setName(editingProduct.name);
      setNameMm(editingProduct.nameMm ?? '');
      setDescriptionMm(editingProduct.descriptionMm ?? '');
      setGender(editingProduct.gender);
      setSizes(editingProduct.sizes.join(', '));
      setColors(editingProduct.colors.join(', '));
      setHeelHeights(editingProduct.heelHeights.join(', '));
      setKeywords(editingProduct.keywords);
      setImages(editingProduct.images.join('\n'));
      setSku(editingProduct.sku);
      setCategory(editingProduct.category);
      setPrice(String(editingProduct.price));
      setCompareAtPrice(editingProduct.compareAtPrice ? String(editingProduct.compareAtPrice) : '');
      setStock(String(editingProduct.stock));
      setAvailable(editingProduct.available);
      setFeatured(editingProduct.featured);
      setDescription(editingProduct.description);
      setDetails(editingProduct.details);
      setImageUrl(editingProduct.imageUrl);
      setError('');
    } else {
      const initialCat: ProductCategory = 'Heels';
      setName('');
      setNameMm('');
      setDescriptionMm('');
      setGender('Women');
      setSizes('');
      setColors('');
      setHeelHeights('');
      setKeywords('');
      setImages('');
      setSku(generateSku(initialCat));
      setCategory(initialCat);
      setPrice('');
      setCompareAtPrice('');
      setStock('15');
      setAvailable(true);
      setFeatured(true);
      setDescription('');
      setDetails('');
      setImageUrl(STUDIO_IMAGE_PRESETS[0].url);
      setError('');
    }
  }, [open, editingProduct]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }
    setUploading(true);
    setError('');
    try {
      const compressed = await compressImageFile(file);
      setImageUrl(compressed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process this image.');
    } finally {
      setUploading(false);
    }
  };

  const handleCategoryChange = (nextCategory: ProductCategory) => {
    setCategory(nextCategory);
    if (!editingProduct) {
      setSku(generateSku(nextCategory));
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsedPrice = Number(price);
    const parsedCompare = compareAtPrice.trim() ? Number(compareAtPrice) : undefined;
    const parsedStock = Math.max(0, Math.floor(Number(stock) || 0));

    if (!name.trim()) {
      setError('Product name is required.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setError('Please enter a valid price greater than 0.');
      return;
    }
    if (parsedCompare !== undefined && (!Number.isFinite(parsedCompare) || parsedCompare <= parsedPrice)) {
      setError('Compare-at price must be higher than the selling price (or leave blank).');
      return;
    }

    onSave(
      {
        name: name.trim(),
        nameMm: nameMm.trim(),
        descriptionMm: descriptionMm.trim(),
        sku: sku.trim() || generateSku(category),
        category,
        gender,
        sizes: splitList(sizes),
        colors: splitList(colors),
        heelHeights: splitList(heelHeights),
        keywords: keywords.trim(),
        images: splitList(images, /\n/),
        price: Math.round(parsedPrice),
        compareAtPrice: parsedCompare ? Math.round(parsedCompare) : undefined,
        stock: parsedStock,
        available,
        featured,
        description:
          description.trim() || '',
        details: details.trim(),
        imageUrl: imageUrl.trim() || STUDIO_IMAGE_PRESETS[0].url,
      },
      editingProduct?.id
    );
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-form-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#2B0F1C]/35 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-3xl bg-white rounded-2xl border border-[#F1DCE3] shadow-2xl max-h-[90vh] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#F1DCE3] flex items-center justify-between gap-4">
              <div>
                <h2 id="product-form-title" className="font-serif text-2xl font-semibold text-[#2B0F1C]">
                  {editingProduct ? 'Edit Product' : 'Upload New Product'}
                </h2>
                <p className="text-xs text-[#6E545E] mt-0.5">
                  Changes publish immediately to the live pink storefront.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full hover:bg-[#FDF2F5] flex items-center justify-center text-[#2B0F1C] cursor-pointer"
                aria-label="Close product form"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form body */}
            <form id="admin-product-form" onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-6">
              {error && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-[#FDF2F5] border border-[#E7B5C7] text-xs text-[#A31E4D]"
                >
                  {error}
                </div>
              )}

              {/* Image Uploader & Preview */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-start">
                <div className="sm:col-span-5">
                  <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#F1DCE3] bg-[#FFF9FA]">
                    <ShopImage
                      src={imageUrl}
                      alt={name || 'Product preview'}
                      fallbackTitle={name || 'Product Preview'}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div className="sm:col-span-7 space-y-3">
                  <div className="flex items-center gap-1 p-1 bg-[#FDF2F5] rounded-lg w-fit">
                    {(
                      [
                        { id: 'upload', label: 'Upload Photo', icon: Upload },
                        { id: 'url', label: 'Image URL', icon: LinkIcon },
                        { id: 'preset', label: 'Studio Presets', icon: ImagePlus },
                      ] as const
                    ).map((tab) => {
                      const Icon = tab.icon;
                      const active = imageMode === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setImageMode(tab.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                            active
                              ? 'bg-white text-[#D6246E] shadow-xs'
                              : 'text-[#6E545E] hover:text-[#2B0F1C]'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {imageMode === 'upload' && (
                    <label className="flex flex-col items-center justify-center p-5 rounded-xl border border-dashed border-[#DFB5C5] bg-[#FFF9FA] hover:bg-[#FDF2F5] transition-colors cursor-pointer text-center">
                      <Upload className="w-5 h-5 text-[#D6246E] mb-1.5" aria-hidden="true" />
                      <span className="text-xs font-medium text-[#2B0F1C]">
                        {uploading ? 'Optimizing image...' : 'Click to upload product image'}
                      </span>
                      <span className="text-[11px] text-[#7A5E68] mt-0.5">
                        JPG, PNG, or WebP · Automatically resized for fast storefront loading
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="sr-only"
                      />
                    </label>
                  )}

                  {imageMode === 'url' && (
                    <div className="space-y-1.5">
                      <label htmlFor="product-image-url" className="block text-xs font-medium text-[#5E454F]">
                        Direct Image URL
                      </label>
                      <input
                        id="product-image-url"
                        type="text"
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        placeholder="https://example.com/product-photo.jpg"
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#ECD3DC] focus:outline-none focus:border-[#D6246E]"
                      />
                    </div>
                  )}

                  {imageMode === 'preset' && (
                    <div className="grid grid-cols-3 gap-2">
                      {STUDIO_IMAGE_PRESETS.map((preset) => {
                        const selected = imageUrl === preset.url;
                        return (
                          <button
                            key={preset.url}
                            type="button"
                            onClick={() => setImageUrl(preset.url)}
                            className={`rounded-lg overflow-hidden border transition-all cursor-pointer ${
                              selected
                                ? 'border-[#D6246E] ring-2 ring-[#D6246E]/25'
                                : 'border-[#F1DCE3] hover:border-[#D6246E]/50'
                            }`}
                            title={preset.label}
                          >
                            <img
                              src={preset.url}
                              alt={preset.label}
                              className="w-full aspect-[4/3] object-cover"
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Core Product Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-7 space-y-1.5">
                  <label htmlFor="prod-name" className="block text-xs font-medium text-[#5E454F]">
                    Product Name
                  </label>
                  <input
                    id="prod-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Patent pointed pump"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#ECD3DC] focus:outline-none focus:border-[#D6246E]"
                  />
                </div>

                <div className="sm:col-span-5 space-y-1.5">
                  <label htmlFor="prod-category" className="block text-xs font-medium text-[#5E454F]">
                    Category
                  </label>
                  <select
                    id="prod-category"
                    value={category}
                    onChange={(e) => handleCategoryChange(e.target.value as ProductCategory)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#ECD3DC] bg-white focus:outline-none focus:border-[#D6246E]"
                  >
                    {PRODUCT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-3 space-y-1.5">
                  <label htmlFor="prod-price" className="block text-xs font-medium text-[#5E454F]">
                    Price (Ks)
                  </label>
                  <input
                    id="prod-price"
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="185000"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#ECD3DC] tabular-nums focus:outline-none focus:border-[#D6246E]"
                  />
                </div>

                <div className="sm:col-span-3 space-y-1.5">
                  <label htmlFor="prod-compare" className="block text-xs font-medium text-[#5E454F]">
                    Compare Price
                  </label>
                  <input
                    id="prod-compare"
                    type="number"
                    min="0"
                    step="1"
                    value={compareAtPrice}
                    onChange={(e) => setCompareAtPrice(e.target.value)}
                    placeholder="Optional"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#ECD3DC] tabular-nums focus:outline-none focus:border-[#D6246E]"
                  />
                </div>

                <div className="sm:col-span-3 space-y-1.5">
                  <label htmlFor="prod-stock" className="block text-xs font-medium text-[#5E454F]">
                    Stock Count
                  </label>
                  <input
                    id="prod-stock"
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#ECD3DC] tabular-nums focus:outline-none focus:border-[#D6246E]"
                  />
                </div>

                <div className="sm:col-span-3 space-y-1.5">
                  <label htmlFor="prod-sku" className="block text-xs font-medium text-[#5E454F]">
                    SKU Code
                  </label>
                  <input
                    id="prod-sku"
                    type="text"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#ECD3DC] tabular-nums focus:outline-none focus:border-[#D6246E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="prod-gender" className="block text-xs font-medium text-[#5E454F]">For</label>
                  <select
                    id="prod-gender"
                    value={gender}
                    onChange={(e) => setGender(e.target.value as Gender)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#ECD3DC] bg-white focus:outline-none focus:border-[#D6246E]"
                  >
                    <option value="Women">Women</option>
                    <option value="Men">Men</option>
                    <option value="Unisex">Unisex</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="prod-name-mm" className="block text-xs font-medium text-[#5E454F]">Burmese name</label>
                  <input
                    id="prod-name-mm"
                    type="text"
                    value={nameMm}
                    onChange={(e) => setNameMm(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#ECD3DC] bg-white focus:outline-none focus:border-[#D6246E]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="prod-sizes" className="block text-xs font-medium text-[#5E454F]">Sizes, separated by commas</label>
                  <input
                    id="prod-sizes"
                    type="text"
                    value={sizes}
                    onChange={(e) => setSizes(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#ECD3DC] bg-white focus:outline-none focus:border-[#D6246E]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="prod-colors" className="block text-xs font-medium text-[#5E454F]">Colours, separated by commas</label>
                  <input
                    id="prod-colors"
                    type="text"
                    value={colors}
                    onChange={(e) => setColors(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#ECD3DC] bg-white focus:outline-none focus:border-[#D6246E]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="prod-heels" className="block text-xs font-medium text-[#5E454F]">Heel heights (leave blank if none)</label>
                  <input
                    id="prod-heels"
                    type="text"
                    value={heelHeights}
                    onChange={(e) => setHeelHeights(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#ECD3DC] bg-white focus:outline-none focus:border-[#D6246E]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="prod-keywords" className="block text-xs font-medium text-[#5E454F]">Search keywords</label>
                  <input
                    id="prod-keywords"
                    type="text"
                    value={keywords}
                    onChange={(e) => setKeywords(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#ECD3DC] bg-white focus:outline-none focus:border-[#D6246E]"
                  />
                </div>
                <div className="sm:col-span-2 space-y-1.5">
                  <label htmlFor="prod-images" className="block text-xs font-medium text-[#5E454F]">
                    Extra photo links, one per line
                  </label>
                  <textarea
                    id="prod-images"
                    rows={2}
                    value={images}
                    onChange={(e) => setImages(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#ECD3DC] bg-white focus:outline-none focus:border-[#D6246E] resize-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="prod-description" className="block text-xs font-medium text-[#5E454F]">
                  Description
                </label>
                <textarea
                  id="prod-description"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Shape, material, sole and heel"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#ECD3DC] focus:outline-none focus:border-[#D6246E] resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="prod-description-mm" className="block text-xs font-medium text-[#5E454F]">
                  Burmese description
                </label>
                <textarea
                  id="prod-description-mm"
                  lang="my"
                  rows={3}
                  value={descriptionMm}
                  onChange={(e) => setDescriptionMm(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#ECD3DC] focus:outline-none focus:border-[#D6246E] resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="prod-details" className="block text-xs font-medium text-[#5E454F]">
                  Specifications &amp; Dimensions
                </label>
                <input
                  id="prod-details"
                  type="text"
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Material, care or fit notes"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#ECD3DC] focus:outline-none focus:border-[#D6246E]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2.5 text-sm text-[#2B0F1C] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={available}
                    onChange={(e) => setAvailable(e.target.checked)}
                    className="w-4 h-4 accent-[#D6246E] rounded"
                  />
                  <span>Available for sale on storefront</span>
                </label>

                <label className="inline-flex items-center gap-2.5 text-sm text-[#2B0F1C] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="w-4 h-4 accent-[#D6246E] rounded"
                  />
                  <span>Feature at top of collection</span>
                </label>
              </div>
            </form>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-[#F1DCE3] bg-[#FFF9FA] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-full border border-[#E5C9D4] bg-white hover:bg-[#FDF2F5] text-sm font-medium text-[#2B0F1C] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="admin-product-form"
                className="px-6 py-2.5 rounded-full bg-[#D6246E] hover:bg-[#B0185A] text-white text-sm font-medium transition-colors cursor-pointer"
              >
                {editingProduct ? 'Save Changes' : 'Publish Product'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
