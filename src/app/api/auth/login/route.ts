import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { authenticateCredentials, issueSessionForUser } from '@/lib/auth/session';

const loginSchema = z.object({
  identifier: z.string().min(2),
  secret: z.string().min(4),
  method: z.enum(['password', 'otp']).default('password'),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please enter a valid Bharat Rail ID/email and password or 6-digit OTP.' },
        { status: 400 }
      );
    }

    const user = await authenticateCredentials(
      parsed.data.identifier,
      parsed.data.secret,
      parsed.data.method
    );

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid credentials. Try rohan.kapoor@bharatrail.in / Tatkal@2026 (or OTP 123456).' },
        { status: 401 }
      );
    }

    await issueSessionForUser(user, {
      userAgent: req.headers.get('user-agent') ?? undefined,
      ipAddress: req.headers.get('x-forwarded-for') ?? undefined,
    });

    return NextResponse.json({ user, authenticated: true });
  } catch {
    return NextResponse.json({ error: 'Unable to complete sign-in right now.' }, { status: 500 });
  }
}
