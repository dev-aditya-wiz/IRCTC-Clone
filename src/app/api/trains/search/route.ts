import { NextRequest, NextResponse } from 'next/server';
import { queryDb } from '@/lib/db';
import { cacheGet, cacheSet } from '@/lib/redis';
import { MOCK_TRAINS } from '@/lib/mock-data';
import type { DateMatrixDay, Train, TrainClassAvailability, TrainSearchResponse } from '@/lib/types';

interface DbTrainRow {
  id: string;
  number: string;
  name: string;
  type: string;
  type_tag: string;
  runs_on: string;
  dep_station_code: string;
  dep_station_name: string;
  dep_time: string;
  arr_station_code: string;
  arr_station_name: string;
  arr_time: string;
  arr_time_note: string | null;
  duration: string;
  stops_count: number;
  rating: string | number;
  reviews_count: number;
  amenities: unknown;
}

interface DbClassRow {
  train_id: string;
  code: string;
  name: string;
  quota: string;
  status: 'AVL' | 'RAC' | 'WL';
  count: number;
  price: string | number;
  confirm_probability: number;
}

function normalizeQuotaCode(raw: string): string {
  const q = raw.trim().toLowerCase();
  if (q === 'tq' || q === 'tatkal') return 'TQ';
  if (q === 'pt' || q === 'premium tatkal') return 'PT';
  if (q === 'ld' || q === 'ladies') return 'LD';
  if (q === 'ss' || q.includes('lower berth') || q.includes('senior')) return 'SS';
  return 'GN';
}

function parseDurationMinutes(duration: string): number {
  const hMatch = duration.match(/(\d+)\s*h/i);
  const mMatch = duration.match(/(\d+)\s*m/i);
  const hours = hMatch ? Number.parseInt(hMatch[1], 10) : 0;
  const mins = mMatch ? Number.parseInt(mMatch[1], 10) : 0;
  return hours * 60 + mins;
}

function formatDurationMinutes(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

function getTimeSlot(hhmm: string): 'early' | 'morning' | 'afternoon' | 'evening' {
  const hour = Number.parseInt(hhmm.split(':')[0] ?? '0', 10);
  if (hour < 6) return 'early';
  if (hour < 12) return 'morning';
  if (hour < 18) return 'afternoon';
  return 'evening';
}

function parseIsoDateUtc(iso: string): Date {
  const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    return new Date(Date.UTC(2026, 11, 15));
  }
  const y = Number.parseInt(match[1], 10);
  const m = Number.parseInt(match[2], 10) - 1;
  const d = Number.parseInt(match[3], 10);
  return new Date(Date.UTC(y, m, d));
}

function addDaysUtc(base: Date, offsetDays: number): Date {
  const copy = new Date(base.getTime());
  copy.setUTCDate(copy.getUTCDate() + offsetDays);
  return copy;
}

function toIsoUtc(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatDayLabelUtc(d: Date): string {
  return d.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
}

function applyDateAndQuotaModifiers(
  trains: Train[],
  dateIso: string,
  quotaCode: string
): Train[] {
  const anchor = parseIsoDateUtc('2026-12-15');
  const target = parseIsoDateUtc(dateIso);
  const diffDays = Math.round((target.getTime() - anchor.getTime()) / 86400000);

  if (diffDays === 0 && quotaCode === 'GN') {
    return trains;
  }

  return trains.map((train) => ({
    ...train,
    classes: train.classes.map((cls, idx) => {
      let price = cls.price;
      let status = cls.status;
      let count = cls.count;
      let confirmProbability = cls.confirmProbability;

      if (quotaCode === 'TQ') {
        price = cls.price + (cls.code === '1A' ? 500 : 400);
        status = idx === 2 ? 'WL' : 'AVL';
        count = idx === 0 ? 28 : idx === 1 ? 14 : 3;
        confirmProbability = idx === 0 ? 99 : idx === 1 ? 96 : 80;
      } else if (quotaCode === 'PT') {
        price = Math.round(cls.price * 1.35);
        status = 'AVL';
        count = Math.max(4, Math.round(cls.count * 0.4));
        confirmProbability = 99;
      } else if (quotaCode === 'LD' || quotaCode === 'SS') {
        status = idx <= 1 ? 'AVL' : 'RAC';
        count = idx === 0 ? 12 : idx === 1 ? 6 : 3;
      }

      if (diffDays !== 0) {
        const shift = ((diffDays + idx) % 7 + 7) % 7;
        if (shift === 4) {
          status = 'RAC';
          count = 12;
          confirmProbability = 89;
        } else if (shift === 5 || shift === 6) {
          status = 'WL';
          count = shift === 5 ? 8 : 14;
          price = price + 300;
          confirmProbability = 76;
        } else if (shift === 3) {
          status = 'AVL';
          count = 5;
          confirmProbability = 94;
        } else {
          status = 'AVL';
          count = Math.max(8, (cls.count + shift * 5) % 48);
          confirmProbability = 97;
        }
      }

      return { ...cls, price, status, count, confirmProbability };
    }),
  }));
}

function buildDateMatrix(
  windowStartIso: string,
  trains: Train[],
  quotaCode: string
): DateMatrixDay[] {
  const start = parseIsoDateUtc(windowStartIso);
  const baseFare =
    trains[0]?.classes[0]?.price ?? (quotaCode === 'TQ' ? 2550 : 2150);

  const ndlsAnchorPatterns: Array<{
    status: 'AVL' | 'RAC' | 'WL';
    count: number;
    fareDelta: number;
  }> = [
    { status: 'AVL', count: 18, fareDelta: 0 },
    { status: 'AVL', count: 42, fareDelta: 0 },
    { status: 'AVL', count: 32, fareDelta: 0 },
    { status: 'AVL', count: 5, fareDelta: 0 },
    { status: 'RAC', count: 12, fareDelta: 0 },
    { status: 'WL', count: 8, fareDelta: 300 },
    { status: 'WL', count: 14, fareDelta: 300 },
  ];

  const anchorStart = parseIsoDateUtc('2026-12-14');

  return Array.from({ length: 7 }, (_, i) => {
    const dayDate = addDaysUtc(start, i);
    const iso = toIsoUtc(dayDate);
    const offsetFromAnchor = Math.round(
      (dayDate.getTime() - anchorStart.getTime()) / 86400000
    );

    const patternIdx = ((offsetFromAnchor % 7) + 7) % 7;
    const pattern = ndlsAnchorPatterns[patternIdx];
    const quotaSurcharge =
      quotaCode === 'TQ' ? 400 : quotaCode === 'PT' ? 750 : 0;

    return {
      iso,
      label: formatDayLabelUtc(dayDate),
      status: quotaCode === 'PT' ? 'AVL' : pattern.status,
      count: quotaCode === 'PT' ? Math.max(4, pattern.count % 14) : pattern.count,
      lowestFare: baseFare + quotaSurcharge + pattern.fareDelta,
    };
  });
}

async function fetchFromPostgres(
  fromCode: string,
  toCode: string,
  quotaCode: string,
  trainFilter: string
): Promise<Train[] | null> {
  const params: Array<string> = [];
  const whereClauses: string[] = [];

  if (trainFilter) {
    params.push(trainFilter);
    whereClauses.push(`(t.number = $${params.length} OR LOWER(t.name) LIKE '%' || LOWER($${params.length}) || '%')`);
  } else {
    params.push(fromCode, toCode);
    whereClauses.push(`t.dep_station_code = $${params.length - 1} AND t.arr_station_code = $${params.length}`);
  }

  const sql = `
    SELECT
      t.id,
      t.number,
      t.name,
      t.type,
      t.type_tag,
      t.runs_on,
      t.dep_station_code,
      ds.city AS dep_station_name,
      t.dep_time,
      t.arr_station_code,
      ast.city AS arr_station_name,
      t.arr_time,
      t.arr_time_note,
      t.duration,
      t.stops_count,
      t.rating,
      t.reviews_count,
      t.amenities
    FROM trains t
    JOIN stations ds ON ds.code = t.dep_station_code
    JOIN stations ast ON ast.code = t.arr_station_code
    WHERE ${whereClauses.join(' AND ')}
    ORDER BY t.dep_time ASC
  `;

  const trainRows = await queryDb<DbTrainRow>(sql, params);
  if (trainRows.length === 0) {
    return null;
  }

  const trainIds = trainRows.map((r) => r.id);
  const placeholders = trainIds.map((_, idx) => `$${idx + 1}`).join(', ');
  const classRows = await queryDb<DbClassRow>(
    `
    SELECT train_id, code, name, quota, status, count, price, confirm_probability
    FROM train_classes
    WHERE train_id IN (${placeholders})
      AND quota IN ($${trainIds.length + 1}, 'GN')
    ORDER BY price ASC
    `,
    [...trainIds, quotaCode]
  );

  return trainRows.map((row) => {
    const matchingClasses = classRows.filter((c) => c.train_id === row.id);
    const byCode = new Map<string, DbClassRow>();
    for (const c of matchingClasses) {
      const existing = byCode.get(c.code);
      if (!existing || c.quota === quotaCode) {
        byCode.set(c.code, c);
      }
    }

    const classes: TrainClassAvailability[] = Array.from(byCode.values()).map((c) => ({
      code: c.code,
      name: c.name,
      status: c.status,
      count: Number(c.count),
      price: Number(c.price),
      confirmProbability: Number(c.confirm_probability),
    }));

    const amenities = Array.isArray(row.amenities)
      ? row.amenities.filter((item): item is string => typeof item === 'string')
      : [];

    return {
      id: row.id,
      number: row.number,
      name: row.name,
      type: row.type,
      typeTag: row.type_tag,
      runsOn: row.runs_on,
      departureStationCode: row.dep_station_code,
      departureStationName: row.dep_station_name,
      departureTime: row.dep_time,
      arrivalStationCode: row.arr_station_code,
      arrivalStationName: row.arr_station_name,
      arrivalTime: row.arr_time,
      arrivalTimeNote: row.arr_time_note ?? undefined,
      duration: row.duration,
      stopsCount: Number(row.stops_count),
      rating: Number(row.rating),
      reviewsCount: Number(row.reviews_count),
      amenities,
      classes,
    };
  });
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const fromCode = (searchParams.get('from') ?? 'NDLS').toUpperCase();
  const toCode = (searchParams.get('to') ?? 'MMCT').toUpperCase();
  const date = searchParams.get('date') ?? '2026-12-15';
  const windowStart =
    searchParams.get('windowStart') ??
    toIsoUtc(addDaysUtc(parseIsoDateUtc(date), -1));
  const quotaLabel = searchParams.get('quota') ?? 'General';
  const quotaCode = normalizeQuotaCode(quotaLabel);
  const travelClass = (searchParams.get('class') ?? 'ALL').toUpperCase();
  const trainParam = (searchParams.get('train') ?? '').trim();
  const typesParam = (searchParams.get('types') ?? '').trim();
  const depSlotsParam = (searchParams.get('depSlots') ?? '').trim();
  const arrSlotsParam = (searchParams.get('arrSlots') ?? '').trim();
  const maxDurationHours = Number.parseFloat(
    searchParams.get('maxDurationHours') ?? '24'
  );
  const sort = (searchParams.get('sort') ?? 'duration') as
    | 'duration'
    | 'departure'
    | 'price';

  const cacheKey = `irctc:search:v1:${fromCode}:${toCode}:${date}:${quotaCode}:${trainParam}`;
  let baseTrains: Train[] | null = null;
  let source: 'postgres' | 'cache' | 'catalog' = 'catalog';

  const cached = await cacheGet(cacheKey);
  if (cached) {
    try {
      const parsed = JSON.parse(cached) as Train[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        baseTrains = parsed;
        source = 'cache';
      }
    } catch {
      // Ignore malformed cache entry
    }
  }

  if (!baseTrains) {
    const pgTrains = await fetchFromPostgres(fromCode, toCode, quotaCode, trainParam);
    if (pgTrains && pgTrains.length > 0) {
      baseTrains = pgTrains;
      source = 'postgres';
    } else {
      const catalogMatches = MOCK_TRAINS.filter((t) => {
        if (trainParam) {
          return (
            t.number.includes(trainParam) ||
            t.name.toLowerCase().includes(trainParam.toLowerCase())
          );
        }
        return t.departureStationCode === fromCode && t.arrivalStationCode === toCode;
      });
      baseTrains = applyDateAndQuotaModifiers(catalogMatches, date, quotaCode);
      source = 'catalog';
    }

    if (baseTrains.length > 0) {
      await cacheSet(cacheKey, JSON.stringify(baseTrains), 30);
    }
  }

  const allowedTypes = typesParam
    ? new Set(
        typesParam
          .split(',')
          .map((t) => t.trim().toUpperCase())
          .filter(Boolean)
      )
    : null;

  const allowedDepSlots = depSlotsParam
    ? new Set(depSlotsParam.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean))
    : null;

  const allowedArrSlots = arrSlotsParam
    ? new Set(arrSlotsParam.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean))
    : null;

  const filtered = baseTrains.filter((train) => {
    if (allowedTypes && !allowedTypes.has(train.typeTag.toUpperCase())) {
      return false;
    }
    if (allowedDepSlots && !allowedDepSlots.has(getTimeSlot(train.departureTime))) {
      return false;
    }
    if (allowedArrSlots && !allowedArrSlots.has(getTimeSlot(train.arrivalTime))) {
      return false;
    }
    if (Number.isFinite(maxDurationHours) && maxDurationHours > 0) {
      const mins = parseDurationMinutes(train.duration);
      if (mins > maxDurationHours * 60) {
        return false;
      }
    }
    if (travelClass !== 'ALL' && !train.classes.some((c) => c.code === travelClass)) {
      return false;
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sort === 'price') {
      const aMin = Math.min(...a.classes.map((c) => c.price));
      const bMin = Math.min(...b.classes.map((c) => c.price));
      return aMin - bMin;
    }
    if (sort === 'departure') {
      return a.departureTime.localeCompare(b.departureTime);
    }
    return parseDurationMinutes(a.duration) - parseDurationMinutes(b.duration);
  });

  const fastestDuration =
    sorted.length > 0
      ? formatDurationMinutes(
          Math.min(...sorted.map((t) => parseDurationMinutes(t.duration)))
        )
      : null;

  const dateMatrix = buildDateMatrix(windowStart, baseTrains, quotaCode);

  const response: TrainSearchResponse = {
    from: fromCode,
    to: toCode,
    date,
    quota: quotaLabel,
    trains: sorted,
    totalCount: sorted.length,
    fastestDuration,
    dateMatrix,
    source,
  };

  return NextResponse.json(response);
}
