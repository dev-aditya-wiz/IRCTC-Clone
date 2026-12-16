export type StationHubCategory = 'LOUNGE' | 'RETIRING_ROOM' | 'CLOAKROOM';

export type StationCode = 'NDLS' | 'MMCT' | 'AGC' | 'ST';

export interface StationHubStation {
  code: StationCode;
  name: string;
  city: string;
  zone: string;
  concourseNote: string;
}

export interface StationHubServiceItem {
  id: string;
  category: StationHubCategory;
  title: string;
  badgeText: string;
  badgeTone: 'popular' | 'comfort' | 'assist';
  basePrice: number;
  pricePrefix?: string;
  priceUnit: string;
  baseHours: number;
  platformByStation: Record<StationCode, string>;
  features: Array<{
    label: string;
    iconKey:
      | 'wifi'
      | 'buffet'
      | 'shower'
      | 'recliner'
      | 'bed'
      | 'bath'
      | 'tv'
      | 'room-service'
      | 'locker'
      | 'luggage'
      | 'wheelchair'
      | 'porter';
  }>;
  availableUnitsByStation: Record<StationCode, number>;
}

export interface StationHubBookingRecord {
  id: string;
  voucherCode: string;
  serviceId: string;
  serviceTitle: string;
  category: StationHubCategory;
  pnr: string;
  passengerName: string;
  stationCode: StationCode;
  stationName: string;
  platformNote: string;
  checkInTime: string;
  durationHours: number;
  guestsCount: number;
  totalFare: number;
  specialNote?: string;
  status: 'CONFIRMED';
  persistence: 'postgres' | 'memory';
  createdAt: string;
}

export const STATION_HUB_STATIONS: StationHubStation[] = [
  {
    code: 'NDLS',
    name: 'New Delhi',
    city: 'New Delhi',
    zone: 'Northern Railway (NR)',
    concourseNote: 'Paharganj & Ajmeri Gate Concourses',
  },
  {
    code: 'MMCT',
    name: 'Mumbai Central',
    city: 'Mumbai',
    zone: 'Western Railway (WR)',
    concourseNote: 'Main Heritage Concourse & Platform 1',
  },
  {
    code: 'AGC',
    name: 'Agra Cantt',
    city: 'Agra',
    zone: 'North Central Railway (NCR)',
    concourseNote: 'Heritage Lounge & East Gate Wing',
  },
  {
    code: 'ST',
    name: 'Surat',
    city: 'Surat',
    zone: 'Western Railway (WR)',
    concourseNote: 'Skywalk Concourse & Platform 1',
  },
];

export const DURATION_OPTIONS = [
  { hours: 3, label: '3 hrs' },
  { hours: 6, label: '6 hrs' },
  { hours: 12, label: '12 hrs' },
  { hours: 24, label: '24 hrs' },
] as const;

export const CHECKIN_TIME_OPTIONS = [
  'Today, 02:30 PM',
  'Today, 05:00 PM',
  'Today, 08:30 PM',
  'Today, 11:00 PM',
  'Tomorrow, 07:00 AM',
  'Tomorrow, 10:30 AM',
] as const;

export const GUEST_COUNT_OPTIONS = [1, 2, 3, 4] as const;

export const STATION_HUB_SERVICES: StationHubServiceItem[] = [
  {
    id: 'lou_1',
    category: 'LOUNGE',
    title: 'Executive Lounge Access',
    badgeText: 'MOST POPULAR',
    badgeTone: 'popular',
    basePrice: 299,
    priceUnit: 'for 2 hrs',
    baseHours: 2,
    platformByStation: {
      NDLS: 'PLATFORM 1 & 16',
      MMCT: 'PLATFORM 1 • MAIN CONCOURSE',
      AGC: 'PLATFORM 1 • HERITAGE WING',
      ST: 'PLATFORM 1 • SKYWALK LOUNGE',
    },
    features: [
      { label: 'High-Speed Wi-Fi', iconKey: 'wifi' },
      { label: 'Hot Buffet & Refreshments', iconKey: 'buffet' },
      { label: 'Shower & Washroom Access', iconKey: 'shower' },
      { label: 'Recliner & AC Seating', iconKey: 'recliner' },
    ],
    availableUnitsByStation: {
      NDLS: 24,
      MMCT: 18,
      AGC: 14,
      ST: 16,
    },
  },
  {
    id: 'lou_2',
    category: 'RETIRING_ROOM',
    title: 'AC Retiring Room Suite',
    badgeText: 'PREMIUM COMFORT',
    badgeTone: 'comfort',
    basePrice: 1200,
    priceUnit: 'for 12 hrs',
    baseHours: 12,
    platformByStation: {
      NDLS: 'CONCOURSE 1ST FLOOR',
      MMCT: '1ST FLOOR • EAST MEZZANINE',
      AGC: 'CONCOURSE 1ST FLOOR',
      ST: '1ST FLOOR • EXECUTIVE WING',
    },
    features: [
      { label: 'Private Bed & Fresh Linens', iconKey: 'bed' },
      { label: 'Attached Bath & Toiletries', iconKey: 'bath' },
      { label: 'LED TV & Study Desk', iconKey: 'tv' },
      { label: 'Room Service & AC', iconKey: 'room-service' },
    ],
    availableUnitsByStation: {
      NDLS: 8,
      MMCT: 6,
      AGC: 5,
      ST: 7,
    },
  },
  {
    id: 'lou_3',
    category: 'CLOAKROOM',
    title: 'Digital Cloakroom & E-Wheelchair Assist',
    badgeText: 'TRANSIT ASSISTANCE',
    badgeTone: 'assist',
    basePrice: 50,
    pricePrefix: 'From',
    priceUnit: 'for 12 hrs',
    baseHours: 12,
    platformByStation: {
      NDLS: 'ALL PLATFORMS',
      MMCT: 'ALL PLATFORMS',
      AGC: 'ALL PLATFORMS',
      ST: 'ALL PLATFORMS',
    },
    features: [
      { label: 'Smart RFID Digital Lockers', iconKey: 'locker' },
      { label: 'Verified Luggage Storage', iconKey: 'luggage' },
      { label: 'Pre-booked E-Wheelchair', iconKey: 'wheelchair' },
      { label: 'Dedicated Porter Assist', iconKey: 'porter' },
    ],
    availableUnitsByStation: {
      NDLS: 60,
      MMCT: 44,
      AGC: 32,
      ST: 38,
    },
  },
];

export function getStationMeta(code: string): StationHubStation {
  const upper = code.trim().toUpperCase() as StationCode;
  return (
    STATION_HUB_STATIONS.find((s) => s.code === upper) ?? STATION_HUB_STATIONS[0]
  );
}

export function getServiceById(serviceId: string): StationHubServiceItem | undefined {
  return STATION_HUB_SERVICES.find((s) => s.id === serviceId);
}

export function calculateStationHubFare(
  service: StationHubServiceItem,
  durationHours: number,
  guestsCount: number
): number {
  const safeHours = Math.max(2, durationHours);
  const safeGuests = Math.max(1, Math.min(8, guestsCount));

  if (service.category === 'LOUNGE') {
    // ₹299 for 2 hrs, ₹120 per additional hour per guest
    const extraHours = Math.max(0, safeHours - service.baseHours);
    const perGuest = service.basePrice + extraHours * 120;
    return Math.round(perGuest * safeGuests);
  }

  if (service.category === 'RETIRING_ROOM') {
    // ₹1,200 per 12-hr slot (up to 2 guests included, +₹350 per extra guest)
    const slots = Math.max(1, Math.ceil(safeHours / 12));
    const extraGuests = Math.max(0, safeGuests - 2);
    return Math.round(service.basePrice * slots + extraGuests * 350 * slots);
  }

  // CLOAKROOM / ASSIST: ₹50 per 12-hr slot per guest/bag unit
  const slots = Math.max(1, Math.ceil(safeHours / 12));
  return Math.round(service.basePrice * slots * safeGuests);
}

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
