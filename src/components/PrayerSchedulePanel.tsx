import { MapPin, LocateFixed, SlidersHorizontal, Clock } from 'lucide-react';
import { PRAYER_METHODS } from '../lib/prayerTimes';
import type {
  LocationConfig,
  PrayerMethodId,
  PrayerTimesResult,
} from '../types/calendar';

interface PrayerSchedulePanelProps {
  prayerTimes: PrayerTimesResult;
  location: LocationConfig;
  methodId: PrayerMethodId;
  selectedDateLabel: string;
  isSelectedToday: boolean;
  nowMinutes: number; // Current minutes since midnight in location timezone
  secondsLeftInMinute: number;
  onDetectGps: () => void;
  isDetectingGps: boolean;
  gpsError: string | null;
  onOpenLocationSettings: () => void;
}

type PrayerKey = 'imsak' | 'subuh' | 'terbit' | 'dhuha' | 'dzuhur' | 'ashar' | 'maghrib' | 'isya';

const PRAYER_ROWS: { key: PrayerKey; label: string; isMandatory: boolean }[] = [
  { key: 'imsak', label: 'Imsak', isMandatory: false },
  { key: 'subuh', label: 'Subuh', isMandatory: true },
  { key: 'terbit', label: 'Terbit', isMandatory: false },
  { key: 'dhuha', label: 'Dhuha', isMandatory: false },
  { key: 'dzuhur', label: 'Dzuhur', isMandatory: true },
  { key: 'ashar', label: 'Ashar', isMandatory: true },
  { key: 'maghrib', label: 'Maghrib', isMandatory: true },
  { key: 'isya', label: 'Isya', isMandatory: true },
];

export function PrayerSchedulePanel({
  prayerTimes,
  location,
  methodId,
  selectedDateLabel,
  isSelectedToday,
  nowMinutes,
  secondsLeftInMinute,
  onDetectGps,
  isDetectingGps,
  gpsError,
  onOpenLocationSettings,
}: PrayerSchedulePanelProps) {
  // Find next mandatory/notable prayer for today
  const trackableKeys: PrayerKey[] = ['subuh', 'terbit', 'dzuhur', 'ashar', 'maghrib', 'isya'];
  let nextPrayerKey: PrayerKey = 'subuh';
  let diffMinutes = 0;

  if (isSelectedToday) {
    const found = trackableKeys.find((k) => prayerTimes.minutes[k] > nowMinutes);
    if (found) {
      nextPrayerKey = found;
      diffMinutes = prayerTimes.minutes[found] - nowMinutes;
    } else {
      nextPrayerKey = 'subuh';
      diffMinutes = 1440 - nowMinutes + prayerTimes.minutes.subuh;
    }
  }

  const totalSecRemaining = Math.max(0, diffMinutes * 60 - (60 - secondsLeftInMinute));
  const remH = Math.floor(totalSecRemaining / 3600);
  const remM = Math.floor((totalSecRemaining % 3600) / 60);
  const remS = totalSecRemaining % 60;
  const countdownText = `${String(remH).padStart(2, '0')}:${String(remM).padStart(2, '0')}:${String(remS).padStart(2, '0')}`;

  const nextLabel = PRAYER_ROWS.find((r) => r.key === nextPrayerKey)?.label ?? 'Subuh';
  const tzLabel =
    location.timezoneOffset === 7
      ? 'WIB'
      : location.timezoneOffset === 8
        ? 'WITA'
        : location.timezoneOffset === 9
          ? 'WIT'
          : `UTC${location.timezoneOffset >= 0 ? '+' : ''}${location.timezoneOffset}`;

  return (
    <section
      aria-label="Jadwal Waktu Sholat GPS"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
    >
      {/* Header & GPS Coordinate Readout */}
      <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
              Jadwal Waktu Sholat
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {selectedDateLabel} · {PRAYER_METHODS[methodId].shortName}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenLocationSettings}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ubah Lokasi</span>
          </button>
        </div>

        {/* Location & Coordinates */}
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
              <MapPin className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
              <span className="truncate">{location.name}</span>
            </div>
            <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-0.5">
              {location.latitude.toFixed(4)}°, {location.longitude.toFixed(4)}° · {tzLabel}
            </div>
          </div>

          <button
            type="button"
            onClick={onDetectGps}
            disabled={isDetectingGps}
            title="Perbarui koordinat GPS perangkat"
            className="p-2 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 rounded-lg transition-colors shrink-0 cursor-pointer"
          >
            <LocateFixed className="w-4 h-4" />
          </button>
        </div>

        {gpsError && (
          <p className="mt-2 text-xs text-rose-700 dark:text-rose-400">
            {gpsError}
          </p>
        )}

        {/* Next Prayer Countdown (when viewing Today) */}
        {isSelectedToday && (
          <div className="mt-3 px-3 py-2.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 rounded-lg flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-900 dark:text-emerald-200">
              <Clock className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              <span>Menuju {nextLabel}</span>
            </div>
            <span className="text-sm font-mono font-bold tabular-nums text-emerald-800 dark:text-emerald-300">
              -{countdownText}
            </span>
          </div>
        )}
      </div>

      {/* Tabular Prayer Rows */}
      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {PRAYER_ROWS.map((row) => {
          const isNext = isSelectedToday && row.key === nextPrayerKey;
          const timeVal = prayerTimes[row.key];
          return (
            <div
              key={row.key}
              className={`px-4 sm:px-5 py-2.5 flex items-center justify-between gap-4 transition-colors ${
                isNext
                  ? 'bg-emerald-50/70 dark:bg-emerald-950/30'
                  : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className={`text-sm ${
                    isNext
                      ? 'font-bold text-emerald-900 dark:text-emerald-200'
                      : row.isMandatory
                        ? 'font-semibold text-slate-800 dark:text-slate-100'
                        : 'font-normal text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {row.label}
                </span>
                {isNext && (
                  <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                    · Berikutnya
                  </span>
                )}
              </div>
              <span
                className={`text-sm font-mono tabular-nums ${
                  isNext
                    ? 'font-bold text-emerald-800 dark:text-emerald-300'
                    : row.isMandatory
                      ? 'font-semibold text-slate-900 dark:text-slate-100'
                      : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {timeVal}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
