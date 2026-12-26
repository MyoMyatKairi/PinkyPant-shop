import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { motion } from 'motion/react';
import { Product, ProductCategory, SortOption } from '../types/shop';
import { PRODUCT_CATEGORIES } from '../services/shopStore';
import { TextKey, useI18n } from '../i18n';
import { Audience, Navbar } from './Navbar';
import { Footer } from './Footer';
import { ShopImage } from './ShopImage';

interface StorefrontProps {
  products: Product[];
  cartCount: number;
  onOpenCart: () => void;
  onSelectProduct: (product: Product) => void;
}

const DOORS = [
  {
    audience: 'Women' as const,
    label: 'shopWomen' as const,
    image: '/assets/shoe-photos-full/SH-104/SH-104-1.jpg',
    alt: 'Black patent pumps with gold dagger heels',
    place: 'lg:col-start-1',
  },
  {
    audience: 'Men' as const,
    label: 'shopMen' as const,
    image: '/assets/shoe-photos-full/SH-101/SH-101-1.jpg',
    alt: 'Glossy black lace-up derbies with chunky soles',
    place: 'lg:col-start-3',
  },
];

// Only statements the shop can stand behind
const HIGHLIGHTS: TextKey[] = [
  'highlightPay',
  'highlightCashCard',
  'highlightBoth',
  'highlightSizes',
  'highlightCall',
];

const fieldClass =
  'px-4 py-2.5 text-sm bg-white border border-line rounded-full focus:outline-none focus:border-pink';

export function Storefront({
  products,
  cartCount,
  onOpenCart,
  onSelectProduct,
}: StorefrontProps) {
  const { lang, t, tv, price } = useI18n();
  const [audience, setAudience] = useState<Audience>('All');
  const [category, setCategory] = useState<'All' | ProductCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const categories = PRODUCT_CATEGORIES.filter((c) => products.some((p) => p.category === c));

  const visible = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products
      .filter((item) => {
        if (audience !== 'All' && item.gender !== audience && item.gender !== 'Unisex') return false;
        if (category !== 'All' && item.category !== category) return false;
        if (!q) return true;
        return [item.name, item.nameMm, item.category, item.colors.join(' '), item.keywords, item.sku]
          .join(' ')
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'newest') return b.createdAt.localeCompare(a.createdAt);
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return a.sku.localeCompare(b.sku);
      });
  }, [products, audience, category, searchQuery, sortBy]);

  const shop = (next: Audience) => {
    setAudience(next);
    setCategory('All');
    setSearchQuery('');
    document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <Navbar audience={audience} onShop={shop} cartCount={cartCount} onOpenCart={onOpenCart} />

      <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_center,#fff_0%,var(--color-blush)_35%,var(--color-petal)_100%)]">
        {/* Concentric mirror arches behind the headline */}
        {['w-[34rem] top-10', 'w-[46rem] top-2'].map((ring) => (
          <span
            key={ring}
            aria-hidden="true"
            className={`pointer-events-none absolute left-1/2 -translate-x-1/2 h-[60rem] rounded-t-full border border-white ${ring}`}
          />
        ))}

        <div className="relative max-w-[1140px] mx-auto px-5 sm:px-8 py-14 lg:py-24 grid grid-cols-2 lg:grid-cols-[1fr_1.7fr_1fr] gap-4 sm:gap-8 items-center">
          <div className="col-span-2 lg:col-span-1 lg:col-start-2 lg:row-start-1 text-center">
            <h1 className="font-serif text-[clamp(2.75rem,5.5vw,4.5rem)] font-semibold leading-[1.05] tracking-tight">
              {t('heroTitle')}
            </h1>
            <p className="mt-5 mx-auto text-lg leading-relaxed max-w-[38ch]">
              {t('heroText')}
            </p>
            <button
              type="button"
              onClick={() => shop('All')}
              className="mt-8 px-8 py-4 rounded-full bg-pink hover:bg-pink-deep text-white font-medium transition-colors cursor-pointer"
            >
              {t('seeAll')}
            </button>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    shop('All');
                    setCategory(c);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/85 hover:bg-white text-sm font-medium cursor-pointer"
                >
                  <span aria-hidden="true" className="w-2 h-2 rounded-full bg-pink" />
                  {tv(c)}
                </button>
              ))}
            </div>
          </div>

          {DOORS.map((door, i) => (
            <motion.button
              key={door.audience}
              type="button"
              onClick={() => shop(door.audience)}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: i * 0.15, ease: [0.16, 1, 0.3, 1] }}
              className={`group w-full max-w-[260px] justify-self-center mt-6 lg:mt-0 lg:row-start-1 cursor-pointer ${door.place}`}
            >
              <span className="block aspect-[3/4] p-2 bg-white rounded-arch">
                <img src={door.image} alt={door.alt} className="w-full h-full object-cover rounded-arch" />
              </span>
              <span className="mt-3 inline-block font-serif text-2xl border-b-2 border-ink group-hover:text-pink group-hover:border-pink transition-colors">
                {t(door.label)}
              </span>
            </motion.button>
          ))}
        </div>
      </section>

      <div className="overflow-hidden bg-white border-b border-line py-3">
        <div className="ticker flex w-max">
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1} className="flex shrink-0">
              {[...HIGHLIGHTS, ...HIGHLIGHTS].map((text, i) => (
                <li key={i} className="flex items-center gap-8 pr-8 text-sm text-muted whitespace-nowrap">
                  {t(text)}
                  <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-pink" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      <main id="collection" className="scroll-mt-36 sm:scroll-mt-28 py-14 sm:py-20">
        <div className="max-w-[1140px] mx-auto px-5 sm:px-8">
          <h2 className="font-serif text-4xl sm:text-5xl font-semibold">
            {t(audience === 'All' ? 'collection' : audience === 'Women' ? 'forWomen' : 'forMen')}
          </h2>

          <div className="mt-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2" aria-label={t('everyStyle')} role="group">
              {(['All', ...categories] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={category === c}
                  onClick={() => setCategory(c)}
                  className="px-4 py-2 rounded-full text-sm font-medium bg-blush hover:bg-petal aria-pressed:bg-ink aria-pressed:text-white transition-colors cursor-pointer"
                >
                  {c === 'All' ? t('everyStyle') : tv(c)}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('searchShoes')}
                  aria-label={t('searchShoes')}
                  className={`${fieldClass} w-full !pl-10`}
                />
              </div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label={t('sort')}
                className={`${fieldClass} cursor-pointer`}
              >
                <option value="featured">{t('featured')}</option>
                <option value="price-asc">{t('lowest')}</option>
                <option value="price-desc">{t('highest')}</option>
                <option value="newest">{t('newest')}</option>
              </select>
            </div>
          </div>

          {visible.length === 0 ? (
            <div className="mt-10 py-16 px-6 text-center rounded-2xl bg-blush">
              <h3 className="font-serif text-2xl font-semibold">{t('noMatch')}</h3>
              <button
                type="button"
                onClick={() => shop('All')}
                className="mt-5 px-6 py-3 rounded-full bg-pink hover:bg-pink-deep text-white text-sm font-medium cursor-pointer"
              >
                {t('showAll')}
              </button>
            </div>
          ) : (
            <ul className="mt-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-3 gap-y-10">
              {visible.map((product) => {
                const inStock = product.available && product.stock > 0;
                return (
                  <li key={product.id}>
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="group w-full text-left cursor-pointer"
                    >
                      <span className="relative block aspect-[3/4] overflow-hidden rounded-md bg-blush">
                        <ShopImage
                          src={product.imageUrl}
                          alt={product.name}
                          className={`w-full h-full object-contain transition-transform duration-500 group-hover:scale-105 ${
                            inStock ? '' : 'opacity-60'
                          }`}
                        />
                        {!inStock && (
                          <span className="absolute top-2 left-2 px-2.5 py-1 rounded-sm bg-white text-ink text-xs font-medium whitespace-nowrap">
                            {t('soldOut')}
                          </span>
                        )}
                      </span>
                      <span className="mt-3 block text-xs text-pink-deep">{tv(product.category)}</span>
                      <span className="block font-medium leading-snug group-hover:text-pink transition-colors">
                        {lang === 'my' ? product.nameMm || product.name : product.name}
                      </span>
                      {product.nameMm && (
                        <span lang={lang === 'my' ? 'en' : 'my'} className="block text-xs text-muted">
                          {lang === 'my' ? product.name : product.nameMm}
                        </span>
                      )}
                      <span className="mt-1 block font-semibold tabular-nums">
                        {price(product.price)}
                        {product.compareAtPrice && product.compareAtPrice > product.price && (
                          <s className="ml-2 text-xs font-normal text-muted">
                            {price(product.compareAtPrice)}
                          </s>
                        )}
                      </span>
                      <span className="block text-xs text-muted">
                        {[
                          product.sizes.length > 0 &&
                            `${t('sizes')} ${product.sizes[0]} ${t('to')} ${product.sizes[product.sizes.length - 1]}`,
                          product.colors.map(tv).join(', '),
                        ]
                          .filter(Boolean)
                          .join(' | ')}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </main>

      <section className="bg-blush py-14 sm:py-20" aria-labelledby="how-to-order">
        <div className="max-w-[1140px] mx-auto px-5 sm:px-8">
          <h2 id="how-to-order" className="scroll-mt-40 font-serif text-3xl sm:text-4xl font-semibold">
            {t('howTitle')}
          </h2>
          <ol className="mt-8 grid md:grid-cols-3 gap-8 list-decimal list-inside marker:font-serif marker:text-2xl marker:text-pink">
            <li>
              <span className="font-semibold">{t('step1Title')}</span>
              <p className="mt-2 text-muted">{t('step1Text')}</p>
            </li>
            <li>
              <span className="font-semibold">{t('step2Title')}</span>
              <p className="mt-2 text-muted">{t('step2Text')}</p>
            </li>
            <li>
              <span className="font-semibold">{t('step3Title')}</span>
              <p className="mt-2 text-muted">
                {t('step3Text')}
              </p>
            </li>
          </ol>
        </div>
      </section>

      <Footer onShop={shop} />
    </>
  );
}
