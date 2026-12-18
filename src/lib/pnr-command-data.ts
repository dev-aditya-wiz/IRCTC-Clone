export interface RouteTimelineStop {
  id: string;
  stationName: string;
  stationCode?: string;
  timeLabel: string;
  statusLabel: string;
  state: 'passed' | 'current' | 'next-halt' | 'scheduled' | 'destination';
  badgeText?: string;
  rightSubtext?: string;
}

export interface RakeCoachItem {
  id: string;
  label: string;
  kind: 'loco' | 'ac1_2' | 'ac3';
  isUserCoach?: boolean;
}

export interface CateringMealOption {
  id: string;
  name: string;
  price: number;
  rating: number;
  vendor: string;
  description: string;
  isVeg: boolean;
}

export interface PnrCommandDetails {
  rawPnr: string;
  formattedPnr: string;
  status: 'CONFIRMED' | 'RAC' | 'WL';
  trainNumber: string;
  trainName: string;
  fromCode: string;
  fromName: string;
  toCode: string;
  toName: string;
  coach: string;
  berth: string;
  berthType: string;
  tierLabel: string;
  platform: string;
  platformNote: string;
  nextHalt: string;
  nextHaltEta: string;
  runningStatus: string;
  speedKmh: number;
  haltDuration: string;
  passengerName: string;
  journeyDateIso: string;
  departureTime: string;
  arrivalTime: string;
  durationLabel: string;
  distanceLabel: string;
  departsInNote: string;
}

export function formatPnrDisplay(raw: string): string {
  const digits = raw.replace(/[^a-zA-Z0-9]/g, '');
  if (digits.length === 10) {
    return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  }
  return raw || '482-9104821';
}

export function getPnrCommandDetails(rawPnr: string): PnrCommandDetails {
  const cleaned = rawPnr.replace(/[^a-zA-Z0-9]/g, '') || '4829104821';

  if (cleaned === '4238910452') {
    return {
      rawPnr: cleaned,
      formattedPnr: formatPnrDisplay(cleaned),
      status: 'CONFIRMED',
      trainNumber: '12951',
      trainName: 'Mumbai Rajdhani Express',
      fromCode: 'MMCT',
      fromName: 'Mumbai Central',
      toCode: 'NDLS',
      toName: 'New Delhi',
      coach: 'B4',
      berth: '31',
      berthType: 'Lower Berth',
      tierLabel: 'SL',
      platform: 'Platform 4',
      platformNote: 'at Mumbai Central (MMCT)',
      nextHalt: 'Surat (ST)',
      nextHaltEta: '19:42',
      runningStatus: 'On Time',
      speedKmh: 118,
      haltDuration: '5 mins stop',
      passengerName: 'Rahul Sharma',
      journeyDateIso: '2026-12-16',
      departureTime: '17:00',
      arrivalTime: '08:30',
      durationLabel: '15h 30m',
      distanceLabel: '1,384 km',
      departsInNote: 'Departs in 45m',
    };
  }

  return {
    rawPnr: cleaned,
    formattedPnr: formatPnrDisplay(cleaned),
    status: 'CONFIRMED',
    trainNumber: '12952',
    trainName: 'Mumbai Rajdhani Express',
    fromCode: 'NDLS',
    fromName: 'New Delhi NDLS',
    toCode: 'MMCT',
    toName: 'Mumbai Central MMCT',
    coach: 'B4',
    berth: '31',
    berthType: 'Side Lower',
    tierLabel: '3AC Economy Tier',
    platform: 'Platform 4',
    platformNote: 'at upcoming Surat station',
    nextHalt: 'Surat (ST)',
    nextHaltEta: '14:54',
    runningStatus: 'On Time',
    speedKmh: 114,
    haltDuration: '5 mins stop',
    passengerName: 'Rohan Sharma',
    journeyDateIso: '2026-12-16',
    departureTime: '16:55',
    arrivalTime: '08:35',
    durationLabel: '15h 40m',
    distanceLabel: '1,384 km',
    departsInNote: 'Next Surat in 42m',
  };
}

export const LIVE_TIMELINE_STOPS: RouteTimelineStop[] = [
  {
    id: 'ndls',
    stationName: 'New Delhi (NDLS)',
    stationCode: 'NDLS',
    timeLabel: 'Dep 16:55',
    statusLabel: 'Passed (On Time)',
    state: 'passed',
  },
  {
    id: 'kota',
    stationName: 'Kota Jn (KOTA)',
    stationCode: 'KOTA',
    timeLabel: 'Dep 21:30',
    statusLabel: 'Passed (On Time)',
    state: 'passed',
  },
  {
    id: 'rtm',
    stationName: 'Ratlam Jn (RTM)',
    stationCode: 'RTM',
    timeLabel: 'Dep 00:55',
    statusLabel: 'Passed (On Time)',
    state: 'passed',
  },
  {
    id: 'brc',
    stationName: 'Vadodara Jn (BRC)',
    stationCode: 'BRC',
    timeLabel: 'Arr 03:45',
    statusLabel: 'Crossed (03:58)',
    state: 'passed',
  },
  {
    id: 'bharuch-live',
    stationName: 'Current Location: Near Bharuch Jn',
    timeLabel: 'Next: Surat in 42 mins',
    statusLabel: 'Live GPS',
    state: 'current',
  },
  {
    id: 'st',
    stationName: 'Surat (ST)',
    stationCode: 'ST',
    timeLabel: 'ETA 14:54 • Platform 4',
    statusLabel: 'In 42 mins',
    badgeText: 'Next Halt',
    rightSubtext: 'Platform 4 • 5 Min Halt',
    state: 'next-halt',
  },
  {
    id: 'bvi',
    stationName: 'Borivali (BVI)',
    stationCode: 'BVI',
    timeLabel: 'ETA 18:15',
    statusLabel: 'Scheduled',
    state: 'scheduled',
  },
  {
    id: 'mmct',
    stationName: 'Mumbai Central (MMCT)',
    stationCode: 'MMCT',
    timeLabel: 'ETA 18:55',
    statusLabel: 'Destination',
    state: 'destination',
  },
];

export const TRAIN_RAKE_COACHES: RakeCoachItem[] = [
  { id: 'loco', label: '[ENGINE / LOCO]', kind: 'loco' },
  { id: 'A1', label: '[ A1 ]', kind: 'ac1_2' },
  { id: 'A2', label: '[ A2 ]', kind: 'ac1_2' },
  { id: 'A3', label: '[ A3 ]', kind: 'ac1_2' },
  { id: 'B1', label: '[ B1 ]', kind: 'ac3' },
  { id: 'B2', label: '[ B2 ]', kind: 'ac3' },
  { id: 'B3', label: '[ B3 ]', kind: 'ac3' },
  { id: 'B4', label: 'YOUR COACH • B4 (Berth 31)', kind: 'ac3', isUserCoach: true },
  { id: 'B5', label: '[ B5 ]', kind: 'ac3' },
  { id: 'B6', label: '[ B6 ]', kind: 'ac3' },
];

export const SURAT_ECATERING_MEALS: CateringMealOption[] = [
  {
    id: 'food_1',
    name: 'Surati Special Thali',
    price: 195,
    rating: 4.8,
    vendor: 'Surat Local Kitchen',
    description: 'Rotli, Paneer Sabzi, Dal Fry, Jeera Rice, Khaman Dhokla & Gulab Jamun.',
    isVeg: true,
  },
  {
    id: 'food_2',
    name: 'Premium Paneer Biryani Combo',
    price: 170,
    rating: 4.7,
    vendor: 'Bharat Rail Express',
    description: 'Fragrant Basmati Rice with spiced Paneer, Boondi Raita & Fresh Salad.',
    isVeg: true,
  },
  {
    id: 'food_3',
    name: 'Traditional Surat Locho & Chai',
    price: 95,
    rating: 4.9,
    vendor: 'Surat Heritage',
    description: 'Steaming butter Locho with green chutney, sev & two kulhad Masala Chai.',
    isVeg: true,
  },
];

/**
 * Generates an RFC 5545 .ics calendar boarding pass for offline smartphone calendars.
 */
export function buildBoardingPassIcs(details: PnrCommandDetails): string {
  const uid = `bharat-rail-pnr-${details.rawPnr}@bharatrail.in`;
  const summary = `Train ${details.trainNumber} ${details.trainName} (${details.fromCode} to ${details.toCode})`;
  const description = [
    `PNR: ${details.formattedPnr} (${details.status})`,
    `Passenger: ${details.passengerName}`,
    `Coach: ${details.coach} | Berth: ${details.berth} (${details.berthType})`,
    `Next Halt: ${details.nextHalt} at ${details.nextHaltEta} (${details.platform})`,
    `Offline Boarding Pass verified by Bharat Rail.`,
  ].join('\\n');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Bharat Rail//Smart PNR Command Center//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    'DTSTAMP:20261216T083000Z',
    'DTSTART;TZID=Asia/Kolkata:20261216T145400',
    'DTEND;TZID=Asia/Kolkata:20261216T185500',
    `SUMMARY:${summary}`,
    `LOCATION:${details.nextHalt} - ${details.platform}`,
    `DESCRIPTION:${description}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}
