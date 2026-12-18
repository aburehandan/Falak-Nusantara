import { ChevronLeft, ChevronRight, Minus, Plus, RotateCcw } from 'lucide-react';
import {
  GREGORIAN_MONTHS_ID,
  HIJRI_MONTHS_ID,
  WEEKDAYS_SHORT_ID,
} from '../lib/hijri';
import type { CalendarCellData, CalendarMode } from '../types/calendar';

interface CalendarGridProps {
  mode: CalendarMode;
  onModeChange: (mode: CalendarMode) => void;
  viewYear: number;
  viewMonth: number; // 1..12
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onSelectMonth: (month: number) => void;
  onSelectYear: (year: number) => void;
  onGoToday: () => void;
  cells: CalendarCellData[];
  selectedJdn: number;
  onSelectDay: (cell: CalendarCellData) => void;
  hijriOffset: number;
  onChangeHijriOffset: (offset: number) => void;
}

export function CalendarGrid({
  mode,
  onModeChange,
  viewYear,
  viewMonth,
  onPrevMonth,
  onNextMonth,
  onSelectMonth,
  onSelectYear,
  onGoToday,
  cells,
  selectedJdn,
  onSelectDay,
  hijriOffset,
  onChangeHijriOffset,
}: CalendarGridProps) {
  const monthNames = mode === 'masehi' ? GREGORIAN_MONTHS_ID : HIJRI_MONTHS_ID;

  // Compute span label for the secondary calendar in the visible current month
  const currentMonthCells = cells.filter((c) => c.isCurrentMonth);
  let secondaryRangeLabel = '';
  if (currentMonthCells.length > 0) {
    const first = currentMonthCells[0];
    const last = currentMonthCells[currentMonthCells.length - 1];
    if (mode === 'masehi') {
      const sameHijriMonth =
        first.hijri.month === last.hijri.month && first.hijri.year === last.hijri.year;
      secondaryRangeLabel = sameHijriMonth
        ? `${first.hijri.monthName} ${first.hijri.year} H`
        : first.hijri.year === last.hijri.year
          ? `${first.hijri.monthName} – ${last.hijri.monthName} ${last.hijri.year} H`
          : `${first.hijri.monthName} ${first.hijri.year} H – ${last.hijri.monthName} ${last.hijri.year} H`;
    } else {
      const firstM = GREGORIAN_MONTHS_ID[first.gregorian.month - 1];
      const lastM = GREGORIAN_MONTHS_ID[last.gregorian.month - 1];
      const sameGregMonth =
        first.gregorian.month === last.gregorian.month &&
        first.gregorian.year === last.gregorian.year;
      secondaryRangeLabel = sameGregMonth
        ? `${firstM} ${first.gregorian.year}`
        : first.gregorian.year === last.gregorian.year
          ? `${firstM} – ${lastM} ${last.gregorian.year}`
          : `${firstM} ${first.gregorian.year} – ${lastM} ${last.gregorian.year}`;
    }
  }

  return (
    <section
      aria-label="Kalender Hijriyah Abadi dan Pasaran Jawa"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
    >
      {/* Toolbar */}
      <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Calendar System Switcher */}
          <div
            role="tablist"
            aria-label="Basis kalender"
            className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-lg"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'masehi'}
              onClick={() => onModeChange('masehi')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'masehi'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Basis Masehi
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'hijri'}
              onClick={() => onModeChange('hijri')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'hijri'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Basis Hijriyah
            </button>
          </div>

          {/* Inline Hijri Offset Adjustment (-3 to +3) */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
              Selisih Hijriyah
            </span>
            <div className="inline-flex items-center border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800/60">
              <button
                type="button"
                aria-label="Kurangi selisih tanggal Hijriyah"
                disabled={hijriOffset <= -3}
                onClick={() => onChangeHijriOffset(Math.max(-3, hijriOffset - 1))}
                className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white disabled:opacity-35 cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-2.5 text-xs font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 min-w-[4.5rem] text-center">
                {hijriOffset > 0 ? `+${hijriOffset}` : hijriOffset} hari
              </span>
              <button
                type="button"
                aria-label="Tambah selisih tanggal Hijriyah"
                disabled={hijriOffset >= 3}
                onClick={() => onChangeHijriOffset(Math.min(3, hijriOffset + 1))}
                className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white disabled:opacity-35 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
            {hijriOffset !== 0 && (
              <button
                type="button"
                onClick={() => onChangeHijriOffset(0)}
                title="Reset selisih ke 0 hari"
                className="p-1.5 text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Month / Year Perpetual Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              {monthNames[viewMonth - 1]} {viewYear}
              {mode === 'hijri' ? ' H' : ''}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {secondaryRangeLabel}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Pilih bulan"
              value={viewMonth}
              onChange={(e) => onSelectMonth(Number(e.target.value))}
              className="h-9 px-2.5 text-xs sm:text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              {monthNames.map((name, idx) => (
                <option key={name} value={idx + 1}>
                  {name}
                </option>
              ))}
            </select>

            <input
              type="number"
              aria-label="Pilih tahun abadi"
              min={mode === 'hijri' ? 1 : 622}
              max={mode === 'hijri' ? 3000 : 3500}
              value={viewYear}
              onChange={(e) => {
                const parsed = parseInt(e.target.value, 10);
                if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 3500) {
                  onSelectYear(parsed);
                }
              }}
              className="h-9 w-20 px-2.5 text-xs sm:text-sm font-mono tabular-nums bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />

            <div className="inline-flex items-center border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
              <button
                type="button"
                aria-label="Bulan sebelumnya"
                onClick={onPrevMonth}
                className="h-9 px-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onGoToday}
                className="h-9 px-3 text-xs font-medium border-x border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Hari Ini
              </button>
              <button
                type="button"
                aria-label="Bulan berikutnya"
                onClick={onNextMonth}
                className="h-9 px-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Weekday Header */}
      <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
        {WEEKDAYS_SHORT_ID.map((dayName, idx) => (
          <div
            key={dayName}
            className={`py-2.5 text-center text-xs font-semibold tracking-wide ${
              idx === 5
                ? 'text-emerald-700 dark:text-emerald-400'
                : idx === 0
                  ? 'text-rose-700 dark:text-rose-400'
                  : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {dayName}
          </div>
        ))}
      </div>

      {/* 7-Column Perpetual Calendar Grid */}
      <div className="grid grid-cols-7 divide-x divide-y divide-slate-100 dark:divide-slate-800/80">
        {cells.map((cell) => {
          const isSelected = cell.jdn === selectedJdn;
          const primaryNum = mode === 'masehi' ? cell.gregorian.day : cell.hijri.day;
          const secondaryText =
            mode === 'masehi'
              ? `${cell.hijri.day} ${cell.hijri.monthName.slice(0, 3)}`
              : `${cell.gregorian.day} ${GREGORIAN_MONTHS_ID[cell.gregorian.month - 1].slice(0, 3)}`;

          const hasMajorEvent = cell.events.some((e) => e.category === 'hari-besar');
          const hasSunnahOrOther = cell.events.length > 0 && !hasMajorEvent;

          return (
            <button
              key={cell.jdn}
              type="button"
              onClick={() => onSelectDay(cell)}
              className={`group relative min-h-[78px] sm:min-h-[96px] p-2 sm:p-2.5 text-left flex flex-col justify-between transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-600 ${
                isSelected
                  ? 'bg-emerald-50/90 dark:bg-emerald-950/50 ring-2 ring-inset ring-emerald-700 dark:ring-emerald-500'
                  : cell.isToday
                    ? 'bg-amber-50/70 dark:bg-amber-950/25'
                    : cell.isCurrentMonth
                      ? 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      : 'bg-slate-50/60 dark:bg-slate-950/50 text-slate-400 dark:text-slate-600 hover:bg-slate-100/70 dark:hover:bg-slate-900'
              }`}
            >
              <div className="flex items-start justify-between gap-1 w-full">
                <span
                  className={`text-base sm:text-xl font-bold font-mono tabular-nums leading-none ${
                    !cell.isCurrentMonth
                      ? 'text-slate-400 dark:text-slate-600'
                      : cell.isToday
                        ? 'text-amber-800 dark:text-amber-300'
                        : cell.isFriday
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : cell.gregorian.day && (cell.jdn + 1) % 7 === 0
                            ? 'text-rose-700 dark:text-rose-400'
                            : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {primaryNum}
                </span>

                <span
                  className={`text-[10px] sm:text-xs font-mono tabular-nums truncate ${
                    cell.isCurrentMonth
                      ? 'text-slate-500 dark:text-slate-400'
                      : 'text-slate-400 dark:text-slate-600'
                  }`}
                >
                  {secondaryText}
                </span>
              </div>

              <div className="mt-auto pt-1.5 flex items-end justify-between gap-1 w-full">
                <span
                  className={`text-[11px] sm:text-xs font-medium truncate ${
                    cell.isCurrentMonth
                      ? isSelected
                        ? 'text-emerald-900 dark:text-emerald-200'
                        : 'text-slate-600 dark:text-slate-300'
                      : 'text-slate-400 dark:text-slate-600'
                  }`}
                >
                  {cell.javanese.pasaran}
                </span>

                {hasMajorEvent && (
                  <span
                    aria-label="Hari Besar Islam"
                    className="text-[10px] font-semibold text-amber-700 dark:text-amber-400 shrink-0"
                    title={cell.events.map((e) => e.title).join(', ')}
                  >
                    ★
                  </span>
                )}
                {hasSunnahOrOther && (
                  <span
                    aria-label="Penanda Puasa / Peringatan"
                    className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 shrink-0"
                    title={cell.events.map((e) => e.title).join(', ')}
                  >
                    ◆
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Legend Footer (clean unboxed text) */}
      <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex flex-wrap items-center gap-4">
          <span>
            <span className="text-amber-700 dark:text-amber-400 font-semibold mr-1">★</span>
            Hari Besar Islam
          </span>
          <span>
            <span className="text-emerald-700 dark:text-emerald-400 font-semibold mr-1">◆</span>
            Puasa Sunnah / Ayyamul Bidh
          </span>
          <span>
            <span className="text-emerald-700 dark:text-emerald-400 font-semibold mr-1">Jumat</span>
            Hari Utama
          </span>
        </div>
        <span className="font-mono tabular-nums">
          Pasaran Jawa · Siklus Pancawara
        </span>
      </div>
    </section>
  );
}
