import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  Package,
  ShieldCheck,
  Star,
  Truck,
  X,
} from 'lucide-react';
import { useCycleHub } from '../../context/CycleHubContext';
import { Order, OrderStatus } from '../../types/cyclehub';
import { SafeImage } from './SafeImage';
import { formatINR } from './format';

const TRACK_STEPS: OrderStatus[] = [
  'Order Created',
  'Accepted',
  'Packed',
  'Dispatched',
  'Delivered',
];

interface OrderDetailViewProps {
  order: Order;
  mode?: 'modal' | 'sheet';
  onClose: () => void;
}

export function OrderDetailView({ order, mode = 'modal', onClose }: OrderDetailViewProps) {
  const { products, reviews, customerProfile, language, addReview } = useCycleHub();
  const isTa = language === 'ta';

  const existingReview = reviews.find((r) => r.orderId === order.id);
  const isDelivered = order.status === 'Delivered';
  const isCancelled = order.status === 'Cancelled' || order.status === 'Return Requested';
  const currentStepIdx = TRACK_STEPS.indexOf(order.status);

  const [selectedItemIdx, setSelectedItemIdx] = useState(0);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isDelivered || existingReview || !title.trim() || !comment.trim()) return;
    const item = order.items[selectedItemIdx] ?? order.items[0];
    addReview({
      orderId: order.id,
      productId: item?.productId,
      productTitle: item?.title ?? order.id,
      customerName: order.customerName || customerProfile.name || 'Verified Rider',
      rating,
      title: title.trim(),
      comment: comment.trim(),
      type: 'Product',
      verifiedPurchase: true,
    });
    setTitle('');
    setComment('');
    setRating(5);
  };

  const innerContent = (
    <div className="space-y-4 text-xs">
      {/* Meta Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 rounded-xl bg-[var(--ch-surface-2)] border border-[var(--ch-border)]">
        <div>
          <p className="text-[10px] text-[var(--ch-text-muted)]">{isTa ? 'ஆர்டர் எண்' : 'Order ID'}</p>
          <p className="font-mono-num font-bold text-[var(--ch-text)]">{order.id}</p>
        </div>
        <div>
          <p className="text-[10px] text-[var(--ch-text-muted)]">{isTa ? 'தேதி' : 'Placed On'}</p>
          <p className="font-mono-num font-semibold">{order.createdAt}</p>
        </div>
        <div>
          <p className="text-[10px] text-[var(--ch-text-muted)]">{isTa ? 'வகை / கட்டணம்' : 'Channel / Payment'}</p>
          <p className="font-semibold truncate">{order.channel} · {order.paymentMethod}</p>
        </div>
        <div>
          <p className="text-[10px] text-[var(--ch-text-muted)]">{isTa ? 'நிலை' : 'Status'}</p>
          <p className={`font-bold ${isDelivered ? 'text-emerald-600 dark:text-emerald-400' : isCancelled ? 'text-rose-600' : 'text-[var(--ch-accent)]'}`}>
            {order.status}
          </p>
        </div>
      </div>

      {/* Tracking Timeline */}
      <div className="p-3.5 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] space-y-3">
        <div className="flex items-center justify-between">
          <p className="font-display font-bold text-xs flex items-center gap-1.5">
            <Truck className="w-3.5 h-3.5 text-[var(--ch-accent)]" />
            {isTa ? 'டிராக்கிங் நிலை' : 'Tracking Status'}
          </p>
          <span className="text-[10px] text-[var(--ch-text-muted)] inline-flex items-center gap-1">
            <MapPin className="w-3 h-3" /> {order.branchName}
          </span>
        </div>

        {isCancelled ? (
          <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-600 font-semibold text-[11px]">
            {order.status} — {isTa ? 'ஆதரவு குழுவுடன் தொடர்பு கொள்ளலாம்.' : 'Contact branch support for assistance.'}
          </div>
        ) : (
          <div className="grid grid-cols-5 gap-1.5">
            {TRACK_STEPS.map((step, idx) => {
              const done = currentStepIdx >= idx;
              const isCurrent = currentStepIdx === idx;
              return (
                <div key={step} className="flex flex-col items-center text-center gap-1">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border transition-colors ${
                      done
                        ? 'bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] border-[var(--ch-accent)]'
                        : 'bg-[var(--ch-canvas)] text-[var(--ch-text-muted)] border-[var(--ch-border)]'
                    } ${isCurrent ? 'ring-2 ring-[var(--ch-accent)]/30' : ''}`}
                  >
                    {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3 h-3" />}
                  </div>
                  <span className={`text-[9px] leading-tight ${done ? 'font-semibold text-[var(--ch-text)]' : 'text-[var(--ch-text-muted)]'}`}>
                    {step}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        <div className="text-[11px] text-[var(--ch-text-muted)] pt-2 border-t border-[var(--ch-border)] flex flex-wrap justify-between gap-2">
          <span>
            <strong className="text-[var(--ch-text)]">{order.customerName}</strong> · {order.customerPhone}
          </span>
          <span className="truncate max-w-full">{order.address} ({order.fulfillment})</span>
        </div>
      </div>

      {/* Items & Warranty */}
      <div className="p-3.5 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] space-y-2.5">
        <p className="font-display font-bold text-xs flex items-center gap-1.5">
          <Package className="w-3.5 h-3.5 text-[var(--ch-accent)]" />
          {isTa ? 'ஆர்டர் பொருட்கள் & வாரண்டி' : 'Items & Warranty Details'} ({order.items.length})
        </p>
        <div className="divide-y divide-[var(--ch-border)]">
          {order.items.map((item, idx) => {
            const prod = products.find((p) => p.id === item.productId);
            const warrantyMonths = prod?.warrantyMonths ?? 12;
            const returnDays = prod?.returnDays ?? 7;
            return (
              <div key={`${item.productId}-${idx}`} className="py-2.5 flex items-start gap-3">
                <div className="w-14 h-12 rounded-lg overflow-hidden bg-[var(--ch-surface-2)] border border-[var(--ch-border)] shrink-0">
                  <SafeImage src={item.image || prod?.images[0]} alt={item.title} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-[var(--ch-text)] truncate">{item.title}</p>
                  <p className="text-[10px] text-[var(--ch-text-muted)] font-mono-num">
                    {item.brand} · {item.sku} · Qty {item.qty}
                    {item.serialNumber ? ` · SN: ${item.serialNumber}` : ''}
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--ch-accent)] bg-[var(--ch-accent-soft)] px-2 py-0.5 rounded-md">
                    <ShieldCheck className="w-3 h-3" />
                    {warrantyMonths} {isTa ? 'மாத வாரண்டி' : 'mo warranty'} · {returnDays}{isTa ? ' நாள் ரிட்டர்ன்' : '-day return'}
                  </p>
                </div>
                <div className="text-right font-mono-num shrink-0">
                  <p className="font-bold">{formatINR(item.price * item.qty)}</p>
                  {item.qty > 1 && (
                    <p className="text-[10px] text-[var(--ch-text-muted)]">{formatINR(item.price)} ea</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Price Summary */}
      <div className="p-3.5 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] space-y-1.5">
        <p className="font-display font-bold text-xs mb-1.5">
          {isTa ? 'விலைச் சுருக்கம்' : 'Price Summary'}
        </p>
        <div className="flex justify-between text-[var(--ch-text-muted)]">
          <span>{isTa ? 'கூட்டுத்தொகை' : 'Subtotal'}</span>
          <span className="font-mono-num">{formatINR(order.subtotal)}</span>
        </div>
        {order.discount > 0 && (
          <div className="flex justify-between text-[var(--ch-accent)] font-medium">
            <span>
              {isTa ? 'தள்ளுபடி' : 'Discount'} {order.couponCode ? `(${order.couponCode})` : ''}
            </span>
            <span className="font-mono-num">-{formatINR(order.discount)}</span>
          </div>
        )}
        <div className="flex justify-between text-[var(--ch-text-muted)]">
          <span>GST (12%)</span>
          <span className="font-mono-num">{formatINR(order.tax)}</span>
        </div>
        <div className="flex justify-between text-[var(--ch-text-muted)]">
          <span>{isTa ? 'டெலிவரி' : 'Delivery'}</span>
          <span className="font-mono-num">{order.shipping === 0 ? (isTa ? 'இலவசம்' : 'Free') : formatINR(order.shipping)}</span>
        </div>
        <div className="flex justify-between font-bold text-sm pt-2 border-t border-[var(--ch-border)]">
          <span>{isTa ? 'மொத்தத் தொகை' : 'Grand Total'}</span>
          <span className="font-mono-num text-[var(--ch-accent)]">{formatINR(order.total)}</span>
        </div>
        <div className="flex justify-between text-[10px] text-[var(--ch-text-muted)] pt-0.5">
          <span>{isTa ? 'கட்டண நிலை' : 'Payment Status'}</span>
          <span className="font-semibold text-[var(--ch-text)]">{order.paymentStatus}</span>
        </div>
      </div>

      {/* Order-Linked Star Rating & Feedback Section */}
      <div className="p-3.5 rounded-xl border border-[var(--ch-border)] bg-[var(--ch-surface)] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <p className="font-display font-bold text-xs flex items-center gap-1.5">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            {isTa ? 'ஆர்டர் ரேட்டிங் & ஃபீட்பேக்' : 'Order Rating & Feedback'}
          </p>
          <span className="font-mono-num text-[10px] px-2 py-0.5 rounded bg-[var(--ch-surface-2)] text-[var(--ch-text-muted)] font-semibold">
            #{order.id}
          </span>
        </div>

        {!isDelivered ? (
          <div className="p-3 rounded-lg bg-[var(--ch-surface-2)] border border-[var(--ch-border)] flex items-start gap-2.5 text-[11px] text-[var(--ch-text-muted)]">
            <Lock className="w-4 h-4 shrink-0 mt-0.5 text-[var(--ch-accent)]" />
            <div>
              <p className="font-semibold text-[var(--ch-text)]">
                {isTa ? 'டெலிவரிக்குப் பின் திறக்கும்' : 'Unlocks after delivery'}
              </p>
              <p className="mt-0.5">
                {isTa
                  ? `இந்த ஆர்டர் (${order.id}) தற்போது "${order.status}" நிலையில் உள்ளது. Delivered ஆன பிறகு மட்டுமே ஸ்டார் ரேட்டிங் மற்றும் ஃபீட்பேக் வழங்க முடியும்.`
                  : `Order ${order.id} is currently "${order.status}". Star rating and feedback unlock automatically once marked Delivered.`}
              </p>
            </div>
          </div>
        ) : existingReview ? (
          <div className="p-3 rounded-lg bg-[var(--ch-accent-soft)]/60 border border-[var(--ch-accent)]/25 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-0.5 text-amber-500">
                {Array.from({ length: existingReview.rating }).map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-500" />
                ))}
                <span className="ml-1 font-mono-num font-bold text-[var(--ch-text)]">
                  {existingReview.rating}.0 / 5
                </span>
              </span>
              <span className="text-[10px] font-mono-num text-[var(--ch-text-muted)]">
                {existingReview.createdAt}
              </span>
            </div>
            <p className="font-bold text-[var(--ch-text)]">{existingReview.title}</p>
            <p className="text-[11px] text-[var(--ch-text-muted)] leading-relaxed">{existingReview.comment}</p>
            <p className="text-[10px] text-[var(--ch-accent)] font-semibold">
              {isTa
                ? `ஆர்டர் #${order.id} உடன் இணைக்கப்பட்டு சூப்பர் அட்மினுக்கும் அனுப்பப்பட்டுள்ளது.`
                : `Linked to Order #${order.id} · Visible to Customer & Super Admin`}
            </p>
            {existingReview.adminReply && (
              <div className="mt-2 p-2 rounded-lg bg-[var(--ch-surface)] border border-[var(--ch-border)] text-[11px]">
                <strong className="text-[var(--ch-text)]">{isTa ? 'அட்மின் பதில்:' : 'Store Reply:'}</strong>{' '}
                <span className="text-[var(--ch-text-muted)]">{existingReview.adminReply}</span>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmitReview} className="space-y-2.5">
            <p className="text-[11px] text-[var(--ch-text-muted)]">
              {isTa
                ? `ஆர்டர் #${order.id} டெலிவரி செய்யப்பட்டது! உங்கள் அனுபவத்தை மதிப்பிடுங்கள்.`
                : `Order #${order.id} is delivered! Share your star rating and feedback for this order.`}
            </p>

            {order.items.length > 1 && (
              <select
                value={selectedItemIdx}
                onChange={(e) => setSelectedItemIdx(Number(e.target.value))}
                className="w-full h-9 px-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] text-xs"
              >
                {order.items.map((it, i) => (
                  <option key={it.productId} value={i}>
                    {it.title}
                  </option>
                ))}
              </select>
            )}

            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  className="p-0.5 cursor-pointer hover:scale-110 transition-transform"
                  aria-label={`Rate ${n} stars`}
                >
                  <Star
                    className={`w-6 h-6 ${n <= rating ? 'text-amber-500 fill-amber-500' : 'text-[var(--ch-border)]'}`}
                  />
                </button>
              ))}
              <span className="ml-1 font-mono-num font-bold text-xs text-[var(--ch-text)]">
                {rating}.0 / 5
              </span>
            </div>

            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={isTa ? 'சுருக்கமான தலைப்பு *' : 'Short review headline *'}
              required
              className="w-full h-9 px-3 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] text-xs focus:outline-none focus:border-[var(--ch-accent)]"
            />
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={isTa ? 'உங்கள் கருத்தை எழுதவும் *' : 'Write your feedback for this order *'}
              required
              rows={2}
              className="w-full p-2.5 rounded-lg border border-[var(--ch-border)] bg-[var(--ch-canvas)] text-xs focus:outline-none focus:border-[var(--ch-accent)]"
            />
            <button
              type="submit"
              className="w-full h-10 rounded-lg bg-[var(--ch-accent)] text-[var(--ch-accent-fg)] hover:bg-[var(--ch-accent-hover)] text-xs font-bold cursor-pointer"
            >
              {isTa ? `ஆர்டர் #${order.id} ரேட்டிங்கை சமர்ப்பி` : `Submit Rating for #${order.id}`}
            </button>
          </form>
        )}
      </div>
    </div>
  );

  if (mode === 'sheet') {
    return (
      <div className="absolute inset-0 z-40 bg-black/55 flex items-end" onClick={onClose}>
        <div
          className="w-full max-h-[90%] overflow-y-auto no-scrollbar rounded-t-3xl bg-[var(--ch-canvas)] text-[var(--ch-text)] shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sticky top-0 z-10 bg-[var(--ch-surface)] border-b border-[var(--ch-border)] px-4 pt-2 pb-3 rounded-t-3xl">
            <div className="w-10 h-1 bg-[var(--ch-border)] rounded-full mx-auto mb-2" />
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="font-display text-sm font-bold">{isTa ? 'ஆர்டர் விவரம்' : 'Order Details'}</p>
                <p className="text-[10px] font-mono-num text-[var(--ch-text-muted)]">{order.id} · {order.status}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-full bg-[var(--ch-surface-2)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="p-3.5">{innerContent}</div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto frame-scroll rounded-2xl border border-[var(--ch-border)] bg-[var(--ch-canvas)] text-[var(--ch-text)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 px-5 py-3.5 bg-[var(--ch-surface)] border-b border-[var(--ch-border)] flex items-center justify-between">
          <div>
            <h2 className="font-display text-base font-bold">{isTa ? 'ஆர்டர் விவரம்' : 'Order Details'} — {order.id}</h2>
            <p className="text-[11px] text-[var(--ch-text-muted)]">{order.branchName} · {order.createdAt}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-[var(--ch-surface-2)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5">{innerContent}</div>
      </div>
    </div>
  );
}
