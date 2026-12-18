import type {
  AsrMadhab,
  LocationConfig,
  PrayerMethodId,
  PrayerTimesResult,
} from '../types/calendar';

export interface PrayerMethodConfig {
  id: PrayerMethodId;
  name: string;
  shortName: string;
  fajrAngle: number;
  ishaAngle?: number;
  ishaMinutesAfterMaghrib?: number;
  description: string;
}

export const PRAYER_METHODS: Record<PrayerMethodId, PrayerMethodConfig> = {
  kemenag: {
    id: 'kemenag',
    name: 'Kementerian Agama RI (MABIMS)',
    shortName: 'Kemenag RI',
    fajrAngle: 20,
    ishaAngle: 18,
    description: 'Subuh 20°, Isya 18° dengan standar ihtiyati Nusantara.',
  },
  mwl: {
    id: 'mwl',
    name: 'Muslim World League (MWL)',
    shortName: 'MWL',
    fajrAngle: 18,
    ishaAngle: 17,
    description: 'Subuh 18°, Isya 17° — standar internasional umum.',
  },
  makkah: {
    id: 'makkah',
    name: 'Umm al-Qura (Makkah)',
    shortName: 'Umm al-Qura',
    fajrAngle: 18.5,
    ishaMinutesAfterMaghrib: 90,
    description: 'Subuh 18.5°, Isya 90 menit setelah Maghrib.',
  },
  isna: {
    id: 'isna',
    name: 'ISNA (Amerika Utara)',
    shortName: 'ISNA',
    fajrAngle: 15,
    ishaAngle: 15,
    description: 'Subuh 15°, Isya 15°.',
  },
  egypt: {
    id: 'egypt',
    name: 'Egyptian General Authority',
    shortName: 'Mesir',
    fajrAngle: 19.5,
    ishaAngle: 17.5,
    description: 'Subuh 19.5°, Isya 17.5°.',
  },
};

export const INDONESIAN_CITIES: LocationConfig[] = [
  { name: 'Jakarta (DKI Jakarta)', latitude: -6.2088, longitude: 106.8456, timezoneOffset: 7, source: 'preset' },
  { name: 'Yogyakarta (DI Yogyakarta)', latitude: -7.7956, longitude: 110.3695, timezoneOffset: 7, source: 'preset' },
  { name: 'Surabaya (Jawa Timur)', latitude: -7.2575, longitude: 112.7521, timezoneOffset: 7, source: 'preset' },
  { name: 'Bandung (Jawa Barat)', latitude: -6.9175, longitude: 107.6191, timezoneOffset: 7, source: 'preset' },
  { name: 'Semarang (Jawa Tengah)', latitude: -6.9667, longitude: 110.4167, timezoneOffset: 7, source: 'preset' },
  { name: 'Surakarta / Solo (Jawa Tengah)', latitude: -7.5755, longitude: 110.8243, timezoneOffset: 7, source: 'preset' },
  { name: 'Medan (Sumatera Utara)', latitude: 3.5952, longitude: 98.6722, timezoneOffset: 7, source: 'preset' },
  { name: 'Banda Aceh (Aceh)', latitude: 5.5483, longitude: 95.3238, timezoneOffset: 7, source: 'preset' },
  { name: 'Palembang (Sumatera Selatan)', latitude: -2.9761, longitude: 104.7754, timezoneOffset: 7, source: 'preset' },
  { name: 'Denpasar (Bali)', latitude: -8.6705, longitude: 115.2126, timezoneOffset: 8, source: 'preset' },
  { name: 'Makassar (Sulawesi Selatan)', latitude: -5.1477, longitude: 119.4327, timezoneOffset: 8, source: 'preset' },
  { name: 'Balikpapan (Kalimantan Timur)', latitude: -1.2379, longitude: 116.8529, timezoneOffset: 8, source: 'preset' },
  { name: 'Mataram (NTB)', latitude: -8.5833, longitude: 116.1167, timezoneOffset: 8, source: 'preset' },
  { name: 'Jayapura (Papua)', latitude: -2.5916, longitude: 140.669, timezoneOffset: 9, source: 'preset' },
  { name: 'Ambon (Maluku)', latitude: -3.6954, longitude: 128.1814, timezoneOffset: 9, source: 'preset' },
  { name: 'Makkah al-Mukarramah (Arab Saudi)', latitude: 21.4225, longitude: 39.8262, timezoneOffset: 3, source: 'preset' },
  { name: 'Madinah al-Munawwarah (Arab Saudi)', latitude: 24.4672, longitude: 39.6111, timezoneOffset: 3, source: 'preset' },
];

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

function dsin(d: number) {
  return Math.sin(d * DEG2RAD);
}
function dcos(d: number) {
  return Math.cos(d * DEG2RAD);
}
function dtan(d: number) {
  return Math.tan(d * DEG2RAD);
}
function darcsin(x: number) {
  return Math.asin(Math.max(-1, Math.min(1, x))) * RAD2DEG;
}
function darccos(x: number) {
  return Math.acos(Math.max(-1, Math.min(1, x))) * RAD2DEG;
}
function darctan2(y: number, x: number) {
  return Math.atan2(y, x) * RAD2DEG;
}
function darccot(x: number) {
  return Math.atan(1 / x) * RAD2DEG;
}
function fixAngle(a: number) {
  return a - 360 * Math.floor(a / 360);
}
function fixHour(a: number) {
  return a - 24 * Math.floor(a / 24);
}

function sunPosition(jd: number): { declination: number; equationOfTime: number } {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * dsin(g) + 0.02 * dsin(2 * g));
  const e = 23.439 - 0.00000036 * D;

  const RA = darctan2(dcos(e) * dsin(L), dcos(L)) / 15;
  const equationOfTime = q / 15 - fixHour(RA);
  const declination = darcsin(dsin(e) * dsin(L));
  return { declination, equationOfTime };
}

function sunAngleTime(
  jdBase: number,
  angleDeg: number,
  latitude: number,
  longitude: number,
  timezoneOffset: number,
  approxHour: number,
  direction: 'ccw' | 'cw'
): number {
  const jdEval = jdBase + (approxHour - timezoneOffset) / 24;
  const { declination, equationOfTime } = sunPosition(jdEval);
  const midDay = fixHour(12 - equationOfTime);
  const cosHourAngle =
    (-dsin(angleDeg) - dsin(declination) * dsin(latitude)) /
    (dcos(declination) * dcos(latitude));

  if (cosHourAngle < -1 || cosHourAngle > 1) {
    return NaN;
  }

  const t = darccos(cosHourAngle) / 15;
  const solarTime = midDay + (direction === 'ccw' ? -t : t);
  return solarTime + timezoneOffset - longitude / 15;
}

function asrTime(
  jdBase: number,
  factor: number,
  latitude: number,
  longitude: number,
  timezoneOffset: number,
  approxHour: number
): number {
  const jdEval = jdBase + (approxHour - timezoneOffset) / 24;
  const { declination, equationOfTime } = sunPosition(jdEval);
  const midDay = fixHour(12 - equationOfTime);
  const angle = -darccot(factor + dtan(Math.abs(latitude - declination)));
  const cosHourAngle =
    (-dsin(angle) - dsin(declination) * dsin(latitude)) /
    (dcos(declination) * dcos(latitude));

  if (cosHourAngle < -1 || cosHourAngle > 1) {
    return NaN;
  }

  const t = darccos(cosHourAngle) / 15;
  return midDay + t + timezoneOffset - longitude / 15;
}

function normalizeHours(h: number): number {
  if (Number.isNaN(h)) return NaN;
  return ((h % 24) + 24) % 24;
}

function hoursToTotalMinutes(hours: number, addMinutes = 0): number {
  if (Number.isNaN(hours)) return -1;
  const total = Math.round(normalizeHours(hours) * 60) + addMinutes;
  return ((total % 1440) + 1440) % 1440;
}

export function formatMinutesToTime(totalMinutes: number): string {
  if (totalMinutes < 0) return '--:--';
  const hh = Math.floor(totalMinutes / 60) % 24;
  const mm = totalMinutes % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function calculatePrayerTimes(
  jdn: number,
  location: LocationConfig,
  methodId: PrayerMethodId,
  asrMadhab: AsrMadhab,
  ihtiyatMinutes = 2
): PrayerTimesResult {
  const method = PRAYER_METHODS[methodId];
  const { latitude, longitude, timezoneOffset, elevation = 0 } = location;
  // Julian Date at 00:00 UTC of that civil day
  const jd0 = jdn - 0.5;

  // Midday position for telemetry
  const noonEval = jd0 + (12 - timezoneOffset) / 24;
  const { declination, equationOfTime } = sunPosition(noonEval);
  const dzuhurHours = 12 - equationOfTime + timezoneOffset - longitude / 15;

  const sunriseAngle = 0.8333 + 0.0347 * Math.sqrt(Math.max(0, elevation));
  const subuhHours = sunAngleTime(
    jd0,
    method.fajrAngle,
    latitude,
    longitude,
    timezoneOffset,
    4.5,
    'ccw'
  );
  const terbitHours = sunAngleTime(
    jd0,
    sunriseAngle,
    latitude,
    longitude,
    timezoneOffset,
    6,
    'ccw'
  );
  // Dhuha begins when solar altitude reaches +4.5 degrees
  const dhuhaHours = sunAngleTime(
    jd0,
    -4.5,
    latitude,
    longitude,
    timezoneOffset,
    6.4,
    'ccw'
  );
  const asharFactor = asrMadhab === 'hanafi' ? 2 : 1;
  const asharHours = asrTime(
    jd0,
    asharFactor,
    latitude,
    longitude,
    timezoneOffset,
    15
  );
  const maghribHours = sunAngleTime(
    jd0,
    sunriseAngle,
    latitude,
    longitude,
    timezoneOffset,
    18,
    'cw'
  );

  let isyaHours: number;
  if (method.ishaMinutesAfterMaghrib) {
    isyaHours = maghribHours + method.ishaMinutesAfterMaghrib / 60;
  } else {
    isyaHours = sunAngleTime(
      jd0,
      method.ishaAngle ?? 18,
      latitude,
      longitude,
      timezoneOffset,
      19.5,
      'cw'
    );
  }

  const subuhMin = hoursToTotalMinutes(subuhHours, ihtiyatMinutes);
  const imsakMin = subuhMin >= 0 ? ((subuhMin - 10 + 1440) % 1440) : -1;
  // Terbit gets -1 or 0 safety margin (strictly astronomical sunset/sunrise precaution: earlier for terbit)
  const terbitMin = hoursToTotalMinutes(terbitHours, 0);
  const dhuhaMin = hoursToTotalMinutes(dhuhaHours, ihtiyatMinutes);
  const dzuhurMin = hoursToTotalMinutes(dzuhurHours, ihtiyatMinutes);
  const asharMin = hoursToTotalMinutes(asharHours, ihtiyatMinutes);
  const maghribMin = hoursToTotalMinutes(maghribHours, ihtiyatMinutes);
  const isyaMin = hoursToTotalMinutes(isyaHours, ihtiyatMinutes);

  return {
    imsak: formatMinutesToTime(imsakMin),
    subuh: formatMinutesToTime(subuhMin),
    terbit: formatMinutesToTime(terbitMin),
    dhuha: formatMinutesToTime(dhuhaMin),
    dzuhur: formatMinutesToTime(dzuhurMin),
    ashar: formatMinutesToTime(asharMin),
    maghrib: formatMinutesToTime(maghribMin),
    isya: formatMinutesToTime(isyaMin),
    minutes: {
      imsak: imsakMin,
      subuh: subuhMin,
      terbit: terbitMin,
      dhuha: dhuhaMin,
      dzuhur: dzuhurMin,
      ashar: asharMin,
      maghrib: maghribMin,
      isya: isyaMin,
    },
    solarDeclinationDeg: Number(declination.toFixed(2)),
    equationOfTimeMin: Number((equationOfTime * 60).toFixed(2)),
  };
}

export function calculateQibla(latitude: number, longitude: number): {
  bearingDeg: number;
  distanceKm: number;
  compassLabel: string;
} {
  const kaabaLat = 21.422487;
  const kaabaLng = 39.826206;

  const phi1 = latitude * DEG2RAD;
  const phi2 = kaabaLat * DEG2RAD;
  const dLambda = (kaabaLng - longitude) * DEG2RAD;

  const y = Math.sin(dLambda);
  const x = Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(dLambda);
  const bearingDeg = ((Math.atan2(y, x) * RAD2DEG) % 360 + 360) % 360;

  // Haversine distance
  const R = 6371;
  const dPhi = (kaabaLat - latitude) * DEG2RAD;
  const a =
    Math.sin(dPhi / 2) * Math.sin(dPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLambda / 2) * Math.sin(dLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distanceKm = Math.round(R * c);

  const directions = [
    'Utara',
    'Timur Laut',
    'Timur',
    'Tenggara',
    'Selatan',
    'Barat Daya',
    'Barat',
    'Barat Laut',
  ];
  const dirIdx = Math.round(bearingDeg / 45) % 8;

  return {
    bearingDeg: Number(bearingDeg.toFixed(2)),
    distanceKm,
    compassLabel: directions[dirIdx],
  };
}

export function estimateTimezoneFromLongitude(longitude: number): number {
  // Indonesia-specific helpful mapping + general solar timezone
  if (longitude >= 95 && longitude < 114.5) return 7; // WIB (approx)
  if (longitude >= 114.5 && longitude < 126) return 8; // WITA (approx)
  if (longitude >= 126 && longitude <= 141.5) return 9; // WIT (approx)
  return Math.round(longitude / 15);
}

export function findNearestCityName(latitude: number, longitude: number): string {
  let closest = INDONESIAN_CITIES[0];
  let minDist = Infinity;

  for (const city of INDONESIAN_CITIES) {
    const dLat = city.latitude - latitude;
    const dLng = city.longitude - longitude;
    const dist = dLat * dLat + dLng * dLng;
    if (dist < minDist) {
      minDist = dist;
      closest = city;
    }
  }

  // If within ~0.35 degrees (~38 km) of a preset city, use its friendly label
  if (Math.sqrt(minDist) < 0.35) {
    return `Dekat ${closest.name.split(' (')[0]}`;
  }
  return 'Lokasi GPS Saat Ini';
}
