import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { issueSessionForUser } from '@/lib/auth/session';

const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name.'),
  email: z.string().trim().email('Please enter a valid email address.'),
  mobile: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, 'Please enter a valid 10-digit Indian mobile number.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || 'Please check your registration details.';
      return NextResponse.json({ error: firstIssue }, { status: 400 });
    }

    const { fullName, email } = parsed.data;
    const handleBase = fullName
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 6) || 'RAIL';
    const suffix = String(Math.floor(100 + Math.random() * 900));
    const user = {
      id: `user_${Date.now()}`,
      irctcId: `BR_${handleBase}${suffix}`,
      email: email.toLowerCase(),
      fullName,
      role: 'PASSENGER',
    };

    await issueSessionForUser(user, {
      userAgent: req.headers.get('user-agent') ?? undefined,
      ipAddress: req.headers.get('x-forwarded-for') ?? undefined,
    });

    return NextResponse.json({ user, authenticated: true }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Unable to create your Bharat Rail account right now.' },
      { status: 500 }
    );
  }
}
