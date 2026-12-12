import type { VercelRequest, VercelResponse } from '@vercel/node';
import Razorpay from 'razorpay';
import { resolveOrderBooks } from './_lib/orders.js';

interface CreateOrderBody {
  bookIds: string[];
  customer?: {
    name?: string;
    email?: string;
    phone?: string;
  };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    return res.status(500).json({ error: 'Razorpay credentials are not configured' });
  }

  try {
    const body = (req.body || {}) as CreateOrderBody;
    const bookIds = Array.isArray(body.bookIds) ? body.bookIds : [];

    if (bookIds.length === 0) {
      return res.status(400).json({ error: 'Select at least one book to create an order' });
    }

    const { items, totalInr, invalidIds } = resolveOrderBooks(bookIds);

    if (invalidIds.length > 0) {
      return res.status(400).json({
        error: `Invalid book IDs: ${invalidIds.join(', ')}`,
      });
    }

    if (items.length === 0 || totalInr < 1) {
      return res.status(400).json({ error: 'Calculated order amount is invalid' });
    }

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const amountInPaise = Math.round(totalInr * 100);
    const receipt = `ekr_${Date.now()}`;

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt,
      notes: {
        customerName: body.customer?.name || '',
        customerEmail: body.customer?.email || '',
        customerPhone: body.customer?.phone || '',
        bookCount: String(items.length),
        bookTitles: items.map((b) => b.title).join(' | ').slice(0, 250),
      },
    });

    return res.status(200).json({
      orderId: order.id,
      amount: order.amount,
      amountInr: totalInr,
      currency: order.currency,
      items: items.map(({ id, title, price }) => ({ id, title, price })),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create Razorpay order';
    return res.status(500).json({ error: message });
  }
}