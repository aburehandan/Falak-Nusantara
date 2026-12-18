import { GREGORIAN_MONTHS_ID, getLunarPhaseInfo } from '../lib/hijri';
import type { CalendarCellData } from '../types/calendar';

interface DayInspectorPanelProps {
  cell: CalendarCellData;
  hijriOffset: number;
}

function MoonPhaseSvg({ ageDays }: { ageDays: number }) {
  // Visual approximation of lunar illumination phase
  const phase = (ageDays % 29.53059) / 29.53059; // 0 = new, 0.5 = full
  const isWaxing = phase < 0.5;
  const rx = Math.abs(Math.cos(phase * 2 * Math.PI)) * 18;
  const sweepDark = phase < 0.25 || (phase >= 0.5 && phase < 0.75);

  return (
    <svg
      viewBox="0 0 44 44"
      className="w-11 h-11 shrink-0"
      aria-hidden="true"
    >
      <circle cx="22" cy="22" r="18" className="fill-slate-800 dark:fill-slate-950 stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.5" />
      {phase > 0.02 && phase < 0.98 && (
        <path
          d={
            isWaxing
              ? `M 22 4 A 18 18 0 0 1 22 40 A ${rx} 18 0 0 ${sweepDark ? 0 : 1} 22 4 Z`
              : `M 22 4 A 18 18 0 0 0 22 40 A ${rx} 18 0 0 ${sweepDark ? 1 : 0} 22 4 Z`
          }
          className="fill-amber-200 dark:fill-amber-300"
        />
      )}
    </svg>
  );
}

export function DayInspectorPanel({ cell, hijriOffset }: DayInspectorPanelProps) {
  const lunar = getLunarPhaseInfo(cell.jdn);
  const gregorianMonthName = GREGORIAN_MONTHS_ID[cell.gregorian.month - 1];

  return (
    <section
      aria-label="Detail Tanggal Terpilih"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 space-y-4"
    >
      {/* Primary Date Identity */}
      <div>
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Detail Penanggalan Terpilih
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50 mt-1">
          {cell.javanese.saptawara} {cell.javanese.pasaran}
        </h3>
        <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300 mt-0.5">
          {cell.hijri.day} {cell.hijri.monthName} {cell.hijri.year} H
          {hijriOffset !== 0 && (
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400 ml-1.5">
              (koreksi {hijriOffset > 0 ? `+${hijriOffset}` : hijriOffset}h)
            </span>
          )}
        </p>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 font-mono tabular-nums">
          {cell.gregorian.day} {gregorianMonthName} {cell.gregorian.year} M · {cell.hijri.monthNameArabic}
        </p>
      </div>

      {/* Javanese Pasaran & Neptu Breakdown */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-3 text-xs">
        <div>
          <span className="text-slate-500 dark:text-slate-400 block">Pasaran & Neptu</span>
          <span className="font-semibold text-slate-900 dark:text-slate-100 font-mono tabular-nums mt-0.5 block">
            {cell.javanese.saptawara} ({cell.javanese.saptawaraNeptu}) + {cell.javanese.pasaran} ({cell.javanese.pasaranNeptu}) = {cell.javanese.totalNeptu}
          </span>
        </div>
        <div>
          <span className="text-slate-500 dark:text-slate-400 block">Kalender Jawa</span>
          <span className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5 block">
            {cell.hijri.day} {cell.javanese.javaneseMonthName} {cell.javanese.javaneseYear} ({cell.javanese.tahunPasaran})
          </span>
        </div>
      </div>

      {/* Lunar Age & Illumination */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3">
        <MoonPhaseSvg ageDays={lunar.ageDays} />
        <div className="min-w-0">
          <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
            {lunar.phaseName}
          </div>
          <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-0.5">
            Usia bulan {lunar.ageDays} hari · Iluminasi {lunar.illuminationPercent}%
          </div>
        </div>
      </div>

      {/* Islamic Events & Sunnah Fasting */}
      {cell.events.length > 0 && (
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Catatan & Amalan Hari Ini
          </div>
          <div className="space-y-2">
            {cell.events.map((ev) => (
              <div
                key={ev.title}
                className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/70"
              >
                <div
                  className={`text-xs font-semibold ${
                    ev.category === 'hari-besar'
                      ? 'text-amber-800 dark:text-amber-300'
                      : 'text-emerald-800 dark:text-emerald-300'
                  }`}
                >
                  {ev.title}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                  {ev.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
