import { useState } from 'react';
import { ArrowRightLeft, Compass } from 'lucide-react';
import {
  GREGORIAN_MONTHS_ID,
  HIJRI_MONTHS_ID,
  getGregorianMonthLength,
  getHijriMonthLength,
  getJavaneseDate,
  gregorianToJdn,
  hijriToJdn,
  jdnToGregorian,
  jdnToHijri,
} from '../lib/hijri';
import { calculatePrayerTimes, calculateQibla } from '../lib/prayerTimes';
import type { AppSettings } from '../types/calendar';

interface ConverterQiblaViewProps {
  settings: AppSettings;
  initialJdn: number;
  onJumpToCalendarDate: (jdn: number) => void;
}

export function ConverterQiblaView({
  settings,
  initialJdn,
  onJumpToCalendarDate,
}: ConverterQiblaViewProps) {
  const initG = jdnToGregorian(initialJdn);
  const initH = jdnToHijri(initialJdn, settings.hijriOffset);

  const [gYear, setGYear] = useState(initG.year);
  const [gMonth, setGMonth] = useState(initG.month);
  const [gDay, setGDay] = useState(initG.day);

  const [hYear, setHYear] = useState(initH.year);
  const [hMonth, setHMonth] = useState(initH.month);
  const [hDay, setHDay] = useState(initH.day);

  const [convertedJdn, setConvertedJdn] = useState(initialJdn);

  const handleConvertGregorian = () => {
    const maxDay = getGregorianMonthLength(gYear, gMonth);
    const safeDay = Math.min(Math.max(1, gDay), maxDay);
    setGDay(safeDay);
    const jdn = gregorianToJdn(gYear, gMonth, safeDay);
    const h = jdnToHijri(jdn, settings.hijriOffset);
    setHYear(h.year);
    setHMonth(h.month);
    setHDay(h.day);
    setConvertedJdn(jdn);
  };

  const handleConvertHijri = () => {
    const maxDay = getHijriMonthLength(hYear, hMonth);
    const safeDay = Math.min(Math.max(1, hDay), maxDay);
    setHDay(safeDay);
    const jdn = hijriToJdn(hYear, hMonth, safeDay, settings.hijriOffset);
    const g = jdnToGregorian(jdn);
    setGYear(g.year);
    setGMonth(g.month);
    setGDay(g.day);
    setConvertedJdn(jdn);
  };

  const resG = jdnToGregorian(convertedJdn);
  const resH = jdnToHijri(convertedJdn, settings.hijriOffset);
  const resJ = getJavaneseDate(convertedJdn, resH);
  const resPrayer = calculatePrayerTimes(
    convertedJdn,
    settings.location,
    settings.prayerMethod,
    settings.asrMadhab,
    settings.ihtiyatMinutes
  );

  const qibla = calculateQibla(
    settings.location.latitude,
    settings.location.longitude
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Perpetual Date Converter */}
      <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">
            Konverter Tanggal Abadi (Masehi · Hijriyah · Jawa)
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Konversi dua arah lintas abad dengan selisih tanggal Hijriyah aktif (
            {settings.hijriOffset > 0 ? `+${settings.hijriOffset}` : settings.hijriOffset}{' '}
            hari).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Masehi to Hijri */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/70 space-y-3">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Dari Tanggal Masehi
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                aria-label="Tanggal Masehi"
                min={1}
                max={31}
                value={gDay}
                onChange={(e) => setGDay(Number(e.target.value))}
                className="h-9 px-2.5 text-sm font-mono tabular-nums bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
              <select
                aria-label="Bulan Masehi"
                value={gMonth}
                onChange={(e) => setGMonth(Number(e.target.value))}
                className="h-9 px-2 text-xs sm:text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              >
                {GREGORIAN_MONTHS_ID.map((m, idx) => (
                  <option key={m} value={idx + 1}>
                    {m}
                  </option>
                ))}
              </select>
              <input
                type="number"
                aria-label="Tahun Masehi"
                min={622}
                max={3500}
                value={gYear}
                onChange={(e) => setGYear(Number(e.target.value))}
                className="h-9 px-2.5 text-sm font-mono tabular-nums bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
            <button
              type="button"
              onClick={handleConvertGregorian}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 rounded-lg transition-colors cursor-pointer"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Konversi ke Hijriyah & Pasaran</span>
            </button>
          </div>

          {/* Hijri to Masehi */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/70 space-y-3">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Dari Tanggal Hijriyah
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                aria-label="Tanggal Hijriyah"
                min={1}
                max={30}
                value={hDay}
                onChange={(e) => setHDay(Number(e.target.value))}
                className="h-9 px-2.5 text-sm font-mono tabular-nums bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
              <select
                aria-label="Bulan Hijriyah"
                value={hMonth}
                onChange={(e) => setHMonth(Number(e.target.value))}
                className="h-9 px-2 text-xs sm:text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              >
                {HIJRI_MONTHS_ID.map((m, idx) => (
                  <option key={m} value={idx + 1}>
                    {m}
                  </option>
                ))}
              </select>
              <input
                type="number"
                aria-label="Tahun Hijriyah"
                min={1}
                max={3000}
                value={hYear}
                onChange={(e) => setHYear(Number(e.target.value))}
                className="h-9 px-2.5 text-sm font-mono tabular-nums bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
            <button
              type="button"
              onClick={handleConvertHijri}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-slate-800 dark:text-slate-100 bg-white hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg transition-colors cursor-pointer"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Konversi ke Masehi & Pasaran</span>
            </button>
          </div>
        </div>

        {/* Conversion Result */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Hasil Konversi
              </div>
              <div className="text-xl font-bold text-slate-900 dark:text-slate-50 mt-0.5">
                {resJ.saptawara} {resJ.pasaran} · {resH.day} {resH.monthName} {resH.year} H
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-300 mt-0.5 font-mono tabular-nums">
                {resG.day} {GREGORIAN_MONTHS_ID[resG.month - 1]} {resG.year} M ·{' '}
                {resH.day} {resJ.javaneseMonthName} {resJ.javaneseYear} ({resJ.tahunPasaran}) · Neptu{' '}
                {resJ.totalNeptu}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onJumpToCalendarDate(convertedJdn)}
              className="px-4 py-2 text-xs font-medium text-emerald-800 dark:text-emerald-300 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Buka di Kalender
            </button>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 pt-2 text-xs">
            {[
              { label: 'Subuh', time: resPrayer.subuh },
              { label: 'Terbit', time: resPrayer.terbit },
              { label: 'Dzuhur', time: resPrayer.dzuhur },
              { label: 'Ashar', time: resPrayer.ashar },
              { label: 'Maghrib', time: resPrayer.maghrib },
              { label: 'Isya', time: resPrayer.isya },
            ].map((item) => (
              <div
                key={item.label}
                className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800"
              >
                <div className="text-slate-500 dark:text-slate-400">{item.label}</div>
                <div className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                  {item.time}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Right: Qibla Azimuth & Astronomical Telemetry */}
      <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">
              Arah Kiblat & Data Falak
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {settings.location.name}
            </p>
          </div>
          <Compass className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
        </div>

        {/* Geometric Azimuth Compass */}
        <div className="flex flex-col items-center py-2">
          <div className="relative w-52 h-52">
            <svg viewBox="0 0 220 220" className="w-full h-full" aria-label={`Kompas arah kiblat ${qibla.bearingDeg} derajat`}>
              <circle
                cx="110"
                cy="110"
                r="96"
                className="fill-slate-50 dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-700"
                strokeWidth="1.5"
              />
              <circle
                cx="110"
                cy="110"
                r="74"
                className="fill-none stroke-slate-200 dark:stroke-slate-800"
                strokeDasharray="3 4"
                strokeWidth="1"
              />
              {/* Cardinal labels */}
              <text x="110" y="28" textAnchor="middle" className="fill-rose-700 dark:fill-rose-400 text-[11px] font-bold">U</text>
              <text x="195" y="114" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[11px] font-semibold">T</text>
              <text x="110" y="200" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[11px] font-semibold">S</text>
              <text x="25" y="114" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[11px] font-semibold">B</text>

              {/* Qibla vector rotated from North (0 deg) */}
              <g transform={`rotate(${qibla.bearingDeg} 110 110)`}>
                <line
                  x1="110"
                  y1="110"
                  x2="110"
                  y2="34"
                  className="stroke-emerald-700 dark:stroke-emerald-400"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <polygon
                  points="110,24 103,40 117,40"
                  className="fill-emerald-700 dark:fill-emerald-400"
                />
              </g>
              <circle cx="110" cy="110" r="5" className="fill-slate-900 dark:fill-slate-100" />
            </svg>
          </div>

          <div className="text-center mt-2">
            <div className="text-2xl font-mono font-bold tabular-nums text-slate-900 dark:text-slate-50">
              {qibla.bearingDeg}°
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {qibla.compassLabel} dari Utara Sejati · Jarak {qibla.distanceKm.toLocaleString('id-ID')} km ke Ka’bah
            </div>
          </div>
        </div>

        {/* Solar Ephemeris Summary */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-3 text-xs">
          <div>
            <span className="text-slate-500 dark:text-slate-400 block">Deklinasi Matahari</span>
            <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5 block">
              {resPrayer.solarDeclinationDeg}°
            </span>
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400 block">Perata Waktu (EqT)</span>
            <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5 block">
              {resPrayer.equationOfTimeMin > 0 ? `+${resPrayer.equationOfTimeMin}` : resPrayer.equationOfTimeMin} menit
            </span>
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400 block">Koordinat Aktif</span>
            <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-0.5 block">
              {settings.location.latitude.toFixed(4)}, {settings.location.longitude.toFixed(4)}
            </span>
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400 block">Julian Day Number</span>
            <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-0.5 block">
              JDN {convertedJdn}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
