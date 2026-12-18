import { Download, Printer } from 'lucide-react';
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
import { calculatePrayerTimes } from '../lib/prayerTimes';
import type { AppSettings, CalendarMode } from '../types/calendar';

interface MonthlyScheduleViewProps {
  mode: CalendarMode;
  viewYear: number;
  viewMonth: number;
  todayJdn: number;
  settings: AppSettings;
  onSelectDateJdn: (jdn: number) => void;
}

export function MonthlyScheduleView({
  mode,
  viewYear,
  viewMonth,
  todayJdn,
  settings,
  onSelectDateJdn,
}: MonthlyScheduleViewProps) {
  const daysCount =
    mode === 'masehi'
      ? getGregorianMonthLength(viewYear, viewMonth)
      : getHijriMonthLength(viewYear, viewMonth);

  const startJdn =
    mode === 'masehi'
      ? gregorianToJdn(viewYear, viewMonth, 1)
      : hijriToJdn(viewYear, viewMonth, 1, settings.hijriOffset);

  const rows = Array.from({ length: daysCount }, (_, idx) => {
    const jdn = startJdn + idx;
    const g = jdnToGregorian(jdn);
    const h = jdnToHijri(jdn, settings.hijriOffset);
    const j = getJavaneseDate(jdn, h);
    const prayers = calculatePrayerTimes(
      jdn,
      settings.location,
      settings.prayerMethod,
      settings.asrMadhab,
      settings.ihtiyatMinutes
    );
    return { jdn, g, h, j, prayers };
  });

  const title =
    mode === 'masehi'
      ? `${GREGORIAN_MONTHS_ID[viewMonth - 1]} ${viewYear}`
      : `${HIJRI_MONTHS_ID[viewMonth - 1]} ${viewYear} H`;

  const handleExportCsv = () => {
    const headers = [
      'Tanggal Masehi',
      'Tanggal Hijriyah',
      'Hari & Pasaran',
      'Imsak',
      'Subuh',
      'Terbit',
      'Dhuha',
      'Dzuhur',
      'Ashar',
      'Maghrib',
      'Isya',
    ];
    const lines = rows.map((r) => [
      `${r.g.year}-${String(r.g.month).padStart(2, '0')}-${String(r.g.day).padStart(2, '0')}`,
      `${r.h.day} ${r.h.monthName} ${r.h.year} H`,
      `${r.j.saptawara} ${r.j.pasaran}`,
      r.prayers.imsak,
      r.prayers.subuh,
      r.prayers.terbit,
      r.prayers.dhuha,
      r.prayers.dzuhur,
      r.prayers.ashar,
      r.prayers.maghrib,
      r.prayers.isya,
    ]);

    const csvContent =
      [headers, ...lines].map((row) => row.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `jadwal-sholat-${title.toLowerCase().replace(/\s+/g, '-')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">
            Jadwal Sholat Bulanan · {title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5 font-mono tabular-nums">
            {settings.location.name} ({settings.location.latitude.toFixed(4)}°,{' '}
            {settings.location.longitude.toFixed(4)}°) · Selisih Hijriyah{' '}
            {settings.hijriOffset > 0 ? `+${settings.hijriOffset}` : settings.hijriOffset} hari
          </p>
        </div>

        <div className="no-print flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Unduh CSV</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Cetak</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-600 dark:text-slate-400">
              <th className="py-3 px-4 font-semibold whitespace-nowrap">Masehi</th>
              <th className="py-3 px-4 font-semibold whitespace-nowrap">Hijriyah</th>
              <th className="py-3 px-4 font-semibold whitespace-nowrap">Hari & Pasaran</th>
              <th className="py-3 px-3 font-semibold text-right whitespace-nowrap">Imsak</th>
              <th className="py-3 px-3 font-semibold text-right whitespace-nowrap">Subuh</th>
              <th className="py-3 px-3 font-semibold text-right whitespace-nowrap">Terbit</th>
              <th className="py-3 px-3 font-semibold text-right whitespace-nowrap">Dhuha</th>
              <th className="py-3 px-3 font-semibold text-right whitespace-nowrap">Dzuhur</th>
              <th className="py-3 px-3 font-semibold text-right whitespace-nowrap">Ashar</th>
              <th className="py-3 px-3 font-semibold text-right whitespace-nowrap">Maghrib</th>
              <th className="py-3 px-4 font-semibold text-right whitespace-nowrap">Isya</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((r) => {
              const isToday = r.jdn === todayJdn;
              const isFriday = r.j.saptawara === 'Jumat';
              return (
                <tr
                  key={r.jdn}
                  onClick={() => onSelectDateJdn(r.jdn)}
                  className={`cursor-pointer transition-colors ${
                    isToday
                      ? 'bg-emerald-50/80 dark:bg-emerald-950/35 font-semibold'
                      : isFriday
                        ? 'bg-slate-50/60 dark:bg-slate-800/30 hover:bg-slate-100/70 dark:hover:bg-slate-800/60'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <td className="py-2.5 px-4 font-mono tabular-nums whitespace-nowrap text-slate-900 dark:text-slate-100">
                    {r.g.day} {GREGORIAN_MONTHS_ID[r.g.month - 1].slice(0, 3)} {r.g.year}
                  </td>
                  <td className="py-2.5 px-4 whitespace-nowrap text-emerald-800 dark:text-emerald-300 font-mono tabular-nums">
                    {r.h.day} {r.h.monthName} {r.h.year}
                  </td>
                  <td className="py-2.5 px-4 whitespace-nowrap text-slate-700 dark:text-slate-300">
                    {r.j.saptawara} {r.j.pasaran}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {r.prayers.imsak}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {r.prayers.subuh}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {r.prayers.terbit}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {r.prayers.dhuha}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {r.prayers.dzuhur}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {r.prayers.ashar}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {r.prayers.maghrib}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {r.prayers.isya}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
