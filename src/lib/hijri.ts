import type {
  CalendarCellData,
  HijriDate,
  IslamicEvent,
  JavaneseDate,
  LunarPhaseInfo,
  PasaranName,
} from '../types/calendar';

export const GREGORIAN_MONTHS_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export const HIJRI_MONTHS_ID = [
  'Muharram',
  'Safar',
  'Rabiul Awal',
  'Rabiul Akhir',
  'Jumadil Awal',
  'Jumadil Akhir',
  'Rajab',
  'Sya’ban',
  'Ramadhan',
  'Syawal',
  'Dzulqa’dah',
  'Dzulhijjah',
];

export const HIJRI_MONTHS_AR = [
  'مُحَرَّم',
  'صَفَر',
  'رَبِيع الأَوَّل',
  'رَبِيع الثَّانِي',
  'جُمَادَى الأُولَى',
  'جُمَادَى الآخِرَة',
  'رَجَب',
  'شَعْبَان',
  'رَمَضَان',
  'شَوَّال',
  'ذُو القَعْدَة',
  'ذُو الحِجَّة',
];

export const JAVANESE_MONTHS = [
  'Sura',
  'Sapar',
  'Mulud',
  'Bakda Mulud',
  'Jumadil Awal',
  'Jumadil Akhir',
  'Rejeb',
  'Ruwah',
  'Pasa',
  'Sawal',
  'Sela',
  'Besar',
];

export const JAVANESE_YEAR_NAMES = [
  'Alip',
  'Ehe',
  'Jimawal',
  'Je',
  'Dal',
  'Be',
  'Wawu',
  'Jimakir',
];

export const WEEKDAYS_ID = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
];

export const WEEKDAYS_SHORT_ID = [
  'Min',
  'Sen',
  'Sel',
  'Rab',
  'Kam',
  'Jum',
  'Sab',
];

// Neptu Saptawara: Minggu=5, Senin=4, Selasa=3, Rabu=7, Kamis=8, Jumat=6, Sabtu=9
const SAPTAWARA_NEPTU = [5, 4, 3, 7, 8, 6, 9];

// Anchor verified: 1945-08-17 (JDN 2431685) = Jumat Legi -> 2431685 % 5 = 0 -> Legi
// 2026-12-18 (JDN 2461393) = Jumat Wage -> 2461393 % 5 = 3 -> Wage
export const PASARAN_NAMES: PasaranName[] = ['Legi', 'Pahing', 'Pon', 'Wage', 'Kliwon'];
const PASARAN_NEPTU: Record<PasaranName, number> = {
  Legi: 5,
  Pahing: 9,
  Pon: 7,
  Wage: 4,
  Kliwon: 8,
};

function isGregorianReformOrLater(year: number, month: number, day: number): boolean {
  if (year > 1582) return true;
  if (year < 1582) return false;
  if (month > 10) return true;
  if (month < 10) return false;
  return day >= 15;
}

export function gregorianToJdn(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;

  if (isGregorianReformOrLater(year, month, day)) {
    return (
      day +
      Math.floor((153 * m + 2) / 5) +
      365 * y +
      Math.floor(y / 4) -
      Math.floor(y / 100) +
      Math.floor(y / 400) -
      32045
    );
  }
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    32083
  );
}

export function jdnToGregorian(jdn: number): { year: number; month: number; day: number } {
  let b = 0;
  let c = 0;

  if (jdn >= 2299161) {
    const a = jdn + 32044;
    b = Math.floor((4 * a + 3) / 146097);
    c = a - Math.floor((146097 * b) / 4);
  } else {
    b = 0;
    c = jdn + 32082;
  }

  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);

  const day = e - Math.floor((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * Math.floor(m / 10);
  const year = 100 * b + d - 4800 + Math.floor(m / 10);

  return { year, month, day };
}

/**
 * Kuwaiti / Tabular Islamic Calendar conversion with offset support.
 * Epoch: 1948440 (1 Muharram 1 H = 16 July 622 CE Julian).
 */
export function jdnToHijri(jdn: number, offsetDays = 0): HijriDate {
  const adjustedJdn = jdn + offsetDays;
  let l = adjustedJdn - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l =
    l -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const month = Math.floor((24 * l) / 709);
  const day = l - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;

  const safeMonthIdx = ((month - 1) % 12 + 12) % 12;

  return {
    year,
    month,
    day,
    monthName: HIJRI_MONTHS_ID[safeMonthIdx],
    monthNameArabic: HIJRI_MONTHS_AR[safeMonthIdx],
  };
}

export function hijriToJdn(
  year: number,
  month: number,
  day: number,
  offsetDays = 0
): number {
  const baseJdn =
    Math.floor((11 * year + 3) / 30) +
    354 * year +
    30 * month -
    Math.floor((month - 1) / 2) +
    day +
    1948440 -
    385;
  return baseJdn - offsetDays;
}

export function isHijriLeapYear(year: number): boolean {
  const mod = ((year % 30) + 30) % 30;
  return [2, 5, 7, 10, 13, 16, 18, 21, 24, 26, 29].includes(mod);
}

export function getHijriMonthLength(year: number, month: number): number {
  if (month === 12) {
    return isHijriLeapYear(year) ? 30 : 29;
  }
  return month % 2 === 1 ? 30 : 29;
}

export function getGregorianMonthLength(year: number, month: number): number {
  if (month === 2) {
    const isGregorian = year >= 1582;
    const isLeap = isGregorian
      ? (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
      : year % 4 === 0;
    return isLeap ? 29 : 28;
  }
  if ([4, 6, 9, 11].includes(month)) return 30;
  return 31;
}

export function getWeekdayIndex(jdn: number): number {
  // 0 = Minggu, 1 = Senin, ..., 5 = Jumat, 6 = Sabtu
  return (((jdn + 1) % 7) + 7) % 7;
}

export function getPasaran(jdn: number): PasaranName {
  const idx = ((jdn % 5) + 5) % 5;
  return PASARAN_NAMES[idx];
}

export function getJavaneseDate(jdn: number, hijri: HijriDate): JavaneseDate {
  const weekdayIdx = getWeekdayIndex(jdn);
  const pasaran = getPasaran(jdn);
  const saptawara = WEEKDAYS_ID[weekdayIdx];
  const saptawaraNeptu = SAPTAWARA_NEPTU[weekdayIdx];
  const pasaranNeptu = PASARAN_NEPTU[pasaran];
  const javaneseYear = hijri.year + 512;
  const tahunIdx = (((javaneseYear - 3) % 8) + 8) % 8;
  const winduNames = ['Adi', 'Kunthara', 'Sengara', 'Sancaya'];
  const winduIdx = Math.floor((((javaneseYear - 1555) % 32) + 32) % 32 / 8);

  return {
    pasaran,
    pasaranNeptu,
    saptawara,
    saptawaraNeptu,
    totalNeptu: saptawaraNeptu + pasaranNeptu,
    javaneseYear,
    javaneseMonthName: JAVANESE_MONTHS[((hijri.month - 1) % 12 + 12) % 12],
    windu: winduNames[winduIdx] || 'Sengara',
    tahunPasaran: JAVANESE_YEAR_NAMES[tahunIdx],
  };
}

export function getIslamicEvents(hijri: HijriDate, weekdayIdx: number): IslamicEvent[] {
  const events: IslamicEvent[] = [];
  const { month, day } = hijri;

  if (month === 1 && day === 1) {
    events.push({
      title: '1 Muharram · Tahun Baru Islam',
      category: 'hari-besar',
      description: 'Awal tahun baru Hijriyah dalam penanggalan Islam dan 1 Sura penanggalan Jawa.',
    });
  }
  if (month === 1 && day === 9) {
    events.push({
      title: 'Puasa Tasu’a',
      category: 'puasa-sunnah',
      description: 'Puasa sunnah tanggal 9 Muharram sebagai pengiring puasa Asyura.',
    });
  }
  if (month === 1 && day === 10) {
    events.push({
      title: 'Hari Asyura (10 Muharram)',
      category: 'puasa-sunnah',
      description: 'Hari mulia di bulan Muharram, disunnahkan berpuasa Asyura.',
    });
  }
  if (month === 3 && day === 12) {
    events.push({
      title: 'Maulid Nabi Muhammad SAW',
      category: 'hari-besar',
      description: 'Peringatan hari kelahiran Nabi Muhammad SAW pada 12 Rabiul Awal.',
    });
  }
  if (month === 7 && day === 27) {
    events.push({
      title: 'Isra Mi’raj Nabi Muhammad SAW',
      category: 'hari-besar',
      description: 'Peringatan perjalanan malam dan mi’raj Rasulullah SAW pada 27 Rajab.',
    });
  }
  if (month === 8 && day === 15) {
    events.push({
      title: 'Nisfu Sya’ban',
      category: 'peringatan',
      description: 'Pertengahan bulan Sya’ban (15 Sya’ban), persiapan ruhani menuju Ramadhan.',
    });
  }
  if (month === 9 && day === 1) {
    events.push({
      title: 'Awal Ramadhan',
      category: 'hari-besar',
      description: 'Hari pertama ibadah puasa wajib di bulan suci Ramadhan.',
    });
  }
  if (month === 9 && day === 17) {
    events.push({
      title: 'Nuzulul Qur’an',
      category: 'peringatan',
      description: 'Peringatan turunnya wahyu pertama Al-Qur’an pada 17 Ramadhan.',
    });
  }
  if (month === 9 && day >= 21 && day <= 29 && day % 2 === 1) {
    events.push({
      title: 'Malam Ganjil 10 Akhir Ramadhan',
      category: 'peringatan',
      description: 'Fase ikhtiar meraih kemuliaan Lailatul Qadar.',
    });
  }
  if (month === 10 && day === 1) {
    events.push({
      title: 'Hari Raya Idul Fitri (1 Syawal)',
      category: 'hari-besar',
      description: 'Hari kemenangan umat Islam setelah menunaikan puasa Ramadhan.',
    });
  }
  if (month === 10 && day >= 2 && day <= 7) {
    events.push({
      title: 'Anjuran Puasa 6 Hari Syawal',
      category: 'puasa-sunnah',
      description: 'Rentang utama melaksanakan puasa sunnah enam hari di bulan Syawal.',
    });
  }
  if (month === 12 && day >= 1 && day <= 8) {
    events.push({
      title: 'Awal Dzulhijjah',
      category: 'puasa-sunnah',
      description: 'Sepuluh hari pertama Dzulhijjah yang penuh keutamaan amal shalih.',
    });
  }
  if (month === 12 && day === 9) {
    events.push({
      title: 'Hari Arafah (9 Dzulhijjah)',
      category: 'puasa-sunnah',
      description: 'Disunnahkan berpuasa Arafah bagi yang tidak sedang menunaikan ibadah haji.',
    });
  }
  if (month === 12 && day === 10) {
    events.push({
      title: 'Hari Raya Idul Adha (10 Dzulhijjah)',
      category: 'hari-besar',
      description: 'Hari Raya Kurban pada tanggal 10 Dzulhijjah.',
    });
  }
  if (month === 12 && day >= 11 && day <= 13) {
    events.push({
      title: 'Hari Tasyrik',
      category: 'peringatan',
      description: 'Hari-hari Tasyrik (11–13 Dzulhijjah), dilarang berpuasa pada hari ini.',
    });
  }

  // Puasa Ayyamul Bidh (13, 14, 15 setiap bulan kecuali hari Tasyrik 13 Dzulhijjah)
  if ((day === 13 || day === 14 || day === 15) && !(month === 12 && day === 13)) {
    events.push({
      title: 'Puasa Ayyamul Bidh',
      category: 'puasa-sunnah',
      description: `Puasa sunnah pertengahan bulan Hijriyah (${day} ${hijri.monthName}).`,
    });
  }

  // Puasa Senin & Kamis (kecuali Idul Fitri 1 Syawal, Idul Adha 10 Dzulhijjah, dan Tasyrik 11-13 Dzulhijjah)
  const isForbiddenFasting =
    (month === 10 && day === 1) || (month === 12 && day >= 10 && day <= 13);
  if (!isForbiddenFasting && (weekdayIdx === 1 || weekdayIdx === 4)) {
    events.push({
      title: weekdayIdx === 1 ? 'Puasa Sunnah Senin' : 'Puasa Sunnah Kamis',
      category: 'puasa-sunnah',
      description: 'Puasa sunnah rutin hari Senin dan Kamis.',
    });
  }

  return events;
}

/**
 * Astronomical Moon Age & Illumination based on New Moon reference epoch (JDN 2451550.09765 = Jan 6, 2000 18:14 UTC).
 */
export function getLunarPhaseInfo(jdn: number): LunarPhaseInfo {
  const synodicMonth = 29.530588853;
  // Evaluate at local noon ~12:00 WIB (UTC 05:00 -> JDN - 0.5 + 5/24)
  const jdEval = jdn - 0.291667;
  const cycles = (jdEval - 2451550.09765) / synodicMonth;
  const phaseFraction = ((cycles % 1) + 1) % 1;
  const ageDays = phaseFraction * synodicMonth;
  const illuminationPercent = Math.round(
    ((1 - Math.cos(2 * Math.PI * phaseFraction)) / 2) * 100
  );

  const phaseIndex = Math.floor((phaseFraction * 8 + 0.5) % 8);
  const phaseNames = [
    'Bulan Baru (Ijtima’)',
    'Hilal Awal (Sabit Muda)',
    'Kuartal Pertama',
    'Cembung Awal',
    'Bulan Purnama',
    'Cembung Akhir',
    'Kuartal Akhir',
    'Sabit Akhir',
  ];

  return {
    ageDays: Number(ageDays.toFixed(1)),
    illuminationPercent,
    phaseName: phaseNames[phaseIndex],
    phaseIndex,
  };
}

export function buildGregorianMonthGrid(
  year: number,
  month: number,
  hijriOffset: number,
  todayJdn: number
): CalendarCellData[] {
  const firstDayJdn = gregorianToJdn(year, month, 1);
  const firstWeekday = getWeekdayIndex(firstDayJdn); // 0=Minggu
  const daysInMonth = getGregorianMonthLength(year, month);
  const totalCells = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;

  const cells: CalendarCellData[] = [];
  for (let i = 0; i < totalCells; i++) {
    const jdn = firstDayJdn - firstWeekday + i;
    const g = jdnToGregorian(jdn);
    const h = jdnToHijri(jdn, hijriOffset);
    const j = getJavaneseDate(jdn, h);
    const weekday = getWeekdayIndex(jdn);
    const isCurrentMonth = g.year === year && g.month === month;

    cells.push({
      gregorian: g,
      hijri: h,
      javanese: j,
      jdn,
      isCurrentMonth,
      isToday: jdn === todayJdn,
      isFriday: weekday === 5,
      events: getIslamicEvents(h, weekday),
    });
  }
  return cells;
}

export function buildHijriMonthGrid(
  hijriYear: number,
  hijriMonth: number,
  hijriOffset: number,
  todayJdn: number
): CalendarCellData[] {
  const firstDayJdn = hijriToJdn(hijriYear, hijriMonth, 1, hijriOffset);
  const firstWeekday = getWeekdayIndex(firstDayJdn);
  const daysInMonth = getHijriMonthLength(hijriYear, hijriMonth);
  const totalCells = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;

  const cells: CalendarCellData[] = [];
  for (let i = 0; i < totalCells; i++) {
    const jdn = firstDayJdn - firstWeekday + i;
    const g = jdnToGregorian(jdn);
    const h = jdnToHijri(jdn, hijriOffset);
    const j = getJavaneseDate(jdn, h);
    const weekday = getWeekdayIndex(jdn);
    const isCurrentMonth = h.year === hijriYear && h.month === hijriMonth;

    cells.push({
      gregorian: g,
      hijri: h,
      javanese: j,
      jdn,
      isCurrentMonth,
      isToday: jdn === todayJdn,
      isFriday: weekday === 5,
      events: getIslamicEvents(h, weekday),
    });
  }
  return cells;
}
