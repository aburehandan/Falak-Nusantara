import { useEffect, useMemo, useState } from 'react';
import { CalendarGrid } from './components/CalendarGrid';
import { ConverterQiblaView } from './components/ConverterQiblaView';
import { DayInspectorPanel } from './components/DayInspectorPanel';
import { MonthlyScheduleView } from './components/MonthlyScheduleView';
import { PrayerSchedulePanel } from './components/PrayerSchedulePanel';
import { SettingsView } from './components/SettingsView';
import { TopBar } from './components/TopBar';
import {
  GREGORIAN_MONTHS_ID,
  buildGregorianMonthGrid,
  buildHijriMonthGrid,
  getJavaneseDate,
  gregorianToJdn,
  jdnToGregorian,
  jdnToHijri,
} from './lib/hijri';
import {
  INDONESIAN_CITIES,
  calculatePrayerTimes,
  estimateTimezoneFromLongitude,
  findNearestCityName,
} from './lib/prayerTimes';
import type { ActiveTab, AppSettings, CalendarCellData, CalendarMode } from './types/calendar';

const STORAGE_KEY = 'falak-nusantara-settings-v1';

const DEFAULT_SETTINGS: AppSettings = {
  hijriOffset: 0,
  maghribTransition: false,
  prayerMethod: 'kemenag',
  asrMadhab: 'shafii',
  ihtiyatMinutes: 2,
  theme: 'light',
  location: INDONESIAN_CITIES[0], // Jakarta default until GPS detected
};

function loadInitialSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      location: parsed.location
        ? { ...DEFAULT_SETTINGS.location, ...parsed.location }
        : DEFAULT_SETTINGS.location,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(loadInitialSettings);
  const [activeTab, setActiveTab] = useState<ActiveTab>('kalender');
  const [calendarMode, setCalendarMode] = useState<CalendarMode>('masehi');

  // Live clock updated every second for prayer countdown and Maghrib transition
  const [now, setNow] = useState<Date>(() => new Date());
  const [isDetectingGps, setIsDetectingGps] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Persist settings and sync Tailwind .dark class on <html>
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore quota errors
    }
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
  }, [settings]);

  // Compute current civil date & time in active location's timezone
  const { civilJdn, nowMinutes, secondsLeftInMinute } = useMemo(() => {
    const utcMs = now.getTime();
    const locMs = utcMs + settings.location.timezoneOffset * 3600 * 1000;
    const locDate = new Date(locMs);
    const y = locDate.getUTCFullYear();
    const m = locDate.getUTCMonth() + 1;
    const d = locDate.getUTCDate();
    const hh = locDate.getUTCHours();
    const mm = locDate.getUTCMinutes();
    const ss = locDate.getUTCSeconds();
    return {
      civilJdn: gregorianToJdn(y, m, d),
      nowMinutes: hh * 60 + mm,
      secondsLeftInMinute: 60 - ss,
    };
  }, [now, settings.location.timezoneOffset]);

  // Today's prayer times (to check Maghrib transition if enabled)
  const todayCivilPrayerTimes = useMemo(
    () =>
      calculatePrayerTimes(
        civilJdn,
        settings.location,
        settings.prayerMethod,
        settings.asrMadhab,
        settings.ihtiyatMinutes
      ),
    [
      civilJdn,
      settings.location,
      settings.prayerMethod,
      settings.asrMadhab,
      settings.ihtiyatMinutes,
    ]
  );

  const isAfterMaghrib =
    settings.maghribTransition &&
    todayCivilPrayerTimes.minutes.maghrib >= 0 &&
    nowMinutes >= todayCivilPrayerTimes.minutes.maghrib;

  // Effective Today JDN for Hijri/Pasaran header if Maghrib transition is enabled
  const todayHijriJdn = isAfterMaghrib ? civilJdn + 1 : civilJdn;

  const initG = jdnToGregorian(civilJdn);
  const [viewYear, setViewYear] = useState(initG.year);
  const [viewMonth, setViewMonth] = useState(initG.month);
  const [selectedJdn, setSelectedJdn] = useState(civilJdn);

  const handleUpdateSettings = (next: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...next }));
  };

  const handleDetectGps = () => {
    if (!('geolocation' in navigator)) {
      setGpsError('Browser tidak mendukung fitur Geolocation GPS.');
      return;
    }

    setIsDetectingGps(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lng = Number(pos.coords.longitude.toFixed(5));
        const tz = estimateTimezoneFromLongitude(lng);
        const label = findNearestCityName(lat, lng);
        handleUpdateSettings({
          location: {
            name: label,
            latitude: lat,
            longitude: lng,
            timezoneOffset: tz,
            source: 'gps',
            elevation: pos.coords.altitude ? Math.max(0, Math.round(pos.coords.altitude)) : 0,
          },
        });
        setIsDetectingGps(false);
      },
      (err) => {
        setIsDetectingGps(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGpsError('Izin akses GPS ditolak. Anda dapat memilih kota atau isi koordinat manual.');
        } else {
          setGpsError('Gagal mendapatkan koordinat GPS. Silakan coba lagi atau pilih kota manual.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  const handleModeChange = (nextMode: CalendarMode) => {
    if (nextMode === calendarMode) return;
    setCalendarMode(nextMode);
    if (nextMode === 'hijri') {
      const h = jdnToHijri(selectedJdn, settings.hijriOffset);
      setViewYear(h.year);
      setViewMonth(h.month);
    } else {
      const g = jdnToGregorian(selectedJdn);
      setViewYear(g.year);
      setViewMonth(g.month);
    }
  };

  const handlePrevMonth = () => {
    if (viewMonth === 1) {
      setViewMonth(12);
      setViewYear((y) => Math.max(1, y - 1));
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 12) {
      setViewMonth(1);
      setViewYear((y) => Math.min(3500, y + 1));
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleGoToday = () => {
    setSelectedJdn(civilJdn);
    if (calendarMode === 'masehi') {
      const g = jdnToGregorian(civilJdn);
      setViewYear(g.year);
      setViewMonth(g.month);
    } else {
      const h = jdnToHijri(todayHijriJdn, settings.hijriOffset);
      setViewYear(h.year);
      setViewMonth(h.month);
    }
  };

  const handleJumpToCalendarDate = (jdn: number) => {
    setSelectedJdn(jdn);
    if (calendarMode === 'masehi') {
      const g = jdnToGregorian(jdn);
      setViewYear(g.year);
      setViewMonth(g.month);
    } else {
      const h = jdnToHijri(jdn, settings.hijriOffset);
      setViewYear(h.year);
      setViewMonth(h.month);
    }
    setActiveTab('kalender');
  };

  const calendarCells = useMemo(() => {
    if (calendarMode === 'masehi') {
      return buildGregorianMonthGrid(viewYear, viewMonth, settings.hijriOffset, civilJdn);
    }
    return buildHijriMonthGrid(viewYear, viewMonth, settings.hijriOffset, civilJdn);
  }, [calendarMode, viewYear, viewMonth, settings.hijriOffset, civilJdn]);

  const selectedCell: CalendarCellData = useMemo(() => {
    const found = calendarCells.find((c) => c.jdn === selectedJdn);
    if (found) return found;
    const g = jdnToGregorian(selectedJdn);
    const h = jdnToHijri(selectedJdn, settings.hijriOffset);
    const j = getJavaneseDate(selectedJdn, h);
    const weekday = (((selectedJdn + 1) % 7) + 7) % 7;
    return {
      gregorian: g,
      hijri: h,
      javanese: j,
      jdn: selectedJdn,
      isCurrentMonth: true,
      isToday: selectedJdn === civilJdn,
      isFriday: weekday === 5,
      events: [],
    };
  }, [calendarCells, selectedJdn, settings.hijriOffset, civilJdn]);

  const selectedPrayerTimes = useMemo(
    () =>
      calculatePrayerTimes(
        selectedJdn,
        settings.location,
        settings.prayerMethod,
        settings.asrMadhab,
        settings.ihtiyatMinutes
      ),
    [
      selectedJdn,
      settings.location,
      settings.prayerMethod,
      settings.asrMadhab,
      settings.ihtiyatMinutes,
    ]
  );

  // Today's banner summary (respects Maghrib transition setting if enabled)
  const todayHijri = jdnToHijri(todayHijriJdn, settings.hijriOffset);
  const todayGreg = jdnToGregorian(civilJdn);
  const todayJava = getJavaneseDate(todayHijriJdn, todayHijri);

  const selectedDateLabel = `${selectedCell.javanese.saptawara}, ${selectedCell.gregorian.day} ${GREGORIAN_MONTHS_ID[selectedCell.gregorian.month - 1]} ${selectedCell.gregorian.year}`;

  const currentLocalTimeStr = useMemo(() => {
    const hh = Math.floor(nowMinutes / 60) % 24;
    const mm = nowMinutes % 60;
    const ss = 60 - secondsLeftInMinute;
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss === 60 ? 0 : ss).padStart(2, '0')}`;
  }, [nowMinutes, secondsLeftInMinute]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onDetectGps={handleDetectGps}
        isDetectingGps={isDetectingGps}
      />

      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Today's Focal Summary Strip */}
        <section
          aria-label="Ringkasan Hari Ini"
          className="no-print bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-5 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
        >
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Hari Ini · {settings.location.name}
              {isAfterMaghrib ? ' · Sudah Memasuki Waktu Maghrib' : ''}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 mt-0.5 text-balance">
              {todayJava.saptawara} {todayJava.pasaran}, {todayHijri.day} {todayHijri.monthName}{' '}
              {todayHijri.year} H
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5 font-mono tabular-nums">
              {todayGreg.day} {GREGORIAN_MONTHS_ID[todayGreg.month - 1]} {todayGreg.year} M ·{' '}
              {todayHijri.day} {todayJava.javaneseMonthName} {todayJava.javaneseYear} ({todayJava.tahunPasaran}) · Neptu{' '}
              {todayJava.totalNeptu}
            </p>
          </div>

          <div className="flex items-center gap-6 shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100 dark:border-slate-800">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Waktu Lokal</div>
              <div className="text-xl sm:text-2xl font-mono font-bold tabular-nums text-slate-900 dark:text-slate-50">
                {currentLocalTimeStr}
              </div>
            </div>
            <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" aria-hidden="true" />
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Maghrib Hari Ini</div>
              <div className="text-xl sm:text-2xl font-mono font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                {todayCivilPrayerTimes.maghrib}
              </div>
            </div>
          </div>
        </section>

        {/* Active View Content */}
        {activeTab === 'kalender' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8">
              <CalendarGrid
                mode={calendarMode}
                onModeChange={handleModeChange}
                viewYear={viewYear}
                viewMonth={viewMonth}
                onPrevMonth={handlePrevMonth}
                onNextMonth={handleNextMonth}
                onSelectMonth={setViewMonth}
                onSelectYear={setViewYear}
                onGoToday={handleGoToday}
                cells={calendarCells}
                selectedJdn={selectedJdn}
                onSelectDay={(cell) => {
                  setSelectedJdn(cell.jdn);
                  if (!cell.isCurrentMonth) {
                    if (calendarMode === 'masehi') {
                      setViewYear(cell.gregorian.year);
                      setViewMonth(cell.gregorian.month);
                    } else {
                      setViewYear(cell.hijri.year);
                      setViewMonth(cell.hijri.month);
                    }
                  }
                }}
                hijriOffset={settings.hijriOffset}
                onChangeHijriOffset={(offset) =>
                  handleUpdateSettings({ hijriOffset: offset })
                }
              />
            </div>

            <div className="lg:col-span-4 space-y-6">
              <PrayerSchedulePanel
                prayerTimes={selectedPrayerTimes}
                location={settings.location}
                methodId={settings.prayerMethod}
                selectedDateLabel={selectedDateLabel}
                isSelectedToday={selectedJdn === civilJdn}
                nowMinutes={nowMinutes}
                secondsLeftInMinute={secondsLeftInMinute}
                onDetectGps={handleDetectGps}
                isDetectingGps={isDetectingGps}
                gpsError={gpsError}
                onOpenLocationSettings={() => setActiveTab('pengaturan')}
              />

              <DayInspectorPanel
                cell={selectedCell}
                hijriOffset={settings.hijriOffset}
              />
            </div>
          </div>
        )}

        {activeTab === 'bulanan' && (
          <MonthlyScheduleView
            mode={calendarMode}
            viewYear={viewYear}
            viewMonth={viewMonth}
            todayJdn={civilJdn}
            settings={settings}
            onSelectDateJdn={handleJumpToCalendarDate}
          />
        )}

        {activeTab === 'konverter' && (
          <ConverterQiblaView
            settings={settings}
            initialJdn={selectedJdn}
            onJumpToCalendarDate={handleJumpToCalendarDate}
          />
        )}

        {activeTab === 'pengaturan' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onDetectGps={handleDetectGps}
            isDetectingGps={isDetectingGps}
            gpsError={gpsError}
          />
        )}
      </main>

      <footer className="no-print border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 mt-10">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span>Falak Nusantara · Kalender Hijriyah Abadi, Pasaran Jawa & Waktu Sholat GPS</span>
          <span>Hisab astronomis posisi matahari & konversi JDN</span>
        </div>
      </footer>
    </div>
  );
}
