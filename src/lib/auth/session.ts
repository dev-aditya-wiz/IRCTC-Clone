import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { getDbPool } from '@/lib/db';
import { cacheGet, cacheSet } from '@/lib/redis';
import {
  ACCESS_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
  REFRESH_TTL_SECONDS,
  clearAuthCookies,
  generateOpaqueRefreshToken,
  hashToken,
  setAuthCookies,
  signAccessToken,
  verifyAccessToken,
  verifyPasswordScrypt,
} from './tokens';

export interface AuthUser {
  id: string;
  irctcId: string;
  email: string;
  fullName: string;
  role: string;
}

interface RefreshFallbackRecord {
  id: string;
  userId: string;
  familyId: string;
  revokedAt: string | null;
  expiresAt: number;
  user: AuthUser;
}

const DEMO_FALLBACK_USER: AuthUser = {
  id: 'user_rohan_1',
  irctcId: 'ROHAN_K94',
  email: 'rohan.kapoor@bharatrail.in',
  fullName: 'Rohan Kapoor',
  role: 'passenger',
};

interface DbUserRow {
  id: string;
  irctc_id: string;
  email: string;
  full_name: string;
  password_hash: string;
  role: string;
}

interface DbRefreshRow {
  id: string;
  user_id: string;
  family_id: string;
  expires_at: Date;
  revoked_at: Date | null;
  irctc_id: string;
  email: string;
  full_name: string;
  role: string;
}

export async function authenticateCredentials(
  identifier: string,
  secret: string,
  method: 'password' | 'otp'
): Promise<AuthUser | null> {
  const normalized = identifier.trim().toLowerCase();
  if (!normalized || !secret.trim()) return null;

  const pool = getDbPool();
  if (pool) {
    try {
      const res = await pool.query<DbUserRow>(
        `SELECT id, irctc_id, email, full_name, password_hash, role
         FROM users
         WHERE LOWER(email) = $1 OR LOWER(irctc_id) = $1 OR phone = $2
         LIMIT 1`,
        [normalized, identifier.trim()]
      );
      const row = res.rows[0];
      if (row) {
        const valid =
          method === 'otp'
            ? secret.trim() === '123456'
            : verifyPasswordScrypt(secret, row.password_hash);
        if (!valid) return null;
        return {
          id: row.id,
          irctcId: row.irctc_id,
          email: row.email,
          fullName: row.full_name,
          role: row.role,
        };
      }
    } catch (err) {
      console.warn('Auth DB lookup warning (using fallback):', err);
    }
  }

  // Fallback for local preview when PostgreSQL isn't running yet
  const isDemoId =
    normalized === 'rohan.kapoor@bharatrail.in' ||
    normalized === 'rohan.kapoor@irctc-nextgen.in' ||
    normalized === 'rohan_k94' ||
    normalized === 'rohan_sharma' ||
    normalized === '+919820012345';

  if (isDemoId) {
    if (method === 'otp' && secret.trim() === '123456') return DEMO_FALLBACK_USER;
    if (method === 'password' && secret === 'Tatkal@2026') return DEMO_FALLBACK_USER;
  }

  return null;
}

export async function issueSessionForUser(
  user: AuthUser,
  meta?: { userAgent?: string; ipAddress?: string }
): Promise<{ accessToken: string; refreshToken: string }> {
  const rawRefresh = generateOpaqueRefreshToken();
  const tokenHash = hashToken(rawRefresh);
  const tokenId = `rt_${crypto.randomUUID()}`;
  const familyId = `fam_${crypto.randomUUID()}`;
  const expiresAtDate = new Date(Date.now() + REFRESH_TTL_SECONDS * 1000);

  const pool = getDbPool();
  let persistedInDb = false;

  if (pool) {
    try {
      await pool.query(
        `INSERT INTO refresh_tokens
         (id, user_id, token_hash, family_id, user_agent, ip_address, expires_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          tokenId,
          user.id,
          tokenHash,
          familyId,
          meta?.userAgent?.slice(0, 250) ?? null,
          meta?.ipAddress?.slice(0, 60) ?? null,
          expiresAtDate,
        ]
      );
      persistedInDb = true;
    } catch (err) {
      console.warn('Refresh token DB insert warning:', err);
    }
  }

  if (!persistedInDb) {
    const fallback: RefreshFallbackRecord = {
      id: tokenId,
      userId: user.id,
      familyId,
      revokedAt: null,
      expiresAt: expiresAtDate.getTime(),
      user,
    };
    await cacheSet(`rt:${tokenHash}`, JSON.stringify(fallback), REFRESH_TTL_SECONDS);
  }

  const accessToken = signAccessToken({
    sub: user.id,
    email: user.email,
    irctcId: user.irctcId,
    fullName: user.fullName,
    role: user.role,
  });

  await setAuthCookies(accessToken, rawRefresh);
  return { accessToken, refreshToken: rawRefresh };
}

export async function rotateRefreshSession(
  rawRefreshToken: string,
  meta?: { userAgent?: string; ipAddress?: string }
): Promise<{ user: AuthUser; rotated: boolean } | null> {
  const tokenHash = hashToken(rawRefreshToken);
  const newRawRefresh = generateOpaqueRefreshToken();
  const newTokenHash = hashToken(newRawRefresh);
  const newTokenId = `rt_${crypto.randomUUID()}`;
  const newExpiresAt = new Date(Date.now() + REFRESH_TTL_SECONDS * 1000);

  const pool = getDbPool();
  if (pool) {
    const client = await pool.connect().catch(() => null);
    if (client) {
      try {
        await client.query('BEGIN');
        const res = await client.query<DbRefreshRow>(
          `SELECT rt.id, rt.user_id, rt.family_id, rt.expires_at, rt.revoked_at,
                  u.irctc_id, u.email, u.full_name, u.role
           FROM refresh_tokens rt
           JOIN users u ON u.id = rt.user_id
           WHERE rt.token_hash = $1
           FOR UPDATE`,
          [tokenHash]
        );

        const row = res.rows[0];
        if (row) {
          // Reuse detection: if an already-revoked token is presented, revoke the entire family
          if (row.revoked_at) {
            await client.query(
              `UPDATE refresh_tokens SET revoked_at = NOW() WHERE family_id = $1 AND revoked_at IS NULL`,
              [row.family_id]
            );
            await client.query('COMMIT');
            await clearAuthCookies();
            return null;
          }

          if (new Date(row.expires_at).getTime() <= Date.now()) {
            await client.query('COMMIT');
            await clearAuthCookies();
            return null;
          }

          await client.query(
            `UPDATE refresh_tokens
             SET revoked_at = NOW(), replaced_by_id = $2
             WHERE id = $1`,
            [row.id, newTokenId]
          );

          await client.query(
            `INSERT INTO refresh_tokens
             (id, user_id, token_hash, family_id, user_agent, ip_address, expires_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [
              newTokenId,
              row.user_id,
              newTokenHash,
              row.family_id,
              meta?.userAgent?.slice(0, 250) ?? null,
              meta?.ipAddress?.slice(0, 60) ?? null,
              newExpiresAt,
            ]
          );

          await client.query('COMMIT');

          const user: AuthUser = {
            id: row.user_id,
            irctcId: row.irctc_id,
            email: row.email,
            fullName: row.full_name,
            role: row.role,
          };

          const accessToken = signAccessToken({
            sub: user.id,
            email: user.email,
            irctcId: user.irctcId,
            fullName: user.fullName,
            role: user.role,
          });
          await setAuthCookies(accessToken, newRawRefresh);
          return { user, rotated: true };
        }
        await client.query('ROLLBACK');
      } catch (err) {
        await client.query('ROLLBACK').catch(() => {});
        console.warn('Refresh rotation DB warning:', err);
      } finally {
        client.release();
      }
    }
  }

  // Redis / in-memory fallback rotation
  const rawCached = await cacheGet(`rt:${tokenHash}`);
  if (!rawCached) return null;

  try {
    const parsed = JSON.parse(rawCached) as RefreshFallbackRecord;
    if (parsed.revokedAt || parsed.expiresAt <= Date.now()) {
      await clearAuthCookies();
      return null;
    }

    parsed.revokedAt = new Date().toISOString();
    await cacheSet(`rt:${tokenHash}`, JSON.stringify(parsed), 60);

    const nextRecord: RefreshFallbackRecord = {
      id: newTokenId,
      userId: parsed.userId,
      familyId: parsed.familyId,
      revokedAt: null,
      expiresAt: newExpiresAt.getTime(),
      user: parsed.user,
    };
    await cacheSet(`rt:${newTokenHash}`, JSON.stringify(nextRecord), REFRESH_TTL_SECONDS);

    const accessToken = signAccessToken({
      sub: parsed.user.id,
      email: parsed.user.email,
      irctcId: parsed.user.irctcId,
      fullName: parsed.user.fullName,
      role: parsed.user.role,
    });
    await setAuthCookies(accessToken, newRawRefresh);
    return { user: parsed.user, rotated: true };
  } catch {
    return null;
  }
}

export async function getActiveSession(): Promise<{
  user: AuthUser | null;
  silentlyRefreshed: boolean;
}> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_COOKIE_NAME)?.value;
  if (accessToken) {
    const payload = verifyAccessToken(accessToken);
    if (payload) {
      return {
        user: {
          id: payload.sub,
          irctcId: payload.irctcId,
          email: payload.email,
          fullName: payload.fullName,
          role: payload.role,
        },
        silentlyRefreshed: false,
      };
    }
  }

  const refreshToken = cookieStore.get(REFRESH_COOKIE_NAME)?.value;
  if (!refreshToken) {
    return { user: null, silentlyRefreshed: false };
  }

  const rotated = await rotateRefreshSession(refreshToken);
  if (!rotated) {
    return { user: null, silentlyRefreshed: false };
  }
  return { user: rotated.user, silentlyRefreshed: true };
}

export async function revokeCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_COOKIE_NAME)?.value;

  if (refreshToken) {
    const tokenHash = hashToken(refreshToken);
    const pool = getDbPool();
    if (pool) {
      try {
        await pool.query(
          `UPDATE refresh_tokens
           SET revoked_at = NOW()
           WHERE family_id = (
             SELECT family_id FROM refresh_tokens WHERE token_hash = $1 LIMIT 1
           )`,
          [tokenHash]
        );
      } catch (err) {
        console.warn('Logout DB revoke warning:', err);
      }
    }
    await cacheSet(`rt:${tokenHash}`, JSON.stringify({ revokedAt: new Date().toISOString() }), 60);
  }

  await clearAuthCookies();
}
