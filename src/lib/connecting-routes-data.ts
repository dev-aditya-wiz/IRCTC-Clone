import type { ConnectingRoute } from './types';

export interface RouteMapPoint {
  code: string;
  name: string;
  shortLabel: string;
  x: number;
  y: number;
}

export interface ConnectingRoutePlan extends ConnectingRoute {
  leg1DistanceKm: number;
  leg2DistanceKm: number;
  bufferMinutes: number;
  bufferLabelShort: string;
  alternateLabel: string;
  alternateTrainsSummary: string;
  seatsLeft: number;
  amenities: string[];
  amenitiesHeadline: string;
  hubLandmark: string;
  hubPoint: RouteMapPoint;
  leg1LabelPos: { x: number; y: number };
  leg2LabelPos: { x: number; y: number };
}

export interface ConnectingRoutesApiResponse {
  from: string;
  to: string;
  date: string;
  bufferWindowMinutes: {
    min: number;
    max: number;
  };
  source: 'postgres-stops' | 'postgres-routes' | 'mock-fallback';
  totalCount: number;
  routes: ConnectingRoutePlan[];
}

export const ORIGIN_POINT: RouteMapPoint = {
  code: 'NDLS',
  name: 'New Delhi (NDLS)',
  shortLabel: 'New Delhi',
  x: 342,
  y: 52,
};

export const DESTINATION_POINT: RouteMapPoint = {
  code: 'MMCT',
  name: 'Mumbai Central (MMCT)',
  shortLabel: 'Mumbai Central',
  x: 184,
  y: 266,
};

export const CONNECTING_ROUTES_PLAN: ConnectingRoutePlan[] = [
  {
    id: 'route_agc_1',
    hubStationCode: 'AGC',
    hubStationName: 'Agra Cantt',
    totalDuration: '16h 15m',
    totalDistance: '1,375 km',
    bufferDuration: '1h 15m',
    bufferMinutes: 75,
    bufferStationName: 'Agra Cantt (AGC)',
    bufferPlatform: 'PF 2 to PF 3',
    bufferLabelShort: 'Same Platform (PF 2/3)',
    historicalOnTime: 96,
    isRecommended: true,
    alternateLabel: 'Via Agra Cantt (AGC)',
    alternateTrainsSummary: 'Vande Bharat + Mumbai Rajdhani',
    seatsLeft: 18,
    leg1DistanceKm: 195,
    leg2DistanceKm: 1180,
    hubLandmark: 'Taj Corridor',
    hubPoint: {
      code: 'AGC',
      name: 'Agra Cantt (AGC)',
      shortLabel: 'Agra Cantt',
      x: 374,
      y: 110,
    },
    leg1LabelPos: { x: 422, y: 80 },
    leg2LabelPos: { x: 355, y: 204 },
    amenitiesHeadline: 'Station Amenities at AGC (Agra Cantt)',
    amenities: [
      'Executive Lounge',
      'Food Court',
      'Cloak Room',
      'Same-platform transfer helpdesk',
    ],
    leg1: {
      trainNumber: '22436',
      trainName: 'Vande Bharat Exp',
      fromStation: 'NDLS',
      fromStationName: 'New Delhi',
      toStation: 'AGC',
      toStationName: 'Agra Cantt',
      departureTime: '06:00 AM',
      arrivalTime: '07:45 AM',
      duration: '1h 45m',
      classCode: 'CC',
      className: 'AC Chair Car (CC)',
      status: 'Confirmed',
      availableBerths: 42,
      fare: 750,
    },
    leg2: {
      trainNumber: '12952',
      trainName: 'Mumbai Rajdhani',
      fromStation: 'AGC',
      fromStationName: 'Agra Cantt',
      toStation: 'MMCT',
      toStationName: 'Mumbai Central',
      departureTime: '09:00 AM',
      arrivalTime: '22:15 PM',
      duration: '13h 15m',
      classCode: '3A',
      className: 'AC 3 Tier (3A)',
      status: 'Confirmed',
      availableBerths: 18,
      fare: 2140,
    },
    totalFare: 2890,
  },
  {
    id: 'route_kota_2',
    hubStationCode: 'KOTA',
    hubStationName: 'Kota Jn (WCR)',
    totalDuration: '17h 40m',
    totalDistance: '1,390 km',
    bufferDuration: '1h 30m',
    bufferMinutes: 90,
    bufferStationName: 'Kota Jn (KOTA)',
    bufferPlatform: 'PF 1 to PF 2',
    bufferLabelShort: 'Adjacent Platform (PF 1/2)',
    historicalOnTime: 94,
    isRecommended: false,
    alternateLabel: 'Via Kota Jn (WCR)',
    alternateTrainsSummary: 'Vande Bharat + Golden Temple Mail',
    seatsLeft: 21,
    leg1DistanceKm: 465,
    leg2DistanceKm: 925,
    hubLandmark: 'Chambal Bridge',
    hubPoint: {
      code: 'KOTA',
      name: 'Kota Jn (KOTA)',
      shortLabel: 'Kota Jn',
      x: 274,
      y: 146,
    },
    leg1LabelPos: { x: 244, y: 102 },
    leg2LabelPos: { x: 272, y: 218 },
    amenitiesHeadline: 'Station Amenities at KOTA (Kota Jn)',
    amenities: [
      'AC Waiting Hall',
      'Jan Ahaar Food Plaza',
      'Digital Cloak Room',
      'Battery Buggy Transfer',
    ],
    leg1: {
      trainNumber: '20902',
      trainName: 'Vande Bharat Exp',
      fromStation: 'NDLS',
      fromStationName: 'New Delhi',
      toStation: 'KOTA',
      toStationName: 'Kota Jn',
      departureTime: '06:15 AM',
      arrivalTime: '11:10 AM',
      duration: '4h 55m',
      classCode: 'CC',
      className: 'AC Chair Car (CC)',
      status: 'Confirmed',
      availableBerths: 29,
      fare: 1120,
    },
    leg2: {
      trainNumber: '12904',
      trainName: 'Golden Temple Mail',
      fromStation: 'KOTA',
      fromStationName: 'Kota Jn',
      toStation: 'MMCT',
      toStationName: 'Mumbai Central',
      departureTime: '12:40 PM',
      arrivalTime: '23:55 PM',
      duration: '11h 15m',
      classCode: '3A',
      className: 'AC 3 Tier (3A)',
      status: 'Confirmed',
      availableBerths: 21,
      fare: 1520,
    },
    totalFare: 2640,
  },
  {
    id: 'route_vglj_3',
    hubStationCode: 'VGLJ',
    hubStationName: 'Jhansi (VGLJ)',
    totalDuration: '18h 10m',
    totalDistance: '1,420 km',
    bufferDuration: '1h 45m',
    bufferMinutes: 105,
    bufferStationName: 'Jhansi (VGLJ)',
    bufferPlatform: 'PF 3 to PF 1',
    bufferLabelShort: 'Escalator Bridge (PF 3/1)',
    historicalOnTime: 91,
    isRecommended: false,
    alternateLabel: 'Via Jhansi (VGLJ)',
    alternateTrainsSummary: 'Shatabdi Exp + Rajdhani',
    seatsLeft: 9,
    leg1DistanceKm: 411,
    leg2DistanceKm: 1009,
    hubLandmark: 'Bundelkhand Hub',
    hubPoint: {
      code: 'VGLJ',
      name: 'Jhansi (VGLJ)',
      shortLabel: 'Jhansi',
      x: 388,
      y: 154,
    },
    leg1LabelPos: { x: 434, y: 104 },
    leg2LabelPos: { x: 344, y: 222 },
    amenitiesHeadline: 'Station Amenities at VGLJ (Jhansi)',
    amenities: [
      'IRCTC Executive Lounge',
      'Heritage Food Plaza',
      'Smart Cloak Room',
      'Dedicated Lift & Porter Desk',
    ],
    leg1: {
      trainNumber: '12002',
      trainName: 'Shatabdi Exp',
      fromStation: 'NDLS',
      fromStationName: 'New Delhi',
      toStation: 'VGLJ',
      toStationName: 'Jhansi',
      departureTime: '06:00 AM',
      arrivalTime: '10:45 AM',
      duration: '4h 45m',
      classCode: 'CC',
      className: 'AC Chair Car (CC)',
      status: 'Confirmed',
      availableBerths: 16,
      fare: 960,
    },
    leg2: {
      trainNumber: '12954',
      trainName: 'August Kranti Rajdhani',
      fromStation: 'VGLJ',
      fromStationName: 'Jhansi',
      toStation: 'MMCT',
      toStationName: 'Mumbai Central',
      departureTime: '12:30 PM',
      arrivalTime: '00:10 AM',
      duration: '11h 40m',
      classCode: '3A',
      className: 'AC 3 Tier (3A)',
      status: 'Confirmed',
      availableBerths: 9,
      fare: 1750,
    },
    totalFare: 2710,
  },
];

export const NEARBY_TERMINALS = [
  {
    code: 'NZM',
    name: 'Hazrat Nizamuddin (NZM)',
    distanceFromOrigin: '7 km from NDLS',
    status: '2 Direct Waitlist Options',
    note: 'Serves August Kranti & Golden Temple Mail',
  },
  {
    code: 'BDTS',
    name: 'Bandra Terminus (BDTS)',
    distanceFromOrigin: '11 km from MMCT',
    status: '14 Berths via Kota Hub',
    note: 'Western Railway alternate Mumbai arrival hub',
  },
  {
    code: 'MTJ',
    name: 'Mathura Junction (MTJ)',
    distanceFromOrigin: '54 km before AGC',
    status: 'High Transfer Frequency',
    note: 'Connects 18 daily trunk trains to Western corridor',
  },
];
