import { NextRequest, NextResponse } from 'next/server';
import { queryDb } from '@/lib/db';
import {
  CONNECTING_ROUTES_PLAN,
  computeEffectiveBufferMinutes,
  type ConnectingRoutePlan,
  type ConnectingRoutesApiResponse,
} from '@/lib/connecting-routes-data';

interface DbIntersectingStopRow {
  hub_code: string;
  hub_name: string;
  leg1_train_id: string;
  leg1_number: string;
  leg1_name: string;
  leg1_dep_time: string;
  leg1_arr_time: string;
  leg1_distance_km: number;
  leg1_platform: string;
  leg1_class_code: string | null;
  leg1_class_name: string | null;
  leg1_count: number | null;
  leg1_fare: string | number | null;
  leg2_train_id: string;
  leg2_number: string;
  leg2_name: string;
  leg2_dep_time: string;
  leg2_arr_time: string;
  leg2_distance_km: number;
  leg2_platform: string;
  leg2_class_code: string | null;
  leg2_class_name: string | null;
  leg2_count: number | null;
  leg2_fare: string | number | null;
  buffer_minutes: number;
}

interface DbConnectingRouteRow {
  id: string;
  hub_station_code: string;
  hub_station_name: string;
  buffer_duration: string;
  buffer_platform_note: string;
  historical_on_time: number;
  total_duration: string;
  total_distance: string;
  total_fare: string | number;
  is_recommended: boolean;
  leg1_number: string;
  leg1_name: string;
  leg1_dep_time: string;
  leg1_arr_time: string;
  leg2_number: string;
  leg2_name: string;
  leg2_dep_time: string;
  leg2_arr_time: string;
}

function parseMinutesFromDuration(duration: string): number {
  const h = duration.match(/(\d+)\s*h/i);
  const m = duration.match(/(\d+)\s*m/i);
  return (h ? Number.parseInt(h[1], 10) : 0) * 60 + (m ? Number.parseInt(m[1], 10) : 0);
}

function formatMinutesLabel(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(totalMinutes));
  const hrs = Math.floor(safe / 60);
  const mins = safe % 60;
  return `${hrs}h ${String(mins).padStart(2, '0')}m`;
}

function format24HourTime(hhmm: string): string {
  const [hRaw, mRaw] = hhmm.split(':');
  const h = Number.parseInt(hRaw ?? '0', 10);
  const m = Number.parseInt(mRaw ?? '0', 10);
  if (Number.isNaN(h) || Number.isNaN(m)) return hhmm;
  return `${String(((h % 24) + 24) % 24).padStart(2, '0')}:${String(((m % 60) + 60) % 60).padStart(2, '0')}`;
}

function parseClockMinutes(hhmm: string): number {
  const [hRaw, mRaw] = hhmm.split(':');
  const h = Number.parseInt(hRaw ?? '0', 10);
  const m = Number.parseInt(mRaw ?? '0', 10);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

function getTemplateForHub(hubCode: string): ConnectingRoutePlan {
  return (
    CONNECTING_ROUTES_PLAN.find((r) => r.hubStationCode === hubCode) ??
    CONNECTING_ROUTES_PLAN[0]
  );
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const from = (searchParams.get('from') || 'NDLS').trim().toUpperCase();
  const to = (searchParams.get('to') || 'MMCT').trim().toUpperCase();
  const date = (searchParams.get('date') || '2026-12-15').trim();

  const minBufferParam = Number.parseInt(searchParams.get('minBuffer') || '45', 10);
  const maxBufferParam = Number.parseInt(searchParams.get('maxBuffer') || '180', 10);
  const minBuffer = Number.isFinite(minBufferParam) ? Math.max(15, minBufferParam) : 45;
  const maxBuffer = Number.isFinite(maxBufferParam) ? Math.min(360, maxBufferParam) : 180;

  // 1. Primary PostgreSQL query: intersect `train_stops` across two trains with 45–180 min transfer buffer
  const intersectingSql = `
    WITH candidate_connections AS (
      SELECT
        s1_hub.station_code AS hub_code,
        st_hub.name AS hub_name,
        t1.id AS leg1_train_id,
        t1.number AS leg1_number,
        t1.name AS leg1_name,
        COALESCE(s1_orig.departure_time, t1.dep_time) AS leg1_dep_time,
        s1_hub.arrival_time AS leg1_arr_time,
        GREATEST(1, s1_hub.distance_km - s1_orig.distance_km) AS leg1_distance_km,
        s1_hub.platform AS leg1_platform,
        t2.id AS leg2_train_id,
        t2.number AS leg2_number,
        t2.name AS leg2_name,
        s2_hub.departure_time AS leg2_dep_time,
        COALESCE(s2_dest.arrival_time, t2.arr_time) AS leg2_arr_time,
        GREATEST(1, s2_dest.distance_km - s2_hub.distance_km) AS leg2_distance_km,
        s2_hub.platform AS leg2_platform,
        (
          (
            (SPLIT_PART(s2_hub.departure_time, ':', 1)::int * 60 + SPLIT_PART(s2_hub.departure_time, ':', 2)::int)
            - (SPLIT_PART(s1_hub.arrival_time, ':', 1)::int * 60 + SPLIT_PART(s1_hub.arrival_time, ':', 2)::int)
            + 1440
          ) % 1440
        ) AS buffer_minutes
      FROM train_stops s1_orig
      JOIN train_stops s1_hub
        ON s1_hub.train_id = s1_orig.train_id
       AND s1_hub.stop_order > s1_orig.stop_order
       AND s1_hub.arrival_time ~ '^\\d{1,2}:\\d{2}$'
      JOIN train_stops s2_hub
        ON s2_hub.station_code = s1_hub.station_code
       AND s2_hub.train_id <> s1_hub.train_id
       AND s2_hub.departure_time ~ '^\\d{1,2}:\\d{2}$'
      JOIN train_stops s2_dest
        ON s2_dest.train_id = s2_hub.train_id
       AND s2_dest.stop_order > s2_hub.stop_order
       AND s2_dest.station_code = $2
      JOIN trains t1 ON t1.id = s1_orig.train_id
      JOIN trains t2 ON t2.id = s2_hub.train_id
      JOIN stations st_hub ON st_hub.code = s1_hub.station_code
      WHERE s1_orig.station_code = $1
    )
    SELECT
      c.*,
      tc1.code AS leg1_class_code,
      tc1.name AS leg1_class_name,
      tc1.count AS leg1_count,
      tc1.price AS leg1_fare,
      tc2.code AS leg2_class_code,
      tc2.name AS leg2_class_name,
      tc2.count AS leg2_count,
      tc2.price AS leg2_fare
    FROM candidate_connections c
    LEFT JOIN LATERAL (
      SELECT code, name, count, price
      FROM train_classes
      WHERE train_id = c.leg1_train_id AND quota = 'GN'
      ORDER BY price ASC
      LIMIT 1
    ) tc1 ON TRUE
    LEFT JOIN LATERAL (
      SELECT code, name, count, price
      FROM train_classes
      WHERE train_id = c.leg2_train_id AND quota = 'GN'
      ORDER BY price ASC
      LIMIT 1
    ) tc2 ON TRUE
    WHERE c.buffer_minutes BETWEEN $3 AND $4
    ORDER BY c.buffer_minutes ASC
    LIMIT 6;
  `;

  const stopRows = await queryDb<DbIntersectingStopRow>(intersectingSql, [
    from,
    to,
    minBuffer,
    maxBuffer,
  ]);

  if (stopRows.length > 0) {
    const mappedRoutes: ConnectingRoutePlan[] = stopRows.map((row, idx) => {
      const template = getTemplateForHub(row.hub_code);
      const leg1Mins =
        (parseClockMinutes(row.leg1_arr_time) - parseClockMinutes(row.leg1_dep_time) + 1440) %
        1440;
      const leg2Mins =
        (parseClockMinutes(row.leg2_arr_time) - parseClockMinutes(row.leg2_dep_time) + 1440) %
        1440;
      const totalMins = leg1Mins + row.buffer_minutes + leg2Mins;
      const totalDist = row.leg1_distance_km + row.leg2_distance_km;
      const leg1Fare = Number(row.leg1_fare ?? template.leg1.fare);
      const leg2Fare = Number(row.leg2_fare ?? template.leg2.fare);

      return {
        ...template,
        id: `pg_stop_${row.hub_code.toLowerCase()}_${idx + 1}`,
        hubStationCode: row.hub_code,
        hubStationName: row.hub_name,
        totalDuration: formatMinutesLabel(totalMins),
        totalDistance: `${totalDist.toLocaleString('en-IN')} km`,
        bufferDuration: formatMinutesLabel(row.buffer_minutes),
        bufferMinutes: row.buffer_minutes,
        effectiveBufferMinutes: computeEffectiveBufferMinutes(
          row.buffer_minutes,
          template.leg1.liveStatus.delayMinutes
        ),
        bufferStationName: `${row.hub_name} (${row.hub_code})`,
        bufferPlatform: `${row.leg1_platform} → ${row.leg2_platform}`,
        bufferLabelShort:
          row.leg1_platform === row.leg2_platform
            ? `Same Platform (${row.leg1_platform})`
            : `${row.leg1_platform} → ${row.leg2_platform}`,
        isRecommended: idx === 0,
        leg1DistanceKm: row.leg1_distance_km,
        leg2DistanceKm: row.leg2_distance_km,
        seatsLeft: Math.min(row.leg1_count ?? 20, row.leg2_count ?? 18),
        leg1: {
          ...template.leg1,
          trainNumber: row.leg1_number,
          trainName: row.leg1_name,
          fromStation: from,
          toStation: row.hub_code,
          toStationName: row.hub_name,
          departureTime: format24HourTime(row.leg1_dep_time),
          arrivalTime: format24HourTime(row.leg1_arr_time),
          duration: formatMinutesLabel(leg1Mins),
          classCode: row.leg1_class_code ?? template.leg1.classCode,
          className: row.leg1_class_name ?? template.leg1.className,
          availableBerths: row.leg1_count ?? template.leg1.availableBerths,
          fare: leg1Fare,
        },
        leg2: {
          ...template.leg2,
          trainNumber: row.leg2_number,
          trainName: row.leg2_name,
          fromStation: row.hub_code,
          fromStationName: row.hub_name,
          toStation: to,
          departureTime: format24HourTime(row.leg2_dep_time),
          arrivalTime: format24HourTime(row.leg2_arr_time),
          duration: formatMinutesLabel(leg2Mins),
          classCode: row.leg2_class_code ?? template.leg2.classCode,
          className: row.leg2_class_name ?? template.leg2.className,
          availableBerths: row.leg2_count ?? template.leg2.availableBerths,
          fare: leg2Fare,
        },
        totalFare: leg1Fare + leg2Fare,
      };
    });

    const payload: ConnectingRoutesApiResponse = {
      from,
      to,
      date,
      bufferWindowMinutes: { min: minBuffer, max: maxBuffer },
      source: 'postgres-stops',
      totalCount: mappedRoutes.length,
      routes: mappedRoutes,
    };

    return NextResponse.json(payload);
  }

  // 2. Secondary PostgreSQL query: precomputed `connecting_routes` table if `train_stops` is partially seeded
  const savedRoutesSql = `
    SELECT
      cr.id,
      cr.hub_station_code,
      st.name AS hub_station_name,
      cr.buffer_duration,
      cr.buffer_platform_note,
      cr.historical_on_time,
      cr.total_duration,
      cr.total_distance,
      cr.total_fare,
      cr.is_recommended,
      t1.number AS leg1_number,
      t1.name AS leg1_name,
      t1.dep_time AS leg1_dep_time,
      t1.arr_time AS leg1_arr_time,
      t2.number AS leg2_number,
      t2.name AS leg2_name,
      t2.dep_time AS leg2_dep_time,
      t2.arr_time AS leg2_arr_time
    FROM connecting_routes cr
    JOIN stations st ON st.code = cr.hub_station_code
    JOIN trains t1 ON t1.id = cr.leg1_train_id
    JOIN trains t2 ON t2.id = cr.leg2_train_id
    WHERE cr.from_station = $1 AND cr.to_station = $2
    ORDER BY cr.is_recommended DESC, cr.historical_on_time DESC;
  `;

  const savedRows = await queryDb<DbConnectingRouteRow>(savedRoutesSql, [from, to]);

  if (savedRows.length > 0) {
    const mergedRoutes = CONNECTING_ROUTES_PLAN.map((fallback) => {
      const dbMatch = savedRows.find((r) => r.hub_station_code === fallback.hubStationCode);
      if (!dbMatch) return fallback;
      const bufMins = parseMinutesFromDuration(dbMatch.buffer_duration);
      const effectiveBufMins = bufMins > 0 ? bufMins : fallback.bufferMinutes;
      return {
        ...fallback,
        id: dbMatch.id,
        bufferDuration: dbMatch.buffer_duration,
        bufferMinutes: effectiveBufMins,
        effectiveBufferMinutes: computeEffectiveBufferMinutes(
          effectiveBufMins,
          fallback.leg1.liveStatus.delayMinutes
        ),
        bufferPlatform: dbMatch.buffer_platform_note,
        historicalOnTime: dbMatch.historical_on_time,
        totalDuration: dbMatch.total_duration,
        totalDistance: dbMatch.total_distance,
        totalFare: Number(dbMatch.total_fare) || fallback.totalFare,
        isRecommended: dbMatch.is_recommended,
      };
    }).filter((r) => r.bufferMinutes >= minBuffer && r.bufferMinutes <= maxBuffer);

    const payload: ConnectingRoutesApiResponse = {
      from,
      to,
      date,
      bufferWindowMinutes: { min: minBuffer, max: maxBuffer },
      source: 'postgres-routes',
      totalCount: mergedRoutes.length,
      routes: mergedRoutes,
    };

    return NextResponse.json(payload);
  }

  // 3. Graceful typed fallback when PostgreSQL is offline or unseeded locally
  const fallbackRoutes = CONNECTING_ROUTES_PLAN.filter(
    (route) => route.bufferMinutes >= minBuffer && route.bufferMinutes <= maxBuffer
  ).map((route) => {
    if (from === 'NDLS' && to === 'MMCT') {
      return route;
    }
    return {
      ...route,
      leg1: {
        ...route.leg1,
        fromStation: from,
        fromStationName: from,
      },
      leg2: {
        ...route.leg2,
        toStation: to,
        toStationName: to,
      },
    };
  });

  const payload: ConnectingRoutesApiResponse = {
    from,
    to,
    date,
    bufferWindowMinutes: { min: minBuffer, max: maxBuffer },
    source: 'mock-fallback',
    totalCount: fallbackRoutes.length,
    routes: fallbackRoutes.length > 0 ? fallbackRoutes : CONNECTING_ROUTES_PLAN,
  };

  return NextResponse.json(payload);
}
