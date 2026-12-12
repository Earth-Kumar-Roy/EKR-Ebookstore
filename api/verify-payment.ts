import crypto from 'crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { resolveOrderBooks } from './_lib/orders.js';

interface VerifyPaymentBody {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  bookIds: string[];
  customer: {
    name: string;
    email: string;
    phone: string;
  };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  const gasWebhookUrl = process.env.GAS_WEBHOOK_URL;

  if (!keySecret) {
    return res.status(500).json({ error: 'RAZORPAY_KEY_SECRET is missing' });
  }

  if (!gasWebhookUrl) {
    return res.status(500).json({ error: 'GAS_WEBHOOK_URL is missing' });
  }

  try {
    const body = (req.body || {}) as VerifyPaymentBody;
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      bookIds,
      customer,
    } = body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Missing Razorpay verification fields' });
    }

    if (!Array.isArray(bookIds) || bookIds.length === 0) {
      return res.status(400).json({ error: 'Missing purchased book IDs' });
    }

    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const expectedBuf = Buffer.from(expectedSignature, 'utf8');
    const actualBuf = Buffer.from(razorpay_signature, 'utf8');

    if (
      expectedBuf.length !== actualBuf.length ||
      !crypto.timingSafeEqual(expectedBuf, actualBuf)
    ) {
      return res.status(401).json({ error: 'Invalid payment signature' });
    }

    const { items: enrichedBooks, totalInr, invalidIds } = resolveOrderBooks(bookIds);

    if (invalidIds.length > 0 || enrichedBooks.length === 0) {
      return res.status(400).json({ error: 'One or more book IDs are invalid' });
    }

    const gasPayload = {
      name: (customer?.name || '').trim(),
      email: (customer?.email || '').trim(),
      phone: String(customer?.phone || '').trim(),
      books: enrichedBooks.map(({ title, price, driveLink }) => ({
        title,
        price,
        driveLink,
      })),
      amountPaid: totalInr,
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
    };

    const gasResponse = await fetch(gasWebhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(gasPayload),
      redirect: 'follow',
    });

    if (!gasResponse.ok) {
      return res.status(502).json({ error: 'Failed to trigger Google Apps Script fulfillment' });
    }

    return res.status(200).json({
      verified: true,
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
      amountPaid: totalInr,
      booksCount: enrichedBooks.length,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Payment verification error';
    return res.status(500).json({ error: message });
  }
}