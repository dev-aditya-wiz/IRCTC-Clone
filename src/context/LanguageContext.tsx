'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type LanguageCode = 'en' | 'hi' | 'gu';

export interface LanguageOption {
  code: LanguageCode;
  shortLabel: string;
  nativeLabel: string;
}

export const LANGUAGE_OPTIONS: ReadonlyArray<LanguageOption> = [
  { code: 'en', shortLabel: 'EN', nativeLabel: 'English' },
  { code: 'hi', shortLabel: 'हिन्दी', nativeLabel: 'हिन्दी (Hindi)' },
  { code: 'gu', shortLabel: 'ગુજરાતી', nativeLabel: 'ગુજરાતી (Gujarati)' },
];

export interface TranslationDictionary {
  // Navbar
  trains: string;
  pnrStatus: string;
  liveTrack: string;
  myTrips: string;
  connecting: string;
  meals: string;
  mobilePwa: string;
  quickFind: string;
  support: string;
  login: string;
  // Hero
  heroEyebrow: string;
  heroTitleLine1: string;
  heroTitleLine2: string;
  heroSubtitle: string;
  // Primary Search Bar
  tabBookTrains: string;
  tabPnrStatus: string;
  tabTrainSchedule: string;
  fromLabel: string;
  toLabel: string;
  dateLabel: string;
  classLabel: string;
  quotaLabel: string;
  searchTrainsCta: string;
  popularRoutes: string;
  pnrNumberLabel: string;
  openPnrCommand: string;
  trainNumberOrName: string;
  viewSchedule: string;
  zeroAddonsNote: string;
  generalLabel: string;
  tatkalLabel: string;
  generalOrTatkal: string;
  tatkalLockNote: string;
  // Services Showcase
  railUtilities: string;
  quickServices: string;
  quickServicesSub: string;
  // Search SBB Upgrades
  searchOnTime: string;
  searchComfortLabel: string;
  filterPowerSockets: string;
  filterPantryCatering: string;
  filterHighPunctuality: string;
  filterDirectFastest: string;
  occupancyLow: string;
  occupancyModerate: string;
  occupancyHigh: string;
  // Booking Master List & Guest Preview
  guestPreviewBadge: string;
  masterListLabel: string;
  addFamilyPair: string;
  // SID Platform Display Mode
  platformDisplayMode: string;
  sidBoardBadge: string;
  sidEtaCountdown: string;
  sidPlatformLabel: string;
  sidCoachEscalator: string;
  sidSimulateDelay: string;
  sidResetOnTime: string;
  sidDisruptionTitle: string;
  sidDisruptionNote: string;
  sidViewConnections: string;
  sidOnTimeProtected: string;
  // Home Resume / Quick-Jump Strip
  resumeActivePnr: string;
  openLiveBoard: string;
  reverseReturnJourney: string;
  tatkalWindowLabel: string;
}

export const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
  en: {
    trains: 'Trains',
    pnrStatus: 'PNR Status',
    liveTrack: 'Live Track',
    myTrips: 'My Trips',
    connecting: 'Connecting',
    meals: 'Meals',
    mobilePwa: 'Mobile PWA',
    quickFind: 'Quick Find',
    support: 'Support',
    login: 'Login',
    heroEyebrow: "India's National Railways · Next-Gen Travel",
    heroTitleLine1: 'Journey Across India,',
    heroTitleLine2: 'Reimagined.',
    heroSubtitle:
      'Seamless booking, real-time live tracking, and premium Vande Bharat travel at your fingertips.',
    tabBookTrains: 'Book Trains',
    tabPnrStatus: 'PNR Status',
    tabTrainSchedule: 'Train Schedule',
    fromLabel: 'From',
    toLabel: 'To',
    dateLabel: 'Date',
    classLabel: 'Class',
    quotaLabel: 'Quota',
    searchTrainsCta: 'Search Trains',
    popularRoutes: 'Popular Routes:',
    pnrNumberLabel: '10-Digit PNR Number',
    openPnrCommand: 'Open PNR Command',
    trainNumberOrName: 'Train Number or Name',
    viewSchedule: 'View Schedule',
    zeroAddonsNote: 'Zero Pre-Checked Add-ons · Tatkal 10:00 AM',
    generalLabel: 'General',
    tatkalLabel: 'Tatkal',
    generalOrTatkal: 'General / Tatkal',
    tatkalLockNote: '10:00 AM AC Lock',
    railUtilities: 'Rail Utilities',
    quickServices: 'Quick Services',
    quickServicesSub: 'Essential utilities for your rail journey',
    searchOnTime: 'On-Time',
    searchComfortLabel: 'Onboard Comfort:',
    filterPowerSockets: 'Power Sockets',
    filterPantryCatering: 'Pantry / E-Catering',
    filterHighPunctuality: 'High Punctuality >90%',
    filterDirectFastest: 'Direct / Fastest',
    occupancyLow: 'Low',
    occupancyModerate: 'Moderate',
    occupancyHigh: 'High',
    guestPreviewBadge: 'Guest Preview Ready · Zero Login Wall',
    masterListLabel: '1-Tap Saved Master List:',
    addFamilyPair: 'Add Family Pair',
    platformDisplayMode: 'Platform Display Mode',
    sidBoardBadge: 'SMART INFORMATION DISPLAY',
    sidEtaCountdown: 'ETA Countdown',
    sidPlatformLabel: 'Platform',
    sidCoachEscalator: 'Coach B4 → 35m to Escalator',
    sidSimulateDelay: 'Simulate +18m Delay',
    sidResetOnTime: 'Reset On-Time',
    sidDisruptionTitle: 'Smart Disruption & Next-Best-Connection',
    sidDisruptionNote:
      'Train running 18 mins behind schedule. Protected onward connection available via Vadodara / Surat.',
    sidViewConnections: 'View Next-Best Connection',
    sidOnTimeProtected: 'On Time · All Connections Protected',
    resumeActivePnr: 'Active PNR',
    openLiveBoard: 'Live Coach & Platform',
    reverseReturnJourney: 'Reverse Return Journey',
    tatkalWindowLabel: 'Tatkal Window',
  },
  hi: {
    trains: 'ट्रेनें',
    pnrStatus: 'PNR स्थिति',
    liveTrack: 'लाइव ट्रैक',
    myTrips: 'मेरी यात्राएं',
    connecting: 'कनेक्टिंग',
    meals: 'भोजन',
    mobilePwa: 'मोबाइल ऐप',
    quickFind: 'त्वरित खोज',
    support: 'सहायता',
    login: 'लॉगिन',
    heroEyebrow: 'भारतीय राष्ट्रीय रेल · अगली पीढ़ी की यात्रा',
    heroTitleLine1: 'भारत की रेल यात्रा,',
    heroTitleLine2: 'नए अंदाज़ में।',
    heroSubtitle:
      'सरल टिकट बुकिंग, रियल-टाइम लाइव ट्रैकिंग और प्रीमियम वंदे भारत यात्रा अब आपकी उंगलियों पर।',
    tabBookTrains: 'ट्रेन बुक करें',
    tabPnrStatus: 'PNR स्थिति',
    tabTrainSchedule: 'ट्रेन समय सारणी',
    fromLabel: 'कहाँ से',
    toLabel: 'कहाँ तक',
    dateLabel: 'तारीख',
    classLabel: 'श्रेणी',
    quotaLabel: 'कोटा',
    searchTrainsCta: 'ट्रेन खोजें',
    popularRoutes: 'लोकप्रिय मार्ग:',
    pnrNumberLabel: '10-अंकीय PNR नंबर',
    openPnrCommand: 'PNR कमांड खोलें',
    trainNumberOrName: 'ट्रेन नंबर या नाम',
    viewSchedule: 'समय सारणी देखें',
    zeroAddonsNote: 'कोई पूर्व-चयनित ऐड-ऑन नहीं · तत्काल 10:00 AM',
    generalLabel: 'सामान्य',
    tatkalLabel: 'तत्काल',
    generalOrTatkal: 'सामान्य / तत्काल',
    tatkalLockNote: '10:00 AM AC लॉक',
    railUtilities: 'रेल सेवाएं',
    quickServices: 'त्वरित सेवाएं',
    quickServicesSub: 'आपकी रेल यात्रा के लिए आवश्यक डिजिटल सुविधाएं',
    searchOnTime: 'समय पर',
    searchComfortLabel: 'ऑनबोर्ड सुविधाएं:',
    filterPowerSockets: 'पावर सॉकेट',
    filterPantryCatering: 'पेंट्री / ई-कैटरिंग',
    filterHighPunctuality: 'उच्च समयपालन >90%',
    filterDirectFastest: 'डायरेक्ट / सबसे तेज़',
    occupancyLow: 'कम भीड़',
    occupancyModerate: 'मध्यम',
    occupancyHigh: 'अधिक भीड़',
    guestPreviewBadge: 'गेस्ट प्रीव्यू उपलब्ध · बिना लॉगिन बाधा',
    masterListLabel: '1-टैप सेव्ड मास्टर लिस्ट:',
    addFamilyPair: 'फैमिली पेयर जोड़ें',
    platformDisplayMode: 'प्लेटफॉर्म डिस्प्ले मोड',
    sidBoardBadge: 'स्मार्ट स्टेशन डिस्प्ले',
    sidEtaCountdown: 'आगमन उलटी गिनती',
    sidPlatformLabel: 'प्लेटफॉर्म',
    sidCoachEscalator: 'कोच B4 → एस्केलेटर 35m',
    sidSimulateDelay: '+18m देरी टेस्ट करें',
    sidResetOnTime: 'समय पर रीसेट करें',
    sidDisruptionTitle: 'स्मार्ट व्यवधान और अगला श्रेष्ठ कनेक्शन',
    sidDisruptionNote:
      'ट्रेन 18 मिनट देरी से चल रही है। वडोदरा / सूरत से सुरक्षित अगली कनेक्टिंग ट्रेन उपलब्ध है।',
    sidViewConnections: 'अगला कनेक्शन देखें',
    sidOnTimeProtected: 'समय पर · सभी कनेक्शन सुरक्षित',
    resumeActivePnr: 'सक्रिय PNR',
    openLiveBoard: 'लाइव कोच व प्लेटफॉर्म',
    reverseReturnJourney: 'रिटर्न यात्रा भरें',
    tatkalWindowLabel: 'तत्काल विंडो',
  },
  gu: {
    trains: 'ટ્રેનો',
    pnrStatus: 'PNR સ્થિતિ',
    liveTrack: 'લાઇવ ટ્રેક',
    myTrips: 'મારી યાત્રાઓ',
    connecting: 'કનેક્ટિંગ',
    meals: 'ભોજન',
    mobilePwa: 'મોબાઇલ એપ',
    quickFind: 'ઝડપી શોધ',
    support: 'મદદ',
    login: 'લૉગિન',
    heroEyebrow: 'ભારતીય રાષ્ટ્રીય રેલવે · નેક્સ્ટ-જેન મુસાફરી',
    heroTitleLine1: 'ભારતની રેલ યાત્રા,',
    heroTitleLine2: 'નવા સ્વરૂપે.',
    heroSubtitle:
      'સરળ ટિકિટ બુકિંગ, રિયલ-ટાઇમ લાઇવ ટ્રેકિંગ અને પ્રીમિયમ વંદે ભારત મુસાફરી હવે તમારી આંગળીના ટેરવે.',
    tabBookTrains: 'ટ્રેન બુક કરો',
    tabPnrStatus: 'PNR સ્થિતિ',
    tabTrainSchedule: 'ટ્રેન સમયપત્રક',
    fromLabel: 'ક્યાંથી',
    toLabel: 'ક્યાં સુધી',
    dateLabel: 'તારીખ',
    classLabel: 'વર્ગ',
    quotaLabel: 'ક્વોટા',
    searchTrainsCta: 'ટ્રેનો શોધો',
    popularRoutes: 'લોકપ્રિય રૂટ:',
    pnrNumberLabel: '10-અંકનો PNR નંબર',
    openPnrCommand: 'PNR કમાન્ડ ખોલો',
    trainNumberOrName: 'ટ્રેન નંબર અથવા નામ',
    viewSchedule: 'સમયપત્રક જુઓ',
    zeroAddonsNote: 'કોઈ પૂર્વ-પસંદિત એડ-ઓન નહીં · તત્કાલ 10:00 AM',
    generalLabel: 'સામાન્ય',
    tatkalLabel: 'તત્કાલ',
    generalOrTatkal: 'સામાન્ય / તત્કાલ',
    tatkalLockNote: '10:00 AM AC લોક',
    railUtilities: 'રેલવે સેવાઓ',
    quickServices: 'ઝડપી સેવાઓ',
    quickServicesSub: 'તમારી રેલ મુસાફરી માટે આવશ્યક ડિજિટલ સુવિધાઓ',
    searchOnTime: 'સમયસર',
    searchComfortLabel: 'ઓનબોર્ડ સુવિધાઓ:',
    filterPowerSockets: 'પાવર સૉકેટ',
    filterPantryCatering: 'પેન્ટ્રી / ઈ-કેટરિંગ',
    filterHighPunctuality: 'ઉચ્ચ સમયપાલન >90%',
    filterDirectFastest: 'ડાયરેક્ટ / સૌથી ઝડપી',
    occupancyLow: 'ઓછી ભીડ',
    occupancyModerate: 'મધ્યમ',
    occupancyHigh: 'વધુ ભીડ',
    guestPreviewBadge: 'ગેસ્ટ પ્રિવ્યૂ તૈયાર · લૉગિન વિના',
    masterListLabel: '1-ટૅપ સેવ્ડ માસ્ટર લિસ્ટ:',
    addFamilyPair: 'ફેમિલી પેર ઉમેરો',
    platformDisplayMode: 'પ્લેટફોર્મ ડિસ્પ્લે મોડ',
    sidBoardBadge: 'સ્માર્ટ સ્ટેશન ડિસ્પ્લે',
    sidEtaCountdown: 'આગમન કાઉન્ટડાઉન',
    sidPlatformLabel: 'પ્લેટફોર્મ',
    sidCoachEscalator: 'કોચ B4 → એસ્કેલેટર 35m',
    sidSimulateDelay: '+18m વિલંબ ટેસ્ટ કરો',
    sidResetOnTime: 'સમયસર રીસેટ કરો',
    sidDisruptionTitle: 'સ્માર્ટ વિક્ષેપ અને શ્રેષ્ઠ કનેક્શન',
    sidDisruptionNote:
      'ટ્રેન 18 મિનિટ મોડી છે. વડોદરા / સુરત ખાતે સુરક્ષિત આગળની કનેક્ટિંગ ટ્રેન ઉપલબ્ધ છે.',
    sidViewConnections: 'શ્રેષ્ઠ કનેક્શન જુઓ',
    sidOnTimeProtected: 'સમયસર · બધા કનેક્શન સુરક્ષિત',
    resumeActivePnr: 'સક્રિય PNR',
    openLiveBoard: 'લાઇવ કોચ અને પ્લેટફોર્મ',
    reverseReturnJourney: 'રિટર્ન મુસાફરી ભરો',
    tatkalWindowLabel: 'તત્કાલ વિન્ડો',
  },
};

interface LanguageContextValue {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: TranslationDictionary;
}

const LanguageContext = createContext<LanguageContextValue>({
  language: 'en',
  setLanguage: () => {},
  t: TRANSLATIONS.en,
});

const STORAGE_KEY = 'irctc_lang';

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>('en');

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as LanguageCode | null;
    if (saved === 'en' || saved === 'hi' || saved === 'gu') {
      const frame = window.requestAnimationFrame(() => {
        setLanguageState(saved);
        document.documentElement.lang = saved;
      });
      return () => window.cancelAnimationFrame(frame);
    }
    return undefined;
  }, []);

  const setLanguage = useCallback((lang: LanguageCode) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
      document.documentElement.lang = lang;
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t: TRANSLATIONS[language],
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
