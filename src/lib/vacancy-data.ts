import type { BerthSeat, CoachVacancy } from './types';

export type VacancyClassCode = '3A' | '2A' | '1A';

export interface RouteStop {
  code: string;
  name: string;
  displayLabel: string;
  boardingTime: string;
  distanceKm: number;
}

export const VACANCY_ROUTE_STATIONS: RouteStop[] = [
  { code: 'NDLS', name: 'New Delhi', displayLabel: 'New Delhi (NDLS)', boardingTime: '16:55', distanceKm: 0 },
  { code: 'KOTA', name: 'Kota Junction', displayLabel: 'Kota Jn (KOTA)', boardingTime: '21:35', distanceKm: 465 },
  { code: 'RTM', name: 'Ratlam Junction', displayLabel: 'Ratlam (RTM)', boardingTime: '00:25', distanceKm: 731 },
  { code: 'BRC', name: 'Vadodara', displayLabel: 'Vadodara (BRC)', boardingTime: '22:35', distanceKm: 992 },
  { code: 'ST', name: 'Surat', displayLabel: 'Surat (ST)', boardingTime: '00:12', distanceKm: 1121 },
  { code: 'MMCT', name: 'Mumbai Central', displayLabel: 'Mumbai Central (MMCT)', boardingTime: '08:35', distanceKm: 1384 },
];

export interface CoachClassConfig {
  code: VacancyClassCode;
  label: string;
  shortLabel: string;
  coaches: string[];
  baysCount: number;
  berthsPerBay: number;
  totalBerths: number;
  baseFarePer100Km: number;
}

export const VACANCY_CLASS_CONFIGS: Record<VacancyClassCode, CoachClassConfig> = {
  '3A': {
    code: '3A',
    label: '3A (AC 3 Tier)',
    shortLabel: '3A',
    coaches: ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8'],
    baysCount: 9,
    berthsPerBay: 8,
    totalBerths: 72,
    baseFarePer100Km: 290,
  },
  '2A': {
    code: '2A',
    label: '2A (AC 2 Tier)',
    shortLabel: '2A',
    coaches: ['A1', 'A2', 'A3', 'A4'],
    baysCount: 8,
    berthsPerBay: 6,
    totalBerths: 48,
    baseFarePer100Km: 420,
  },
  '1A': {
    code: '1A',
    label: '1A',
    shortLabel: '1A',
    coaches: ['H1', 'H2'],
    baysCount: 6,
    berthsPerBay: 4,
    totalBerths: 24,
    baseFarePer100Km: 710,
  },
};

export interface CoachBayGroup {
  bayNumber: number;
  mainLeft: BerthSeat[];
  mainRight: BerthSeat[];
  sideBerths: BerthSeat[];
}

export interface CoachVacancySnapshot {
  coachId: string;
  classCode: VacancyClassCode;
  totalBerths: number;
  berths: BerthSeat[];
  bays: CoachBayGroup[];
  vacantCount: number;
  partialCount: number;
  occupiedCount: number;
  segmentFare: number;
}

const DEFAULT_B4_VACANT = new Set([19, 20, 24, 30, 41, 47, 54, 60]);
const DEFAULT_B4_PARTIAL = new Set([5, 14, 18, 22, 27, 33, 40, 42, 48, 56, 63, 65, 70, 72]);

const DEFAULT_3A_COACH_COUNTS: Record<string, number> = {
  B1: 4,
  B2: 6,
  B3: 3,
  B4: 8,
  B5: 5,
  B6: 2,
  B7: 0,
  B8: 0,
};

const DEFAULT_2A_COACH_COUNTS: Record<string, number> = {
  A1: 3,
  A2: 5,
  A3: 2,
  A4: 1,
};

const DEFAULT_1A_COACH_COUNTS: Record<string, number> = {
  H1: 2,
  H2: 1,
};

function resolveBerthMeta(
  indexInBay: number,
  classCode: VacancyClassCode
): { type: BerthSeat['type']; typeFull: string } {
  if (classCode === '3A') {
    switch (indexInBay) {
      case 0:
      case 3:
        return { type: 'LB', typeFull: 'Lower Berth (LB)' };
      case 1:
      case 4:
        return { type: 'MB', typeFull: 'Middle Berth (MB)' };
      case 2:
      case 5:
        return { type: 'UB', typeFull: 'Upper Berth (UB)' };
      case 6:
        return { type: 'SL', typeFull: 'Side Lower (SL)' };
      default:
        return { type: 'SU', typeFull: 'Side Upper (SU)' };
    }
  }

  if (classCode === '2A') {
    switch (indexInBay) {
      case 0:
      case 2:
        return { type: 'LB', typeFull: 'Lower Berth (LB)' };
      case 1:
      case 3:
        return { type: 'UB', typeFull: 'Upper Berth (UB)' };
      case 4:
        return { type: 'SL', typeFull: 'Side Lower (SL)' };
      default:
        return { type: 'SU', typeFull: 'Side Upper (SU)' };
    }
  }

  return indexInBay % 2 === 0
    ? { type: 'LB', typeFull: 'Lower Berth (LB)' }
    : { type: 'UB', typeFull: 'Upper Berth (UB)' };
}

export function calculateSegmentFare(
  classCode: VacancyClassCode,
  fromCode: string,
  toCode: string
): number {
  if (classCode === '3A' && fromCode === 'BRC' && toCode === 'MMCT') {
    return 1140;
  }
  const fromStop = VACANCY_ROUTE_STATIONS.find((s) => s.code === fromCode);
  const toStop = VACANCY_ROUTE_STATIONS.find((s) => s.code === toCode);
  const dist = Math.max(180, Math.abs((toStop?.distanceKm ?? 1384) - (fromStop?.distanceKm ?? 992)));
  const rate = VACANCY_CLASS_CONFIGS[classCode].baseFarePer100Km;
  return Math.round((dist / 100) * rate / 10) * 10;
}

function getBaseVacantCount(classCode: VacancyClassCode, coachId: string): number {
  if (classCode === '3A') return DEFAULT_3A_COACH_COUNTS[coachId] ?? 0;
  if (classCode === '2A') return DEFAULT_2A_COACH_COUNTS[coachId] ?? 2;
  return DEFAULT_1A_COACH_COUNTS[coachId] ?? 1;
}

function deterministicHash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function buildSeatStatusSets(
  classCode: VacancyClassCode,
  coachId: string,
  fromCode: string,
  toCode: string,
  totalBerths: number,
  targetVacant: number
): { vacantSet: Set<number>; partialSet: Set<number> } {
  const isDefaultB4 =
    classCode === '3A' &&
    coachId === 'B4' &&
    fromCode === 'BRC' &&
    toCode === 'MMCT';

  if (isDefaultB4) {
    return {
      vacantSet: new Set(DEFAULT_B4_VACANT),
      partialSet: new Set(DEFAULT_B4_PARTIAL),
    };
  }

  const vacantSet = new Set<number>();
  const partialSet = new Set<number>();

  let cursor = (deterministicHash(`${classCode}:${coachId}:${fromCode}:${toCode}:v`) % totalBerths) + 1;
  let attempts = 0;
  while (vacantSet.size < targetVacant && attempts < totalBerths * 3) {
    vacantSet.add(cursor);
    cursor = ((cursor + 7) % totalBerths) + 1;
    attempts++;
  }

  const targetPartial =
    targetVacant === 0
      ? Math.min(6, Math.floor(totalBerths * 0.08))
      : Math.min(14, Math.max(4, Math.round(totalBerths * 0.18)));

  let pCursor = (deterministicHash(`${classCode}:${coachId}:${fromCode}:${toCode}:p`) % totalBerths) + 1;
  let pAttempts = 0;
  while (partialSet.size < targetPartial && pAttempts < totalBerths * 3) {
    if (!vacantSet.has(pCursor)) {
      partialSet.add(pCursor);
    }
    pCursor = ((pCursor + 5) % totalBerths) + 1;
    pAttempts++;
  }

  return { vacantSet, partialSet };
}

export function getCoachVacanciesForRoute(
  classCode: VacancyClassCode,
  fromCode: string,
  toCode: string
): CoachVacancy[] {
  const cfg = VACANCY_CLASS_CONFIGS[classCode];
  const isDefaultSegment = fromCode === 'BRC' && toCode === 'MMCT';
  const segmentShift = isDefaultSegment
    ? 0
    : (deterministicHash(`${fromCode}->${toCode}`) % 3) - 1;

  return cfg.coaches.map((coachId) => {
    const base = getBaseVacantCount(classCode, coachId);
    const adjusted =
      isDefaultSegment
        ? base
        : base === 0 && segmentShift <= 0
          ? 0
          : Math.max(0, Math.min(12, base + segmentShift));

    return {
      coachId,
      vacantCount: adjusted,
      totalBerths: cfg.totalBerths,
    };
  });
}

export function generateCoachVacancySnapshot(
  classCode: VacancyClassCode,
  coachId: string,
  fromCode: string,
  toCode: string
): CoachVacancySnapshot {
  const cfg = VACANCY_CLASS_CONFIGS[classCode];
  const coachSummary =
    getCoachVacanciesForRoute(classCode, fromCode, toCode).find((c) => c.coachId === coachId) ??
    { coachId, vacantCount: getBaseVacantCount(classCode, coachId), totalBerths: cfg.totalBerths };

  const { vacantSet, partialSet } = buildSeatStatusSets(
    classCode,
    coachId,
    fromCode,
    toCode,
    cfg.totalBerths,
    coachSummary.vacantCount
  );

  const segmentFare = calculateSegmentFare(classCode, fromCode, toCode);
  const partialFare = Math.round((segmentFare * 0.85) / 10) * 10;
  const partialSegmentLabel =
    fromCode === 'NDLS'
      ? `${fromCode} to BRC`
      : `NDLS to ${fromCode}`;

  const berths: BerthSeat[] = Array.from({ length: cfg.totalBerths }, (_, idx) => {
    const berthNumber = idx + 1;
    const indexInBay = idx % cfg.berthsPerBay;
    const { type, typeFull } = resolveBerthMeta(indexInBay, classCode);

    const isVacant = vacantSet.has(berthNumber);
    const isPartial = !isVacant && partialSet.has(berthNumber);

    return {
      berthNumber,
      type,
      typeFull,
      status: isVacant ? 'vacant' : isPartial ? 'partial' : 'occupied',
      vacantRoute: isVacant
        ? `${fromCode} to ${toCode}`
        : isPartial
          ? partialSegmentLabel
          : undefined,
      price: isVacant ? segmentFare : isPartial ? partialFare : undefined,
    };
  });

  const bays: CoachBayGroup[] = Array.from({ length: cfg.baysCount }, (_, bayIdx) => {
    const start = bayIdx * cfg.berthsPerBay;
    const slice = berths.slice(start, start + cfg.berthsPerBay);

    if (classCode === '3A') {
      return {
        bayNumber: bayIdx + 1,
        mainLeft: slice.slice(0, 3),
        mainRight: slice.slice(3, 6),
        sideBerths: slice.slice(6, 8),
      };
    }

    if (classCode === '2A') {
      return {
        bayNumber: bayIdx + 1,
        mainLeft: slice.slice(0, 2),
        mainRight: slice.slice(2, 4),
        sideBerths: slice.slice(4, 6),
      };
    }

    return {
      bayNumber: bayIdx + 1,
      mainLeft: slice.slice(0, 2),
      mainRight: slice.slice(2, 4),
      sideBerths: [],
    };
  });

  return {
    coachId,
    classCode,
    totalBerths: cfg.totalBerths,
    berths,
    bays,
    vacantCount: vacantSet.size,
    partialCount: partialSet.size,
    occupiedCount: cfg.totalBerths - vacantSet.size - partialSet.size,
    segmentFare,
  };
}
