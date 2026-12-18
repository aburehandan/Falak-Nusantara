export type CalendarMode = 'masehi' | 'hijri';

export type ActiveTab = 'kalender' | 'bulanan' | 'konverter' | 'pengaturan';

export type PasaranName = 'Legi' | 'Pahing' | 'Pon' | 'Wage' | 'Kliwon';

export type PrayerMethodId = 'kemenag' | 'mwl' | 'makkah' | 'isna' | 'egypt';

export type AsrMadhab = 'shafii' | 'hanafi';

export interface LocationConfig {
  name: string;
  latitude: number;
  longitude: number;
  timezoneOffset: number; // hours from UTC, e.g., 7 for WIB, 8 for WITA, 9 for WIT
  source: 'gps' | 'preset' | 'manual';
  elevation?: number;
}

export interface AppSettings {
  hijriOffset: number; // -3 to +3 days
  maghribTransition: boolean; // Whether Hijri/Pasaran advances after Maghrib for "Hari Ini"
  prayerMethod: PrayerMethodId;
  asrMadhab: AsrMadhab;
  ihtiyatMinutes: number; // Safety buffer in minutes (default 2 for Kemenag)
  theme: 'light' | 'dark';
  location: LocationConfig;
}

export interface HijriDate {
  year: number;
  month: number; // 1..12
  day: number; // 1..30
  monthName: string;
  monthNameArabic: string;
}

export interface JavaneseDate {
  pasaran: PasaranName;
  pasaranNeptu: number;
  saptawara: string;
  saptawaraNeptu: number;
  totalNeptu: number;
  javaneseYear: number;
  javaneseMonthName: string;
  windu: string;
  tahunPasaran: string;
}

export interface IslamicEvent {
  title: string;
  category: 'hari-besar' | 'puasa-sunnah' | 'peringatan';
  description: string;
}

export interface LunarPhaseInfo {
  ageDays: number;
  illuminationPercent: number;
  phaseName: string;
  phaseIndex: number; // 0..7
}

export interface CalendarCellData {
  gregorian: {
    year: number;
    month: number; // 1..12
    day: number;
  };
  hijri: HijriDate;
  javanese: JavaneseDate;
  jdn: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  isFriday: boolean;
  events: IslamicEvent[];
}

export interface PrayerTimesResult {
  imsak: string;
  subuh: string;
  terbit: string;
  dhuha: string;
  dzuhur: string;
  ashar: string;
  maghrib: string;
  isya: string;
  minutes: {
    imsak: number;
    subuh: number;
    terbit: number;
    dhuha: number;
    dzuhur: number;
    ashar: number;
    maghrib: number;
    isya: number;
  };
  solarDeclinationDeg: number;
  equationOfTimeMin: number;
}
