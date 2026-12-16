import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { processPaymentWebhook } from '@/lib/tatkal-engine';

const webhookSchema = z.object({
  eventId: z.string().min(3).max(100),
  eventType: z.enum(['payment.captured', 'payment.failed']).default('payment.captured'),
  provider: z.string().optional().default('upi_gateway'),
  bookingId: z.string().min(3).max(64),
  lockToken: z.string().min(3).max(64),
  paymentIntentId: z.string().optional(),
  amount: z.number().nonnegative(),
});

export async function POST(req: NextRequest) {
  let rawBody = '';
  try {
    rawBody = await req.text();
  } catch {
    return NextResponse.json({ ok: false, error: 'Unable to read request body.' }, { status: 400 });
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON webhook payload.' }, { status: 400 });
  }

  const parsed = webhookSchema.safeParse(parsedJson);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: 'Malformed webhook payload.', issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const signatureHeader =
    req.headers.get('x-irctc-signature') ?? req.headers.get('x-webhook-signature');

  const result = await processPaymentWebhook({
    rawBody,
    signatureHeader,
    payload: parsed.data,
  });

  return NextResponse.json(result, { status: result.statusCode });
}
