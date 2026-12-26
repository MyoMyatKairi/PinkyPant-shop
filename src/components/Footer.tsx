import { Send } from 'lucide-react';
import { TELEGRAM_URL } from '../config';
import { useI18n } from '../i18n';
import { Audience } from './Navbar';

const linkClass = 'hover:underline underline-offset-4 cursor-pointer';

export function Footer({ onShop }: { onShop: (audience: Audience) => void }) {
  const { t } = useI18n();

  return (
    <>
      <footer className="bg-blush">
        {/* Wide arched top, echoing the mirror arches in the hero */}
        <div className="relative overflow-hidden bg-pink text-white text-center rounded-t-[50%_3rem] sm:rounded-t-[50%_7rem]">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-3 sm:inset-x-6 top-3 sm:top-5 h-full border border-white/40 rounded-t-[50%_3rem] sm:rounded-t-[50%_7rem]"
          />

          <div className="relative max-w-[900px] mx-auto px-8 pt-20 sm:pt-28 pb-8">
            <img src="/logo-white.png" alt="PinkyPant" className="mx-auto w-52 sm:w-64" />
            <p className="mt-4">{t('tagline')}</p>

            {TELEGRAM_URL && (
              <div className="mt-10">
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold">{t('askTitle')}</h2>
                <a
                  href={TELEGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white text-pink-deep font-semibold hover:bg-petal transition-colors"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  {t('chat')}
                </a>
              </div>
            )}

            <div className="mt-12 pt-8 border-t border-white/30 grid sm:grid-cols-3 gap-8 text-sm">
              <div>
                <h3 className="text-lg font-semibold">{t('shopHeading')}</h3>
                <ul className="mt-3 space-y-2">
                  {(
                    [
                      ['Women', 'women'],
                      ['Men', 'men'],
                      ['All', 'allShoes'],
                    ] as const
                  ).map(([audience, label]) => (
                    <li key={audience}>
                      <button type="button" onClick={() => onShop(audience)} className={linkClass}>
                        {t(label)}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold">{t('helpHeading')}</h3>
                <ul className="mt-3 space-y-2">
                  <li>
                    <a href="#how-to-order" className={linkClass}>
                      {t('howTitle')}
                    </a>
                  </li>
                  <li>{t('highlightCall')}</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold">{t('payment')}</h3>
                <ul className="mt-3 space-y-2">
                  <li>{t('cashOnDelivery')}</li>
                </ul>
              </div>
            </div>

            <p className="mt-10 text-xs">© {new Date().getFullYear()} PinkyPant</p>
            {/* room so the floating chat button never covers the last line */}
            {TELEGRAM_URL && <div className="h-14" />}
          </div>
        </div>
      </footer>

      {TELEGRAM_URL && (
        <a
          href={TELEGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t('chat')}
          className="fixed bottom-4 right-4 z-30 inline-flex items-center gap-2 p-4 sm:px-5 sm:py-3 rounded-full bg-pink hover:bg-pink-deep text-white text-sm font-medium ring-2 ring-white shadow-lg transition-colors"
        >
          <Send className="w-5 h-5" aria-hidden="true" />
          <span className="hidden sm:inline">{t('chat')}</span>
        </a>
      )}
    </>
  );
}
