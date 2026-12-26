import { ShoppingBag } from 'lucide-react';
import { TextKey, useI18n } from '../i18n';

export type Audience = 'All' | 'Women' | 'Men';

interface NavbarProps {
  audience: Audience;
  onShop: (audience: Audience) => void;
  cartCount: number;
  onOpenCart: () => void;
}

const LINKS: { audience: Audience; label: TextKey }[] = [
  { audience: 'Women', label: 'women' },
  { audience: 'Men', label: 'men' },
  { audience: 'All', label: 'allShoes' },
];

export function Navbar({ audience, onShop, cartCount, onOpenCart }: NavbarProps) {
  const { lang, setLang, t } = useI18n();
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-line">
      <div className="max-w-[1140px] mx-auto px-5 sm:px-8 grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_auto_1fr] items-center gap-x-6">
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="order-1 sm:order-2 justify-self-start sm:justify-self-center h-24 sm:h-28 flex items-center cursor-pointer"
        >
          <img src="/logo-header.png" alt="PinkyPant" className="h-20 sm:h-24 w-auto" />
        </button>

        <nav
          aria-label={t('allShoes')}
          className="order-3 sm:order-1 col-span-2 sm:col-span-1 flex justify-center sm:justify-start gap-6 lg:gap-8 pb-3 sm:pb-0 text-sm font-medium"
        >
          {LINKS.map((link) => (
            <button
              key={link.audience}
              type="button"
              onClick={() => onShop(link.audience)}
              aria-current={audience === link.audience ? 'true' : undefined}
              className="py-1 border-b-2 border-transparent hover:text-pink aria-[current]:border-pink cursor-pointer"
            >
              {t(link.label)}
            </button>
          ))}
        </nav>

        <div className="order-2 sm:order-3 justify-self-end flex items-center gap-2 sm:gap-3">
          <div
            role="group"
            aria-label={t('language')}
            className="flex p-0.5 rounded-full border border-line text-xs font-medium"
          >
            {(['my', 'en'] as const).map((code) => (
              <button
                key={code}
                type="button"
                lang={code}
                aria-pressed={lang === code}
                onClick={() => setLang(code)}
                className="px-2.5 py-1 rounded-full aria-pressed:bg-ink aria-pressed:text-white cursor-pointer"
              >
                {code === 'my' ? 'မြန်မာ' : 'EN'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`${t('openBag')} (${cartCount})`}
            className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full bg-pink hover:bg-pink-deep text-white text-sm font-medium transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">{t('bag')}</span>
            <span className="tabular-nums">{cartCount}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
