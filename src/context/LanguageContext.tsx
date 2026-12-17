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
