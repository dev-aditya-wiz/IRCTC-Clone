import {
  Station,
  Train,
  Passenger,
  BerthSeat,
  CoachVacancy,
  ConnectingRoute,
  PNRInfo,
  ECateringItem,
  LoungeService,
} from './types';

export const STATIONS: Station[] = [
  { code: 'NDLS', name: 'New Delhi Railway Station', city: 'New Delhi', state: 'Delhi' },
  { code: 'MMCT', name: 'Mumbai Central', city: 'Mumbai', state: 'Maharashtra' },
  { code: 'ADI', name: 'Ahmedabad Junction', city: 'Ahmedabad', state: 'Gujarat' },
  { code: 'BRC', name: 'Vadodara Junction', city: 'Vadodara', state: 'Gujarat' },
  { code: 'AGC', name: 'Agra Cantt', city: 'Agra', state: 'Uttar Pradesh' },
  { code: 'ST', name: 'Surat', city: 'Surat', state: 'Gujarat' },
  { code: 'KOTA', name: 'Kota Junction', city: 'Kota', state: 'Rajasthan' },
  { code: 'RTM', name: 'Ratlam Junction', city: 'Ratlam', state: 'Madhya Pradesh' },
];

export const MOCK_TRAINS: Train[] = [
  {
    id: 't_12952',
    number: '12952',
    name: 'MUMBAI RAJDHANI',
    type: 'Superfast Express',
    typeTag: 'RAJDHANI',
    runsOn: 'Runs Daily',
    departureStationCode: 'NDLS',
    departureStationName: 'New Delhi',
    departureTime: '16:55',
    arrivalStationCode: 'MMCT',
    arrivalStationName: 'Mumbai Central',
    arrivalTime: '08:35',
    arrivalTimeNote: '+1 Day',
    duration: '15h 40m',
    stopsCount: 3,
    rating: 4.9,
    reviewsCount: 12410,
    amenities: ['Free Cancellation available', 'Pantry Car', 'E-Catering', 'Free Wi-Fi', 'Bio-Toilets'],
    classes: [
      { code: '3A', name: 'AC 3 Tier', status: 'AVL', count: 42, price: 2150, confirmProbability: 98 },
      { code: '2A', name: 'AC 2 Tier', status: 'RAC', count: 8, price: 3040, confirmProbability: 92 },
      { code: '1A', name: 'AC First Class', status: 'WL', count: 4, price: 4250, confirmProbability: 84 },
    ],
  },
  {
    id: 't_22436',
    number: '22436',
    name: 'VANDE BHARAT EXP',
    type: 'Vande Bharat Express',
    typeTag: 'VANDE BHARAT',
    runsOn: 'Except Wednesday',
    departureStationCode: 'NDLS',
    departureStationName: 'New Delhi',
    departureTime: '16:55',
    arrivalStationCode: 'MMCT',
    arrivalStationName: 'Mumbai Central',
    arrivalTime: '08:35',
    arrivalTimeNote: '',
    duration: '15h 40m',
    stopsCount: 0,
    rating: 4.9,
    reviewsCount: 8230,
    amenities: ['Onboard Catering', 'High-Speed', 'Executive Comfort', 'Free Wi-Fi'],
    classes: [
      { code: '3A', name: 'AC 3 Tier', status: 'AVL', count: 42, price: 2150, confirmProbability: 98 },
      { code: '2A', name: 'AC 2 Tier', status: 'RAC', count: 8, price: 3040, confirmProbability: 92 },
      { code: '1A', name: 'AC First Class', status: 'WL', count: 4, price: 4250, confirmProbability: 84 },
    ],
  },
  {
    id: 't_12002',
    number: '12002',
    name: 'SHATABDI EXPRESS',
    type: 'Shatabdi Express',
    typeTag: 'SHATABDI',
    runsOn: 'Runs Daily',
    departureStationCode: 'NDLS',
    departureStationName: 'New Delhi',
    departureTime: '06:00',
    arrivalStationCode: 'AGC',
    arrivalStationName: 'Agra Cantt',
    arrivalTime: '07:45',
    duration: '1h 45m',
    stopsCount: 1,
    rating: 4.8,
    reviewsCount: 5400,
    amenities: ['Executive Seating', 'Breakfast Included', 'Wi-Fi'],
    classes: [
      { code: 'CC', name: 'AC Chair Car', status: 'AVL', count: 56, price: 750, confirmProbability: 99 },
      { code: 'EC', name: 'Executive Chair', status: 'AVL', count: 12, price: 1450, confirmProbability: 95 },
    ],
  },
  {
    id: 't_12954',
    number: '12954',
    name: 'AUGUST KRANTI RAJDHANI',
    type: 'Superfast Express',
    typeTag: 'RAJDHANI',
    runsOn: 'Runs Daily',
    departureStationCode: 'NDLS',
    departureStationName: 'New Delhi',
    departureTime: '17:15',
    arrivalStationCode: 'MMCT',
    arrivalStationName: 'Mumbai Central',
    arrivalTime: '09:55',
    arrivalTimeNote: '+1 Day',
    duration: '16h 40m',
    stopsCount: 6,
    rating: 4.7,
    reviewsCount: 9100,
    amenities: ['Pantry Car', 'E-Catering', 'Free Wi-Fi'],
    classes: [
      { code: '3A', name: 'AC 3 Tier', status: 'AVL', count: 15, price: 2100, confirmProbability: 95 },
      { code: '2A', name: 'AC 2 Tier', status: 'RAC', count: 4, price: 2980, confirmProbability: 88 },
      { code: '1A', name: 'AC First Class', status: 'WL', count: 6, price: 4180, confirmProbability: 75 },
    ],
  },
  {
    id: 't_20902',
    number: '20902',
    name: 'TEJAS SHATABDI EXP',
    type: 'Shatabdi Express',
    typeTag: 'SHATABDI',
    runsOn: 'Runs Daily',
    departureStationCode: 'NDLS',
    departureStationName: 'New Delhi',
    departureTime: '06:15',
    arrivalStationCode: 'MMCT',
    arrivalStationName: 'Mumbai Central',
    arrivalTime: '22:45',
    arrivalTimeNote: '',
    duration: '16h 30m',
    stopsCount: 4,
    rating: 4.8,
    reviewsCount: 6840,
    amenities: ['Executive Seating', 'Onboard Catering', 'Free Wi-Fi', 'Bio-Toilets'],
    classes: [
      { code: 'CC', name: 'AC Chair Car', status: 'AVL', count: 34, price: 2180, confirmProbability: 97 },
      { code: 'EC', name: 'Executive Chair', status: 'AVL', count: 9, price: 3690, confirmProbability: 94 },
      { code: '3A', name: 'AC 3 Tier', status: 'RAC', count: 5, price: 2320, confirmProbability: 89 },
    ],
  },
  {
    id: 't_22210',
    number: '22210',
    name: 'MUMBAI DURONTO EXP',
    type: 'Duronto Express',
    typeTag: 'DURONTO',
    runsOn: 'Tue, Sat',
    departureStationCode: 'NDLS',
    departureStationName: 'New Delhi',
    departureTime: '22:10',
    arrivalStationCode: 'MMCT',
    arrivalStationName: 'Mumbai Central',
    arrivalTime: '15:55',
    arrivalTimeNote: '+1 Day',
    duration: '17h 45m',
    stopsCount: 2,
    rating: 4.6,
    reviewsCount: 4920,
    amenities: ['Non-Stop Run', 'Pantry Car', 'Linen Included', 'Bio-Toilets'],
    classes: [
      { code: '3A', name: 'AC 3 Tier', status: 'AVL', count: 19, price: 2240, confirmProbability: 93 },
      { code: '2A', name: 'AC 2 Tier', status: 'AVL', count: 7, price: 3180, confirmProbability: 91 },
      { code: '1A', name: 'AC First Class', status: 'WL', count: 3, price: 4410, confirmProbability: 82 },
    ],
  },
  {
    id: 't_12926',
    number: '12926',
    name: 'PASCHIM SUPERFAST EXP',
    type: 'Mail / Express',
    typeTag: 'EXPRESS',
    runsOn: 'Runs Daily',
    departureStationCode: 'NDLS',
    departureStationName: 'New Delhi',
    departureTime: '16:35',
    arrivalStationCode: 'MMCT',
    arrivalStationName: 'Mumbai Central',
    arrivalTime: '14:40',
    arrivalTimeNote: '+1 Day',
    duration: '22h 05m',
    stopsCount: 14,
    rating: 4.4,
    reviewsCount: 7310,
    amenities: ['Pantry Car', 'E-Catering', 'Bio-Toilets'],
    classes: [
      { code: 'SL', name: 'Sleeper Class', status: 'WL', count: 18, price: 620, confirmProbability: 68 },
      { code: '3A', name: 'AC 3 Tier', status: 'RAC', count: 11, price: 1640, confirmProbability: 85 },
      { code: '2A', name: 'AC 2 Tier', status: 'AVL', count: 6, price: 2380, confirmProbability: 92 },
    ],
  },
];

export const SAVED_PASSENGERS: Passenger[] = [
  {
    id: 'p1',
    name: 'Rohan Kapoor',
    age: 32,
    gender: 'M',
    relation: 'Self',
    berthPreference: 'Lower Berth (LB)',
    tags: ['Priority Seat'],
    selected: true,
  },
  {
    id: 'p2',
    name: 'Ananya Kapoor',
    age: 29,
    gender: 'F',
    relation: 'Wife',
    berthPreference: 'Side Lower (SL)',
    tags: ['Window Pref'],
    selected: true,
  },
  {
    id: 'p3',
    name: 'Suresh Kapoor',
    age: 61,
    gender: 'M',
    relation: 'Senior',
    berthPreference: 'Lower Berth (LB)',
    selected: false,
  },
  {
    id: 'p4',
    name: 'Meena Kapoor',
    age: 58,
    gender: 'F',
    relation: 'Senior',
    berthPreference: 'Lower Berth (LB)',
    selected: false,
  },
];

export const COACH_VACANCIES: CoachVacancy[] = [
  { coachId: 'B1', vacantCount: 4, totalBerths: 72 },
  { coachId: 'B2', vacantCount: 6, totalBerths: 72 },
  { coachId: 'B3', vacantCount: 3, totalBerths: 72 },
  { coachId: 'B4', vacantCount: 8, totalBerths: 72 },
  { coachId: 'B5', vacantCount: 5, totalBerths: 72 },
  { coachId: 'B6', vacantCount: 2, totalBerths: 72 },
  { coachId: 'B7', vacantCount: 0, totalBerths: 72 },
  { coachId: 'B8', vacantCount: 0, totalBerths: 72 },
];

export function generateCoachB4Berths(): BerthSeat[] {
  const berths: BerthSeat[] = [];
  const vacantBerthIds = [19, 20, 24, 30, 41, 47, 54, 60];
  const partialBerthIds = [5, 14, 18, 22, 27, 33, 40, 42, 48, 56, 63, 65, 70, 72];

  for (let i = 1; i <= 72; i++) {
    let type: 'LB' | 'MB' | 'UB' | 'SL' | 'SU' = 'LB';
    let typeFull = 'Lower Berth (LB)';
    const rem = i % 8;
    if (rem === 1 || rem === 4) {
      type = 'LB';
      typeFull = 'Lower Berth (LB)';
    } else if (rem === 2 || rem === 5) {
      type = 'MB';
      typeFull = 'Middle Berth (MB)';
    } else if (rem === 3 || rem === 6) {
      type = 'UB';
      typeFull = 'Upper Berth (UB)';
    } else if (rem === 7) {
      type = 'SL';
      typeFull = 'Side Lower (SL)';
    } else if (rem === 0) {
      type = 'SU';
      typeFull = 'Side Upper (SU)';
    }

    let status: 'vacant' | 'partial' | 'occupied' | 'selected' = 'occupied';
    let vacantRoute: string | undefined = undefined;
    let price: number | undefined = undefined;

    if (vacantBerthIds.includes(i)) {
      status = 'vacant';
      vacantRoute = 'Vadodara (BRC) → Mumbai Central (MMCT)';
      price = 1140;
    } else if (partialBerthIds.includes(i)) {
      status = 'partial';
      vacantRoute = 'NDLS → Vadodara (BRC)';
      price = 980;
    }

    if (i === 19) {
      status = 'selected';
    }

    berths.push({
      berthNumber: i,
      type,
      typeFull,
      status,
      vacantRoute,
      price,
    });
  }
  return berths;
}

export const CONNECTING_ROUTES_DATA: ConnectingRoute[] = [
  {
    id: 'route_1',
    hubStationCode: 'AGC',
    hubStationName: 'Agra Cantt',
    totalDuration: '16h 15m',
    totalDistance: '1,375 km',
    bufferDuration: '1h 15m',
    bufferStationName: 'Agra Cantt (AGC)',
    bufferPlatform: 'PF 2 to PF 3',
    historicalOnTime: 96,
    isRecommended: true,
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
    id: 'route_2',
    hubStationCode: 'KOTA',
    hubStationName: 'Kota Jn (WCR)',
    totalDuration: '17h 40m',
    totalDistance: '1,390 km',
    bufferDuration: '1h 30m',
    bufferStationName: 'Kota Junction',
    bufferPlatform: 'PF 1 to PF 2',
    historicalOnTime: 94,
    leg1: {
      trainNumber: '20902',
      trainName: 'Vande Bharat Express',
      fromStation: 'NDLS',
      fromStationName: 'New Delhi',
      toStation: 'KOTA',
      toStationName: 'Kota Jn',
      departureTime: '06:15 AM',
      arrivalTime: '11:10 AM',
      duration: '4h 55m',
      classCode: 'CC',
      className: 'AC Chair Car',
      status: 'Confirmed',
      availableBerths: 21,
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
      arrivalTime: '05:55 AM',
      duration: '17h 15m',
      classCode: '3A',
      className: 'AC 3 Tier',
      status: 'Confirmed',
      availableBerths: 21,
      fare: 1520,
    },
    totalFare: 2640,
  },
  {
    id: 'route_3',
    hubStationCode: 'VGLJ',
    hubStationName: 'Jhansi (VGLJ)',
    totalDuration: '18h 10m',
    totalDistance: '1,420 km',
    bufferDuration: '2h 00m',
    bufferStationName: 'Jhansi Station',
    bufferPlatform: 'PF 3 to PF 1',
    historicalOnTime: 91,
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
      className: 'AC Chair Car',
      status: 'Confirmed',
      availableBerths: 9,
      fare: 960,
    },
    leg2: {
      trainNumber: '12954',
      trainName: 'Rajdhani Express',
      fromStation: 'VGLJ',
      fromStationName: 'Jhansi',
      toStation: 'MMCT',
      toStationName: 'Mumbai Central',
      departureTime: '12:45 PM',
      arrivalTime: '08:10 AM',
      duration: '19h 25m',
      classCode: '3A',
      className: 'AC 3 Tier',
      status: 'Confirmed',
      availableBerths: 9,
      fare: 1750,
    },
    totalFare: 2710,
  },
];

export const MOCK_PNR_INFO: PNRInfo = {
  pnr: '482-9104821',
  status: 'CONFIRMED',
  trainNumber: '12952',
  trainName: 'Mumbai Rajdhani Express',
  fromStationCode: 'NDLS',
  fromStationName: 'New Delhi NDLS',
  toStationCode: 'MMCT',
  toStationName: 'Mumbai Central MMCT',
  departureTime: '16:55',
  arrivalTime: '08:35',
  coach: 'B4',
  berth: '31',
  berthType: 'Side Lower',
  tier: '3AC Economy Tier',
  platform: 'Platform 4',
  currentStation: 'Near Bharuch Jn',
  currentSpeed: '114 km/h',
  nextHalt: 'Surat (ST)',
  etaNextHalt: '14:54',
  haltDuration: '5 mins stop',
  runningStatus: 'On Time',
  passengerName: 'Rohan Sharma',
};

export const CATERING_ITEMS: ECateringItem[] = [
  {
    id: 'food_1',
    name: 'Surati Special Thali',
    price: 195,
    rating: 4.8,
    vendor: 'Surat Local Kitchen',
    description: 'Fresh Gujarati Rotli, Paneer Sabzi, Dal Fry, Jeera Rice, Khaman Dhokla & Gulab Jamun.',
    image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=400&q=80',
    isPopular: true,
  },
  {
    id: 'food_2',
    name: 'Premium Paneer Biryani Combo',
    price: 170,
    rating: 4.7,
    vendor: 'Bharat Rail Express',
    description: 'Fragrant Basmati Rice cooked with spiced Paneer cubes, Served with Boondi Raita & Salad.',
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=400&q=80',
    isPopular: true,
  },
  {
    id: 'food_3',
    name: 'Traditional Surat Locho & Chai',
    price: 95,
    rating: 4.9,
    vendor: 'Surat Heritage',
    description: 'Steaming hot butter Locho topped with green chutney, sev, and a kulhad of Masala Tea.',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=400&q=80',
  },
];

export const LOUNGE_SERVICES: LoungeService[] = [
  {
    id: 'lou_1',
    title: 'Executive Lounge Access',
    subtitle: 'Platform 1 & 16',
    location: 'New Delhi NDLS Station',
    price: 299,
    priceUnit: 'for 2 hrs',
    tag: 'MOST POPULAR',
    features: [
      'High-Speed Wi-Fi',
      'Hot Buffet & Refreshments',
      'Shower & Washroom Access',
      'Recliner & AC Seating',
    ],
  },
  {
    id: 'lou_2',
    title: 'AC Retiring Room Suite',
    subtitle: 'Concourse 1st Floor',
    location: 'New Delhi NDLS Station',
    price: 1200,
    priceUnit: 'for 12 hrs',
    tag: 'PREMIUM COMFORT',
    features: [
      'Private Bed & Fresh Linens',
      'Attached Bath & Toiletries',
      'LED TV & Study Desk',
      'Room Service & AC',
    ],
  },
  {
    id: 'lou_3',
    title: 'Digital Cloakroom & E-Wheelchair Assist',
    subtitle: 'All Platforms',
    location: 'New Delhi NDLS Station',
    price: 50,
    priceUnit: 'for 12 hrs',
    tag: 'TRANSIT ASSISTANCE',
    features: [
      'Smart RFID Digital Lockers',
      'Verified Luggage Storage',
      'Pre-booked E-Wheelchair',
      'Dedicated Porter Assist',
    ],
  },
];
