import { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, ShieldCheck, Trash2, X } from 'lucide-react';
import type {
  Book,
  CreateOrderResponse,
  RazorpaySuccessPayload,
  VerifyPaymentResponse,
} from '../types/store';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: Book[];
  onRemoveItem: (bookId: string) => void;
  onClearCart: () => void;
}

interface OrderReceipt {
  paymentId: string;
  orderId: string;
  amountPaid: number;
  booksCount: number;
  email: string;
}

async function parseJsonSafe<T>(
  response: Response,
  endpointLabel: string
): Promise<T & { error?: string }> {
  const rawText = await response.text();
  if (!rawText) {
    throw new Error(
      `${endpointLabel} returned an empty response (HTTP ${response.status}). If testing locally, run via "vercel dev".`
    );
  }

  try {
    return JSON.parse(rawText) as T & { error?: string };
  } catch {
    throw new Error(
      `${endpointLabel} returned non-JSON data (HTTP ${response.status}). If testing locally, run via "vercel dev".`
    );
  }
}

export function CartDrawer({
  isOpen,
  onClose,
  items,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  // Clear stale order receipt as soon as new items are added to the bag
  useEffect(() => {
    if (items.length > 0 && receipt) {
      setReceipt(null);
      setErrorMessage('');
      setStatusMessage('');
    }
  }, [items.length, receipt]);

  // Reset transient error/status banners when opening or closing the drawer
  useEffect(() => {
    if (!isOpen && !submitting) {
      setErrorMessage('');
      setStatusMessage('');
    }
  }, [isOpen, submitting]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.sellingPrice, 0);
  const mrpTotal = items.reduce((sum, item) => sum + item.marketPrice, 0);
  const totalSaved = Math.max(0, mrpTotal - subtotal);

  const validateInputs = (): string | null => {
    if (!name.trim()) return 'Enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return 'Enter a valid email address to receive your eBooks.';
    }
    if (!/^\d{10}$/.test(phone.trim())) {
      return 'Enter a valid 10-digit mobile number.';
    }
    if (items.length === 0) return 'Your bag is empty.';
    return null;
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setStatusMessage('');

    const validationError = validateInputs();
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID;
    if (!razorpayKey) {
      setErrorMessage('Payment key is missing in configuration.');
      return;
    }

    if (!window.Razorpay) {
      setErrorMessage('Razorpay checkout script did not load. Refresh and try again.');
      return;
    }

    setSubmitting(true);
    setStatusMessage('Preparing order...');

    try {
      const bookIds = items.map((item) => item.id);
      const orderRes = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookIds,
          customer: {
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
          },
        }),
      });

      const orderData = await parseJsonSafe<CreateOrderResponse>(orderRes, 'Order creation');
      if (!orderRes.ok || !orderData.orderId) {
        throw new Error(orderData.error || 'Could not initialize payment.');
      }

      setStatusMessage('Opening Razorpay payment window...');

      const rzp = new window.Razorpay({
        key: razorpayKey,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'EKR e-Book Store',
        description: `${items.length} eBook${items.length > 1 ? 's' : ''} — Instant Email Delivery`,
        order_id: orderData.orderId,
        prefill: {
          name: name.trim(),
          email: email.trim(),
          contact: phone.trim(),
        },
        theme: {
          color: '#b45309',
        },
        handler: async (paymentResponse: RazorpaySuccessPayload) => {
          setStatusMessage('Verifying payment and sending eBooks to your email...');
          try {
            const verifyRes = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                ...paymentResponse,
                bookIds,
                customer: {
                  name: name.trim(),
                  email: email.trim(),
                  phone: phone.trim(),
                },
              }),
            });

            const verifyData = await parseJsonSafe<VerifyPaymentResponse>(
              verifyRes,
              'Payment verification'
            );

            if (!verifyRes.ok || !verifyData.verified) {
              throw new Error(verifyData.error || 'Payment verification failed.');
            }

            setReceipt({
              paymentId: verifyData.paymentId,
              orderId: verifyData.orderId,
              amountPaid: verifyData.amountPaid,
              booksCount: verifyData.booksCount,
              email: email.trim(),
            });
            setStatusMessage('');
            onClearCart();
          } catch (verifyErr) {
            setErrorMessage(
              verifyErr instanceof Error
                ? verifyErr.message
                : 'Payment captured, but delivery confirmation failed. Contact support with your payment ID.'
            );
            setStatusMessage('');
          } finally {
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
            setStatusMessage('');
          },
        },
      });

      rzp.open();
    } catch (err) {
      setSubmitting(false);
      setStatusMessage('');
      setErrorMessage(err instanceof Error ? err.message : 'Checkout failed.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-stone-950/45"
      role="dialog"
      aria-modal="true"
      aria-label="Selected eBooks bag and checkout"
    >
      <div className="flex h-full w-full max-w-md flex-col bg-[#faf8f5] shadow-xl">
        <div className="flex items-center justify-between border-b border-stone-300 bg-white px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-stone-900">Selected eBooks</h2>
            <p className="text-xs text-stone-500">
              Single payment for all items • Delivered via email
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="rounded border border-stone-300 p-1.5 text-stone-700 hover:bg-stone-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {receipt ? (
            <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-4 text-sm text-stone-800">
              <div className="flex items-center gap-2 font-semibold text-emerald-900">
                <CheckCircle2 className="h-5 w-5 text-emerald-700" />
                <span>Payment Confirmed</span>
              </div>
              <p className="mt-2 leading-relaxed text-stone-700">
                Your download links for <strong>{receipt.booksCount}</strong> eBook
                {receipt.booksCount > 1 ? 's' : ''} have been dispatched to{' '}
                <strong>{receipt.email}</strong>.
              </p>
              <div className="mt-3 space-y-1 rounded border border-emerald-200 bg-white p-3 text-xs tabular-nums text-stone-600">
                <div>Amount Paid: ₹{receipt.amountPaid}</div>
                <div>Payment ID: {receipt.paymentId}</div>
                <div>Order ID: {receipt.orderId}</div>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center text-sm text-stone-500">
              No eBooks selected yet. Add titles from the list to pay once for all of them.
            </div>
          ) : (
            <div className="space-y-6">
              <ul className="divide-y divide-stone-200 rounded-lg border border-stone-300 bg-white">
                {items.map((book) => (
                  <li key={book.id} className="flex items-center justify-between gap-3 p-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-stone-900">{book.title}</p>
                      <p className="text-xs text-stone-500">{book.category}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="text-sm font-semibold tabular-nums text-stone-900">
                        ₹{book.sellingPrice}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(book.id)}
                        disabled={submitting}
                        aria-label={`Remove ${book.title}`}
                        className="rounded p-1 text-stone-400 hover:bg-stone-100 hover:text-red-600 disabled:opacity-40 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <form
                onSubmit={handleCheckout}
                className="space-y-3 rounded-lg border border-stone-300 bg-white p-4"
              >
                <h3 className="text-sm font-semibold text-stone-900">Delivery Details</h3>

                <div>
                  <label htmlFor="buyer-name" className="block text-xs font-medium text-stone-700">
                    Full Name
                  </label>
                  <input
                    id="buyer-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={submitting}
                    placeholder="Your name"
                    className="mt-1 w-full rounded border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-800 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="buyer-email" className="block text-xs font-medium text-stone-700">
                    Email Address (for eBook links)
                  </label>
                  <input
                    id="buyer-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={submitting}
                    placeholder="you@example.com"
                    className="mt-1 w-full rounded border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:border-stone-800 focus:outline-none"
                  />
                  <p className="mt-1 text-[11px] font-medium text-amber-800">
                    Please enter your email address carefully — PDF download links are sent by email only.
                  </p>
                </div>

                <div>
                  <label htmlFor="buyer-phone" className="block text-xs font-medium text-stone-700">
                    Mobile Number (10 digits)
                  </label>
                  <input
                    id="buyer-phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    disabled={submitting}
                    placeholder="9876543210"
                    className="mt-1 w-full rounded border border-stone-300 px-3 py-2 text-sm tabular-nums text-stone-900 focus:border-stone-800 focus:outline-none"
                  />
                </div>

                <div className="border-t border-stone-200 pt-3 text-sm tabular-nums">
                  <div className="flex justify-between text-xs text-stone-500">
                    <span>MRP Total</span>
                    <span className="line-through">₹{mrpTotal}</span>
                  </div>
                  {totalSaved > 0 && (
                    <div className="mt-1 flex justify-between text-xs font-medium text-emerald-700">
                      <span>You Save</span>
                      <span>₹{totalSaved}</span>
                    </div>
                  )}
                  <div className="mt-2 flex justify-between text-base font-bold text-stone-950">
                    <span>Total Payable</span>
                    <span>₹{subtotal}</span>
                  </div>
                </div>

                <p className="text-[11px] leading-normal text-stone-500">
                  By paying, you accept the Terms of Service, Privacy Policy, and final digital sale
                  terms (no refunds after delivery).
                </p>

                {errorMessage && (
                  <p
                    role="alert"
                    className="rounded border border-red-200 bg-red-50 p-2.5 text-xs text-red-700"
                  >
                    {errorMessage}
                  </p>
                )}

                {statusMessage && (
                  <p className="flex items-center gap-2 text-xs font-medium text-stone-700">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>{statusMessage}</span>
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-1 flex w-full items-center justify-center gap-2 rounded-md bg-amber-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-800 disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Processing...</span>
                    </>
                  ) : (
                    <span>Pay ₹{subtotal} via Razorpay</span>
                  )}
                </button>

                <p className="flex items-center justify-center gap-1.5 pt-1 text-[11px] text-stone-500">
                  <ShieldCheck className="h-3.5 w-3.5 text-stone-600" />
                  <span>Secured by Razorpay</span>
                </p>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
