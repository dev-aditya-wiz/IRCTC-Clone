export type ThemeMode = 'light' | 'dark';

export interface Station {
  code: string;
  name: string;
  city: string;
  state: string;
}

export interface TrainClassAvailability {
  code: string; // 3A, 2A, 1A, SL, CC, EC
  name: string;
  status: 'AVL' | 'RAC' | 'WL';
  count: number;
  price: number;
  confirmProbability?: number; // e.g. 98
}

export interface Train {
  id: string;
  number: string;
  name: string;
  type: string; // Rajdhani, Vande Bharat, Shatabdi, Duronto, Express
  typeTag: string; // RAJDHANI, VANDE BHARAT, SHATABDI, DURONTO, EXPRESS
  runsOn: string; // e.g. "Runs Daily", "Except Wednesday"
  departureStationCode: string;
  departureStationName: string;
  departureTime: string;
  arrivalStationCode: string;
  arrivalStationName: string;
  arrivalTime: string;
  arrivalTimeNote?: string; // "+1 Day"
  duration: string;
  stopsCount: number;
  rating: number;
  reviewsCount: number;
  amenities: string[];
  classes: TrainClassAvailability[];
}

export interface DateMatrixDay {
  iso: string;
  label: string;
  status: 'AVL' | 'RAC' | 'WL';
  count: number;
  lowestFare: number;
}

export interface TrainSearchResponse {
  from: string;
  to: string;
  date: string;
  quota: string;
  trains: Train[];
  totalCount: number;
  fastestDuration: string | null;
  dateMatrix: DateMatrixDay[];
  source: 'postgres' | 'cache' | 'catalog';
}

export interface Passenger {
  id: string;
  name: string;
  age: number;
  gender: 'M' | 'F' | 'O';
  relation?: string;
  berthPreference: string; // Lower (LB), Side Lower (SL), Window Pref
  tags?: string[];
  selected?: boolean;
}

export interface BerthSeat {
  berthNumber: number;
  type: 'LB' | 'MB' | 'UB' | 'SL' | 'SU';
  typeFull: string;
  status: 'vacant' | 'partial' | 'occupied' | 'selected';
  vacantRoute?: string; // e.g. "BRC to MMCT"
  price?: number;
  assignedPassenger?: string;
}

export interface CoachVacancy {
  coachId: string; // B1, B2, B3, B4, B5, B6, B7, B8
  vacantCount: number;
  totalBerths: number;
}

export interface ConnectingLeg {
  trainNumber: string;
  trainName: string;
  fromStation: string;
  fromStationName: string;
  toStation: string;
  toStationName: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  classCode: string;
  className: string;
  status: string;
  availableBerths: number;
  fare: number;
}

export interface ConnectingRoute {
  id: string;
  hubStationCode: string;
  hubStationName: string;
  totalDuration: string;
  totalDistance: string;
  bufferDuration: string;
  bufferStationName: string;
  bufferPlatform: string;
  historicalOnTime: number;
  leg1: ConnectingLeg;
  leg2: ConnectingLeg;
  totalFare: number;
  isRecommended?: boolean;
}

export interface PNRInfo {
  pnr: string;
  status: 'CONFIRMED' | 'RAC' | 'WL';
  trainNumber: string;
  trainName: string;
  fromStationCode: string;
  fromStationName: string;
  toStationCode: string;
  toStationName: string;
  departureTime: string;
  arrivalTime: string;
  coach: string;
  berth: string;
  berthType: string;
  tier: string;
  platform: string;
  currentStation: string;
  currentSpeed: string;
  nextHalt: string;
  etaNextHalt: string;
  haltDuration: string;
  runningStatus: 'On Time' | 'Delayed';
  delayMinutes?: number;
  passengerName: string;
}

export interface ECateringItem {
  id: string;
  name: string;
  price: number;
  rating: number;
  vendor: string;
  description: string;
  image: string;
  isPopular?: boolean;
}

export interface LoungeService {
  id: string;
  title: string;
  subtitle: string;
  location: string;
  price: number;
  priceUnit: string;
  features: string[];
  tag?: string;
}
