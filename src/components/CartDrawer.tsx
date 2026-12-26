import { FormEvent, useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CartItem, Order, OrderItem, Product } from '../types/shop';
import { cartLineKey } from '../services/shopStore';
import { TextKey, useI18n } from '../i18n';
import { ShopImage } from './ShopImage';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: CartItem[];
  products: Product[];
  onUpdateQuantity: (lineKey: string, quantity: number) => void;
  onRemoveItem: (lineKey: string) => void;
  onPlaceOrder: (details: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    shippingAddress: string;
    paymentMethod: 'Card on Delivery' | 'Cash on Delivery';
    items: OrderItem[];
    subtotal: number;
    shippingFee: number;
  }) => Promise<Order>;
}

export function CartDrawer({
  open,
  onClose,
  cart,
  products,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder,
}: CartDrawerProps) {
  const { lang, t, price, selection } = useI18n();
  const productName = (product: Product) =>
    lang === 'my' ? product.nameMm || product.name : product.name;
  const itemName = (item: OrderItem) => {
    const product = products.find((p) => p.id === item.productId);
    return product ? productName(product) : item.name;
  };
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'Card on Delivery' | 'Cash on Delivery'>(
    'Card on Delivery'
  );
  const [formError, setFormError] = useState<TextKey | ''>('');
  const [submittingOrder, setSubmittingOrder] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const resolvedItems = cart
    .map((entry) => {
      const product = products.find((p) => p.id === entry.productId);
      if (!product) return null;
      return { product, line: entry, quantity: entry.quantity };
    })
    .filter((entry) => entry !== null);

  const subtotal = resolvedItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  // Delivery is not priced online; the shop confirms it with the customer by phone.
  const shippingFee = 0;
  const total = subtotal;

  const handleClose = () => {
    onClose();
    setTimeout(() => {
      if (step === 'confirmed') {
        setStep('bag');
        setConfirmedOrder(null);
      }
      setFormError('');
    }, 250);
  };

  const handleSubmitOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerEmail.trim() || !customerPhone.trim() || !shippingAddress.trim()) {
      setFormError('errorFields');
      return;
    }
    if (resolvedItems.length === 0) {
      setFormError('errorEmpty');
      return;
    }

    const orderItems: OrderItem[] = resolvedItems.map(({ product, line, quantity }) => ({
      productId: product.id,
      // Firestore rejects undefined, so only include the options that were chosen.
      ...(line.size && { size: line.size }),
      ...(line.color && { color: line.color }),
      ...(line.heelHeight && { heelHeight: line.heelHeight }),
      name: product.name,
      price: product.price,
      quantity,
      imageUrl: product.imageUrl,
    }));

    setSubmittingOrder(true);
    setFormError('');
    try {
      const created = await onPlaceOrder({
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress,
        paymentMethod,
        items: orderItems,
        subtotal,
        shippingFee,
      });

      setConfirmedOrder(created);
      setStep('confirmed');
      setCustomerName('');
      setCustomerEmail('');
      setCustomerPhone('');
      setShippingAddress('');
    } catch {
      setFormError('errorSave');
    } finally {
      setSubmittingOrder(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={t('yourBag')}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleClose}
            className="fixed inset-0 bg-[#2B0F1C]/35 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md bg-white h-full flex flex-col border-l border-[#F1DCE3] shadow-2xl"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#F1DCE3] flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                {step === 'checkout' && (
                  <button
                    type="button"
                    onClick={() => {
                      setStep('bag');
                      setFormError('');
                    }}
                    className="w-8 h-8 rounded-full hover:bg-[#FDF2F5] flex items-center justify-center text-[#2B0F1C] cursor-pointer"
                    aria-label={t('backToBag')}
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                )}
                <h2 className="font-serif text-2xl font-semibold text-[#2B0F1C]">
                  {t(step === 'bag' ? 'yourBag' : step === 'checkout' ? 'deliveryDetails' : 'orderPlaced')}
                </h2>
              </div>

              <button
                type="button"
                onClick={handleClose}
                className="w-9 h-9 rounded-full hover:bg-[#FDF2F5] flex items-center justify-center text-[#2B0F1C] transition-colors cursor-pointer"
                aria-label={t('close')}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {step === 'confirmed' && confirmedOrder ? (
                <div className="py-6 space-y-6">
                  <div className="text-center space-y-3">
                    <div className="w-12 h-12 rounded-full bg-[#FDF2F5] text-[#D6246E] mx-auto flex items-center justify-center">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <p className="text-xs font-medium text-[#9A4262]">
                      {t('orderNumber')} {confirmedOrder.id}
                    </p>
                    <h3 className="font-serif text-3xl font-semibold text-[#2B0F1C]">
                      {t('thankYou', { name: confirmedOrder.customerName })}
                    </h3>
                    <p className="text-sm text-[#6E545E]">
                      {t('confirmNote')}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#F1DCE3] bg-[#FFF9FA] p-5 space-y-4 text-sm">
                    <div className="flex justify-between text-xs text-[#6E545E]">
                      <span>{t('address')}</span>
                      <span className="text-right text-[#2B0F1C] max-w-[60%]">
                        {confirmedOrder.shippingAddress}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs text-[#6E545E]">
                      <span>{t('payment')}</span>
                      <span className="text-[#2B0F1C]">
                        {t(confirmedOrder.paymentMethod === 'Cash on Delivery' ? 'cashOnDelivery' : 'cardOnDelivery')}
                      </span>
                    </div>

                    <div className="pt-3 border-t border-[#F1DCE3] space-y-2">
                      {confirmedOrder.items.map((item) => (
                        <div key={cartLineKey(item)} className="flex justify-between gap-3 text-xs">
                          <span className="text-[#2B0F1C]">
                            {itemName(item)} × {item.quantity}
                            <span className="block text-[#6E545E]">{selection(item)}</span>
                          </span>
                          <span className="tabular-nums font-medium text-[#2B0F1C]">
                            {price(item.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-3 border-t border-[#F1DCE3] flex justify-between font-semibold text-[#2B0F1C]">
                      <span>{t('totalBeforeDelivery')}</span>
                      <span className="tabular-nums">{price(confirmedOrder.total)}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleClose}
                    className="w-full py-3 rounded-full bg-[#D6246E] hover:bg-[#B0185A] text-white text-sm font-medium transition-colors cursor-pointer"
                  >
                    {t('continueShopping')}
                  </button>
                </div>
              ) : step === 'checkout' ? (
                <form id="checkout-form" onSubmit={handleSubmitOrder} className="space-y-4">
                  <div className="rounded-xl bg-[#FFF9FA] border border-[#F1DCE3] p-4 flex items-center justify-between text-sm">
                    <span className="text-[#6E545E]">
                      {t('items')}: {resolvedItems.reduce((sum, i) => sum + i.quantity, 0)}
                    </span>
                    <span className="font-semibold text-[#2B0F1C] tabular-nums">
                      {t('total')} {price(total)}
                    </span>
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="p-3 rounded-xl bg-[#FDF2F5] border border-[#E7B5C7] text-xs text-[#A31E4D]"
                    >
                      {t(formError)}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label htmlFor="checkout-name" className="block text-xs font-medium text-[#5E454F]">
                      {t('fullName')}
                    </label>
                    <input
                      id="checkout-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={t('yourName')}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#ECD3DC] focus:outline-none focus:border-[#D6246E]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label htmlFor="checkout-email" className="block text-xs font-medium text-[#5E454F]">
                        {t('email')}
                      </label>
                      <input
                        id="checkout-email"
                        type="email"
                        required
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#ECD3DC] focus:outline-none focus:border-[#D6246E]"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="checkout-phone" className="block text-xs font-medium text-[#5E454F]">
                        {t('phone')}
                      </label>
                      <input
                        id="checkout-phone"
                        type="tel"
                        required
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="09 xxx xxx xxx"
                        className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#ECD3DC] focus:outline-none focus:border-[#D6246E]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="checkout-address" className="block text-xs font-medium text-[#5E454F]">
                      {t('address')}
                    </label>
                    <textarea
                      id="checkout-address"
                      rows={3}
                      required
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      placeholder={t('addressPlaceholder')}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#ECD3DC] focus:outline-none focus:border-[#D6246E] resize-none"
                    />
                  </div>

                  <div className="space-y-2 pt-1">
                    <span className="block text-xs font-medium text-[#5E454F]">{t('payment')}</span>
                    <div className="grid grid-cols-2 gap-2.5">
                      {(['Card on Delivery', 'Cash on Delivery'] as const).map((method) => {
                        const active = paymentMethod === method;
                        return (
                          <button
                            key={method}
                            type="button"
                            onClick={() => setPaymentMethod(method)}
                            className={`px-3 py-2.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#FDF2F5] border-[#D6246E] text-[#B0185A]'
                                : 'bg-white border-[#ECD3DC] text-[#5E454F] hover:border-[#D6246E]/50'
                            }`}
                          >
                            {t(method === 'Cash on Delivery' ? 'cashOnDelivery' : 'cardOnDelivery')}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </form>
              ) : resolvedItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16 space-y-4">
                  <div className="w-14 h-14 rounded-full bg-[#FDF2F5] text-[#D6246E] flex items-center justify-center">
                    <ShoppingBag className="w-6 h-6 stroke-[1.6]" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-serif text-2xl font-semibold text-[#2B0F1C]">
                      {t('emptyBag')}
                    </h3>
                    <p className="text-sm text-[#6E545E] max-w-[26ch]">
                      {t('emptyBagText')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-6 py-2.5 rounded-full bg-[#D6246E] hover:bg-[#B0185A] text-white text-sm font-medium transition-colors cursor-pointer"
                  >
                    {t('browse')}
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Line items */}
                  <ul className="divide-y divide-[#F5E3EA]">
                    {resolvedItems.map(({ product, line, quantity }) => (
                      <li key={cartLineKey(line)} className="py-4 flex gap-4">
                        <div className="w-20 h-20 rounded-xl overflow-hidden border border-[#F1DCE3] bg-[#FFF9FA] shrink-0">
                          <ShopImage
                            src={product.imageUrl}
                            alt={productName(product)}
                            className="w-full h-full object-contain"
                          />
                        </div>

                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h3 className="font-serif text-lg font-semibold text-[#2B0F1C] truncate">
                                {productName(product)}
                              </h3>
                              <p className="text-xs text-[#7A5E68]">{selection(line)}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(cartLineKey(line))}
                              className="p-1 text-[#9A7E88] hover:text-[#B4234E] transition-colors cursor-pointer"
                              aria-label={`${t('remove')} ${productName(product)}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="flex items-center justify-between gap-3 pt-2">
                            <div className="inline-flex items-center border border-[#ECD3DC] rounded-full">
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(cartLineKey(line), quantity - 1)}
                                className="w-7 h-7 flex items-center justify-center text-[#2B0F1C] hover:text-[#D6246E] cursor-pointer"
                                aria-label={`${t('decrease')}: ${productName(product)}`}
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-7 text-center text-xs font-medium tabular-nums">
                                {quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateQuantity(cartLineKey(line), quantity + 1)
                                }
                                disabled={
                                  resolvedItems
                                    .filter((i) => i.product.id === product.id)
                                    .reduce((sum, i) => sum + i.quantity, 0) >= product.stock
                                }
                                className="w-7 h-7 flex items-center justify-center text-[#2B0F1C] hover:text-[#D6246E] disabled:opacity-40 cursor-pointer"
                                aria-label={`${t('increase')}: ${productName(product)}`}
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <span className="text-sm font-semibold text-[#2B0F1C] tabular-nums">
                              {price(product.price * quantity)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            {step !== 'confirmed' && resolvedItems.length > 0 && (
              <div className="px-6 py-5 border-t border-[#F1DCE3] bg-[#FFF9FA] space-y-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#6E545E]">
                    <span>{t('subtotal')}</span>
                    <span className="tabular-nums text-[#2B0F1C]">{price(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#6E545E]">
                    <span>{t('deliveryFee')}</span>
                    <span className="tabular-nums text-[#2B0F1C]">
                      {t('byPhone')}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[#F1DCE3] flex justify-between font-semibold text-[#2B0F1C]">
                    <span>{t('total')}</span>
                    <span className="tabular-nums">{price(total)}</span>
                  </div>
                </div>

                {step === 'bag' ? (
                  <button
                    type="button"
                    onClick={() => setStep('checkout')}
                    className="w-full py-3.5 rounded-full bg-[#D6246E] hover:bg-[#B0185A] text-white text-sm font-medium transition-colors cursor-pointer"
                  >
                    {t('checkout')}
                  </button>
                ) : (
                  <button
                    type="submit"
                    form="checkout-form"
                    disabled={submittingOrder}
                    className="w-full py-3.5 rounded-full bg-[#D6246E] hover:bg-[#B0185A] disabled:opacity-60 text-white text-sm font-medium transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    {submittingOrder
                      ? t('placing')
                      : `${t('confirmOrder')} (${price(total)})`}
                  </button>
                )}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
