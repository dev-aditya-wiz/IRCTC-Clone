import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  expireBookingLockForDemo,
  processPaymentWebhook,
  signWebhookPayload,
} from '@/lib/tatkal-engine';

const checkoutSimSchema = z.object({
  bookingId: z.string().min(3),
  lockToken: z.string().min(3),
  amount: z.number().nonnegative(),
  eventId: z.string().optional(),
  simulateExpiredLock: z.boolean().optional().default(false),
  badSignatureTest: z.boolean().optional().default(false),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON.' }, { status: 400 });
  }

  const parsed = checkoutSimSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: 'Invalid payment simulation payload.' },
      { status: 400 }
    );
  }

  if (parsed.data.simulateExpiredLock) {
    await expireBookingLockForDemo(parsed.data.bookingId);
  }

  const eventId = parsed.data.eventId ?? `evt_upi_${crypto.randomUUID().slice(0, 12)}`;
  const payload = {
    eventId,
    eventType: 'payment.captured' as const,
    provider: 'upi_instant_gateway',
    bookingId: parsed.data.bookingId,
    lockToken: parsed.data.lockToken,
    paymentIntentId: `upi_${Date.now()}`,
    amount: parsed.data.amount,
  };

  const rawBody = JSON.stringify(payload);
  const signature = parsed.data.badSignatureTest
    ? 'deadbeef00000000000000000000000000000000000000000000000000000000'
    : signWebhookPayload(rawBody);

  const result = await processPaymentWebhook({
    rawBody,
    signatureHeader: signature,
    payload,
  });

  return NextResponse.json({ ...result, eventId }, { status: result.statusCode });
}
