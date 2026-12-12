import type { Book, BookCategory } from '../data/books';

export type { Book, BookCategory };

export interface CartEntry {
  book: Book;
  quantity: number;
}

export interface CustomerDetails {
  name: string;
  email: string;
  phone: string;
}

export interface CreateOrderResponse {
  orderId: string;
  amount: number;
  amountInr: number;
  currency: string;
  items: Array<{
    id: string;
    title: string;
    price: number;
  }>;
}

export interface VerifyPaymentResponse {
  verified: boolean;
  paymentId: string;
  orderId: string;
  amountPaid: number;
  booksCount: number;
}

export interface RazorpaySuccessPayload {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface RazorpayCheckoutOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
  theme: {
    color: string;
  };
  handler: (response: RazorpaySuccessPayload) => void;
  modal?: {
    ondismiss?: () => void;
  };
}

export interface RazorpayInstance {
  open: () => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => RazorpayInstance;
  }
}