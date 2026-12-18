import { useState } from 'react';
import { LocateFixed, Moon, Sun, Check } from 'lucide-react';
import { INDONESIAN_CITIES, PRAYER_METHODS } from '../lib/prayerTimes';
import type {
  AppSettings,
  AsrMadhab,
  LocationConfig,
  PrayerMethodId,
} from '../types/calendar';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (next: Partial<AppSettings>) => void;
  onDetectGps: () => void;
  isDetectingGps: boolean;
  gpsError: string | null;
}

export function SettingsView({
  settings,
  onUpdateSettings,
  onDetectGps,
  isDetectingGps,
  gpsError,
}: SettingsViewProps) {
  const [manualName, setManualName] = useState(settings.location.name);
  const [manualLat, setManualLat] = useState(String(settings.location.latitude));
  const [manualLng, setManualLng] = useState(String(settings.location.longitude));
  const [manualTz, setManualTz] = useState(String(settings.location.timezoneOffset));
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSelectPresetCity = (city: LocationConfig) => {
    setManualName(city.name);
    setManualLat(String(city.latitude));
    setManualLng(String(city.longitude));
    setManualTz(String(city.timezoneOffset));
    onUpdateSettings({ location: city });
  };

  const handleApplyManualCoords = (e: React.FormEvent) => {
    e.preventDefault();
    const lat = parseFloat(manualLat);
    const lng = parseFloat(manualLng);
    const tz = parseFloat(manualTz);

    if (
      Number.isNaN(lat) ||
      Number.isNaN(lng) ||
      Number.isNaN(tz) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      return;
    }

    onUpdateSettings({
      location: {
        name: manualName.trim() || 'Koordinat Manual',
        latitude: lat,
        longitude: lng,
        timezoneOffset: tz,
        source: 'manual',
      },
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Hijriyah Adjustment & Theme */}
      <div className="lg:col-span-6 space-y-6">
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
              Pengaturan Selisih Tanggal Hijriyah
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              Sesuaikan tanggal Hijriyah dari <span className="font-mono">-3</span> hingga{' '}
              <span className="font-mono">+3</span> hari untuk menyelaraskan hisab aritmetika
              dengan keputusan Sidang Isbat / rukyatul hilal setempat.
            </p>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {[-3, -2, -1, 0, 1, 2, 3].map((offset) => {
              const active = settings.hijriOffset === offset;
              return (
                <button
                  key={offset}
                  type="button"
                  onClick={() => onUpdateSettings({ hijriOffset: offset })}
                  className={`py-2.5 text-sm font-mono font-semibold tabular-nums rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'bg-emerald-700 text-white border-emerald-700 dark:bg-emerald-600 dark:border-emerald-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  {offset > 0 ? `+${offset}` : offset}
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4">
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Peralihan Hari Hijriyah Saat Maghrib
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                Dalam penanggalan Islam dan Jawa, pergantian tanggal dimulai saat matahari
                terbenam (Maghrib). Aktifkan opsi ini agar penanda "Hari Ini" mengikuti waktu
                Maghrib sesuai koordinat GPS Anda.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.maghribTransition}
              onClick={() =>
                onUpdateSettings({ maghribTransition: !settings.maghribTransition })
              }
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                settings.maghribTransition
                  ? 'bg-emerald-700 dark:bg-emerald-500'
                  : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  settings.maghribTransition ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </section>

        {/* Prayer Method & Theme */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
              Metode Hisab Waktu Sholat & Tampilan
            </h2>
          </div>

          <div className="space-y-3">
            <label
              htmlFor="prayer-method-select"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Kriteria Sudut Subuh & Isya
            </label>
            <select
              id="prayer-method-select"
              value={settings.prayerMethod}
              onChange={(e) =>
                onUpdateSettings({ prayerMethod: e.target.value as PrayerMethodId })
              }
              className="w-full h-10 px-3 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            >
              {Object.values(PRAYER_METHODS).map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {PRAYER_METHODS[settings.prayerMethod].description}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Mazhab Waktu Ashar
              </span>
              <div className="grid grid-cols-2 gap-2">
                {(['shafii', 'hanafi'] as AsrMadhab[]).map((madhab) => (
                  <button
                    key={madhab}
                    type="button"
                    onClick={() => onUpdateSettings({ asrMadhab: madhab })}
                    className={`py-2 px-3 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      settings.asrMadhab === madhab
                        ? 'bg-emerald-700 text-white border-emerald-700 dark:bg-emerald-600 dark:border-emerald-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {madhab === 'shafii' ? 'Syafi’i (1×)' : 'Hanafi (2×)'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="ihtiyat-input"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2"
              >
                Ihtiyat / Pengaman (Menit)
              </label>
              <input
                id="ihtiyat-input"
                type="number"
                min={0}
                max={5}
                value={settings.ihtiyatMinutes}
                onChange={(e) =>
                  onUpdateSettings({
                    ihtiyatMinutes: Math.min(5, Math.max(0, Number(e.target.value))),
                  })
                }
                className="w-full h-9 px-3 text-sm font-mono tabular-nums bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Tema Antarmuka
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Pilih mode terang atau gelap
              </div>
            </div>
            <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => onUpdateSettings({ theme: 'light' })}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  settings.theme === 'light'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Terang</span>
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ theme: 'dark' })}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  settings.theme === 'dark'
                    ? 'bg-slate-900 text-slate-50 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Gelap</span>
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Right Column: GPS Coordinates & City Presets */}
      <section className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
              Koordinat GPS & Lokasi Sholat
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Gunakan sensor GPS perangkat, pilih daftar kota, atau masukkan Lintang & Bujur
              secara manual.
            </p>
          </div>
          <button
            type="button"
            onClick={onDetectGps}
            disabled={isDetectingGps}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LocateFixed className="w-4 h-4" aria-hidden="true" />
            <span>{isDetectingGps ? 'Mendeteksi...' : 'Ambil Koordinat GPS'}</span>
          </button>
        </div>

        {gpsError && (
          <p className="text-xs text-rose-700 dark:text-rose-400">{gpsError}</p>
        )}

        <div>
          <label
            htmlFor="city-preset-select"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2"
          >
            Pilih Kota Referensi
          </label>
          <select
            id="city-preset-select"
            value={
              INDONESIAN_CITIES.find((c) => c.name === settings.location.name)?.name ?? ''
            }
            onChange={(e) => {
              const found = INDONESIAN_CITIES.find((c) => c.name === e.target.value);
              if (found) handleSelectPresetCity(found);
            }}
            className="w-full h-10 px-3 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
          >
            <option value="" disabled>
              {settings.location.source === 'gps' || settings.location.source === 'manual'
                ? `${settings.location.name} (Kustom / GPS)`
                : 'Pilih kota...'}
            </option>
            {INDONESIAN_CITIES.map((city) => (
              <option key={city.name} value={city.name}>
                {city.name}
              </option>
            ))}
          </select>
        </div>

        <form
          onSubmit={handleApplyManualCoords}
          className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4"
        >
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Input Koordinat Manual
          </div>

          <div>
            <label
              htmlFor="manual-name"
              className="block text-xs text-slate-500 dark:text-slate-400 mb-1"
            >
              Label Lokasi
            </label>
            <input
              id="manual-name"
              type="text"
              value={manualName}
              onChange={(e) => setManualName(e.target.value)}
              className="w-full h-9 px-3 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="manual-lat"
                className="block text-xs text-slate-500 dark:text-slate-400 mb-1"
              >
                Lintang (Latitude)
              </label>
              <input
                id="manual-lat"
                type="number"
                step="0.0001"
                min={-90}
                max={90}
                value={manualLat}
                onChange={(e) => setManualLat(e.target.value)}
                className="w-full h-9 px-3 text-sm font-mono tabular-nums bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="manual-lng"
                className="block text-xs text-slate-500 dark:text-slate-400 mb-1"
              >
                Bujur (Longitude)
              </label>
              <input
                id="manual-lng"
                type="number"
                step="0.0001"
                min={-180}
                max={180}
                value={manualLng}
                onChange={(e) => setManualLng(e.target.value)}
                className="w-full h-9 px-3 text-sm font-mono tabular-nums bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="manual-tz"
                className="block text-xs text-slate-500 dark:text-slate-400 mb-1"
              >
                Zona Waktu (UTC)
              </label>
              <input
                id="manual-tz"
                type="number"
                step="0.5"
                min={-12}
                max={14}
                value={manualTz}
                onChange={(e) => setManualTz(e.target.value)}
                className="w-full h-9 px-3 text-sm font-mono tabular-nums bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              Terapkan Koordinat
            </button>
            {savedNotice && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                Koordinat disimpan
              </span>
            )}
          </div>
        </form>
      </section>
    </div>
  );
}
