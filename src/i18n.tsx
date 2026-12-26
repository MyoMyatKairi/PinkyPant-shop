import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { ProductSelection } from './types/shop';

export type Lang = 'my' | 'en';

const STORAGE_KEY = 'pinkypant-lang';

const en = {
  women: 'Women',
  men: 'Men',
  allShoes: 'All shoes',
  bag: 'Bag',
  openBag: 'Open bag',
  language: 'Language',
  heroTitle: 'Walk in like you mean it.',
  heroText: 'Patent derbies and oxfords for him. Stilettos, dagger heels and fang-heel sandals for her.',
  seeAll: 'See all shoes',
  shopWomen: 'Shop women',
  shopMen: 'Shop men',
  highlightPay: 'Pay on delivery',
  highlightCashCard: 'Cash or card',
  highlightBoth: 'For women and men',
  highlightSizes: 'Sizes 34 to 46',
  highlightCall: 'We call to confirm your order',
  collection: 'The collection',
  forWomen: 'For women',
  forMen: 'For men',
  everyStyle: 'Every style',
  searchShoes: 'Search shoes',
  sort: 'Sort',
  featured: 'Featured',
  lowest: 'Lowest price',
  highest: 'Highest price',
  newest: 'Newest',
  noMatch: 'No shoes match that',
  showAll: 'Show all shoes',
  soldOut: 'Sold out',
  sizes: 'Sizes',
  to: 'to',
  howTitle: 'How to order',
  step1Title: 'Choose your pair.',
  step1Text: 'Pick a size, a colour and, for some heels, the height.',
  step2Title: 'Send your order.',
  step2Text: 'Leave your name, phone number and delivery address.',
  step3Title: 'Pay on delivery.',
  step3Text: 'We call to confirm the order and delivery fee. Pay by cash or card when it arrives.',
  tagline: 'Style for women and men.',
  close: 'Close',
  photo: 'Photo',
  size: 'Size',
  color: 'Colour',
  heelHeight: 'Heel height',
  choose: 'Choose {items}',
  addToBag: 'Add to bag',
  added: 'Added to bag',
  itemCode: 'Item code',
  yourBag: 'Your bag',
  deliveryDetails: 'Delivery details',
  orderPlaced: 'Order placed',
  backToBag: 'Back to bag',
  orderNumber: 'Order number',
  thankYou: 'Thank you, {name}',
  confirmNote: 'We will call you to confirm your order and the delivery fee.',
  address: 'Delivery address',
  payment: 'Payment method',
  cardOnDelivery: 'Card on delivery',
  cashOnDelivery: 'Cash on delivery',
  totalBeforeDelivery: 'Total before delivery',
  continueShopping: 'Continue shopping',
  items: 'Items',
  total: 'Total',
  fullName: 'Full name',
  yourName: 'Your name',
  email: 'Email',
  phone: 'Phone',
  addressPlaceholder: 'House, street, township, city',
  emptyBag: 'Your bag is empty',
  emptyBagText: 'Pick a pair and choose your size to start your bag.',
  browse: 'Browse shoes',
  remove: 'Remove',
  decrease: 'Decrease quantity',
  increase: 'Increase quantity',
  subtotal: 'Subtotal',
  deliveryFee: 'Delivery fee',
  byPhone: 'Confirmed by phone',
  checkout: 'Go to checkout',
  placing: 'Placing order...',
  confirmOrder: 'Confirm order',
  errorFields: 'Please fill in your name, email, phone number and delivery address.',
  errorEmpty: 'Your bag is empty.',
  chat: 'Chat on Telegram',
  askTitle: 'Not sure of your size?',
  shopHeading: 'Shop',
  helpHeading: 'Help',
  errorSave: 'Your order could not be saved. Please try again in a moment.',
};

export type TextKey = keyof typeof en;

const my: Record<TextKey, string> = {
  women: 'အမျိုးသမီး',
  men: 'အမျိုးသား',
  allShoes: 'ဖိနပ်အားလုံး',
  bag: 'ဈေးခြင်း',
  openBag: 'ဈေးခြင်းကို ဖွင့်ရန်',
  language: 'ဘာသာစကား',
  heroTitle: 'ယုံကြည်မှုအပြည့်\u2060နဲ့ လှမ်းလိုက်ပါ။',
  heroText: 'အမျိုးသားများအတွက် အနက်ပြောင် ရှူးဖိနပ်များ။ အမျိုးသမီးများအတွက် ဒေါက်ချွန်၊ ဓားပုံဒေါက်နဲ့ အစွယ်ပုံဒေါက် ဖိနပ်များ။',
  seeAll: 'ဖိနပ်အားလုံး ကြည့်ရန်',
  shopWomen: 'အမျိုးသမီးဖိနပ်',
  shopMen: 'အမျိုးသားဖိနပ်',
  highlightPay: 'ပစ္စည်းရောက်မှ ငွေချေ',
  highlightCashCard: 'ငွေသား သို့မဟုတ် ကတ်',
  highlightBoth: 'အမျိုးသား၊ အမျိုးသမီး အတွက်',
  highlightSizes: 'ဆိုဒ် 34 မှ 46 အထိ',
  highlightCall: 'အော်ဒါအတည်ပြုရန် ဖုန်းဆက်ပါမယ်',
  collection: 'စုစည်းမှု',
  forWomen: 'အမျိုးသမီးများအတွက်',
  forMen: 'အမျိုးသားများအတွက်',
  everyStyle: 'အားလုံး',
  searchShoes: 'ဖိနပ်ရှာရန်',
  sort: 'စီရန်',
  featured: 'အထူးရွေးချယ်မှု',
  lowest: 'ဈေးနှုန်း အနည်းဆုံး',
  highest: 'ဈေးနှုန်း အများဆုံး',
  newest: 'အသစ်ဆုံး',
  noMatch: 'ရှာထားတဲ့ ဖိနပ် မတွေ့ပါ',
  showAll: 'ဖိနပ်အားလုံး ပြရန်',
  soldOut: 'ကုန်သွားပါပြီ',
  sizes: 'ဆိုဒ်',
  to: 'မှ',
  howTitle: 'မှာယူနည်း',
  step1Title: 'ဖိနပ်ရွေးပါ။',
  step1Text: 'ဆိုဒ်၊ အရောင်နဲ့ ဒေါက်အမြင့် (ရှိလျှင်) ကို ရွေးပါ။',
  step2Title: 'အော်ဒါတင်ပါ။',
  step2Text: 'အမည်၊ ဖုန်းနံပါတ်နဲ့ ပို့ရမည့်လိပ်စာကို ဖြည့်ပါ။',
  step3Title: 'ပစ္စည်းရောက်မှ ငွေချေပါ။',
  step3Text: 'အော်ဒါနဲ့ ပို့ခကို ဖုန်းဆက် အတည်ပြုပါမယ်။ ပစ္စည်းရောက်ချိန်မှာ ငွေသား သို့မဟုတ် ကတ်ဖြင့် ချေနိုင်ပါတယ်။',
  tagline: 'အမျိုးသား၊ အမျိုးသမီး စတိုင်ကျကျ ဝတ်ဆင်ဖို့။',
  close: 'ပိတ်ရန်',
  photo: 'ဓာတ်ပုံ',
  size: 'ဆိုဒ်',
  color: 'အရောင်',
  heelHeight: 'ဒေါက်အမြင့်',
  choose: '{items} ရွေးပါ',
  addToBag: 'ဈေးခြင်းထဲ ထည့်ရန်',
  added: 'ဈေးခြင်းထဲ ထည့်ပြီးပါပြီ',
  itemCode: 'ပစ္စည်းကုဒ်',
  yourBag: 'သင့်ဈေးခြင်း',
  deliveryDetails: 'ပို့ဆောင်ရန် အချက်အလက်',
  orderPlaced: 'အော်ဒါတင်ပြီးပါပြီ',
  backToBag: 'ဈေးခြင်းသို့ ပြန်ရန်',
  orderNumber: 'အော်ဒါနံပါတ်',
  thankYou: 'ကျေးဇူးတင်ပါတယ် {name}',
  confirmNote: 'အော်ဒါနဲ့ ပို့ခကို အတည်ပြုဖို့ ဖုန်းဆက်ပါမယ်။',
  address: 'ပို့ရမည့်လိပ်စာ',
  payment: 'ငွေချေနည်း',
  cardOnDelivery: 'ရောက်မှ ကတ်ဖြင့်ချေ',
  cashOnDelivery: 'ရောက်မှ ငွေသားချေ',
  totalBeforeDelivery: 'ပို့ခ မပါသေးသော စုစုပေါင်း',
  continueShopping: 'ဆက်လက်ကြည့်ရှုရန်',
  items: 'ပစ္စည်းအရေအတွက်',
  total: 'စုစုပေါင်း',
  fullName: 'အမည်',
  yourName: 'သင့်အမည်',
  email: 'အီးမေးလ်',
  phone: 'ဖုန်းနံပါတ်',
  addressPlaceholder: 'အိမ်အမှတ်၊ လမ်း၊ မြို့နယ်၊ မြို့',
  emptyBag: 'ဈေးခြင်းထဲ ဘာမှမရှိသေးပါ',
  emptyBagText: 'ဖိနပ်တစ်ရံ ရွေးပြီး ဆိုဒ်ရွေးလိုက်ပါ။',
  browse: 'ဖိနပ်များ ကြည့်ရန်',
  remove: 'ဖယ်ရှားရန်',
  decrease: 'အရေအတွက် လျှော့ရန်',
  increase: 'အရေအတွက် တိုးရန်',
  subtotal: 'ပစ္စည်းတန်ဖိုး',
  deliveryFee: 'ပို့ခ',
  byPhone: 'ဖုန်းဖြင့် အတည်ပြုမည်',
  checkout: 'အော်ဒါတင်ရန် ဆက်သွားမည်',
  placing: 'အော်ဒါတင်နေပါသည်...',
  confirmOrder: 'အော်ဒါ အတည်ပြုရန်',
  errorFields: 'အမည်၊ အီးမေးလ်၊ ဖုန်းနံပါတ်နဲ့ လိပ်စာကို ဖြည့်ပေးပါ။',
  errorEmpty: 'ဈေးခြင်းထဲ ဘာမှမရှိသေးပါ။',
  chat: 'Telegram မှ မေးရန်',
  askTitle: 'ဆိုဒ် မသေချာဘူးလား။',
  shopHeading: 'ဝယ်ယူရန်',
  helpHeading: 'အကူအညီ',
  errorSave: 'အော်ဒါ မသိမ်းနိုင်သေးပါ။ ခဏနေ ထပ်ကြိုးစားပေးပါ။',
};

// Stored values stay in English (orders, admin); only what shoppers see is translated.
const VALUES_MY: Record<string, string> = {
  'Formal shoes': 'ရှူးဖိနပ်',
  Heels: 'ဒေါက်ဖိနပ်',
  Clothing: 'အဝတ်အစား',
  Accessories: 'အသုံးအဆောင်',
  Black: 'အနက်',
  Nude: 'အသားရောင်',
  Silver: 'ငွေရောင်',
  Gold: 'ရွှေရောင်',
  'Gold heel': 'ရွှေရောင်ဒေါက်',
  'Silver heel': 'ငွေရောင်ဒေါက်',
};

function createTranslator(lang: Lang) {
  const text = lang === 'my' ? my : en;
  const t = (key: TextKey, vars: Record<string, string> = {}) =>
    text[key].replace(/\{(\w+)\}/g, (_, name: string) => vars[name] ?? '');
  const tv = (value: string) => (lang === 'my' ? (VALUES_MY[value] ?? value) : value);
  const price = (value: number) =>
    `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(value)} ${lang === 'my' ? 'ကျပ်' : 'Ks'}`;
  const list = (parts: string[]) =>
    lang === 'my' ? parts.join('၊ ') : new Intl.ListFormat('en-GB').format(parts);
  const selection = ({ size, color, heelHeight }: ProductSelection) =>
    [
      size && `${t('size')} ${size}`,
      color && tv(color),
      heelHeight && `${t('heelHeight')} ${heelHeight}`,
    ]
      .filter(Boolean)
      .join(lang === 'my' ? '၊ ' : ', ');
  return { lang, t, tv, price, list, selection };
}

type I18n = ReturnType<typeof createTranslator> & { setLang: (next: Lang) => void };

const LanguageContext = createContext<I18n | null>(null);

function readStoredLang(): Lang {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'my';
  } catch {
    return 'my';
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(readStoredLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Private browsing can block storage; the switch still works for this visit.
    }
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ ...createTranslator(lang), setLang }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useI18n(): I18n {
  const value = useContext(LanguageContext);
  if (!value) throw new Error('useI18n must be used inside LanguageProvider');
  return value;
}
