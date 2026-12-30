import { useState } from 'react';
import { Check, ChevronRight, Globe, Palette, X } from 'lucide-react';
import { LANGUAGE_OPTIONS, type AppSettings, type ThemeMode } from '../types/travel';
import { TRANSLATIONS } from '../i18n/translations';

interface SettingsScreenProps {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
}

export function SettingsScreen({ settings, onUpdateSettings }: SettingsScreenProps) {
  const t = TRANSLATIONS[settings.language];
  const [showLangModal, setShowLangModal] = useState(false);

  const currentLangOption =
    LANGUAGE_OPTIONS.find((opt) => opt.id === settings.language) ?? LANGUAGE_OPTIONS[0];

  return (
    <div className="max-w-xl space-y-5 pb-8">
      <h1 className="text-2xl font-bold text-[#0B1D3A] dark:text-[#F0F5FC]">
        {t.settings.title}
      </h1>

      {/* Theme */}
      <section className="space-y-3 rounded-3xl border border-slate-200/80 bg-white/95 p-5 shadow-sm dark:border-[#1B3358] dark:bg-[#0D1E38]">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F2542D]/12 text-[#F2542D] dark:bg-[#FF6B3D]/18 dark:text-[#FF7E52]">
            <Palette className="h-4 w-4" />
          </span>
          <h2 className="text-base font-semibold text-[#0B1D3A] dark:text-[#F0F5FC]">
            {t.settings.themeTitle}
          </h2>
        </div>

        <div className="grid grid-cols-3 gap-1 rounded-2xl bg-[#EDF2F8] p-1 dark:bg-[#071324]">
          {([
            { id: 'light', label: t.settings.themeLight },
            { id: 'dark', label: t.settings.themeDark },
            { id: 'system', label: t.settings.themeSystem },
          ] as { id: ThemeMode; label: string }[]).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => onUpdateSettings({ theme: mode.id })}
              className={`min-h-[42px] rounded-xl px-3 py-2 text-sm font-semibold transition-all ${
                settings.theme === mode.id
                  ? 'bg-[#0B1D3A] text-white shadow-sm dark:bg-[#F2542D] dark:text-white'
                  : 'text-[#4D607D] hover:text-[#0B1D3A] dark:text-[#A3B8D6] dark:hover:text-white'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </section>

      {/* Multi-option Language Picker Trigger */}
      <section className="space-y-3 rounded-3xl border border-slate-200/80 bg-white/95 p-5 shadow-sm dark:border-[#1B3358] dark:bg-[#0D1E38]">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B1D3A]/10 text-[#0B1D3A] dark:bg-[#1E3F73]/50 dark:text-[#9CC2F0]">
            <Globe className="h-4 w-4" />
          </span>
          <h2 className="text-base font-semibold text-[#0B1D3A] dark:text-[#F0F5FC]">
            {t.settings.languageTitle}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setShowLangModal(true)}
          className="flex min-h-[54px] w-full items-center justify-between rounded-2xl border border-slate-200 bg-[#F4F7FC] px-4 py-3 text-left transition-colors hover:border-[#0B1D3A]/35 hover:bg-[#EAF0F8] dark:border-[#1B3358] dark:bg-[#071324] dark:hover:border-[#FF6B3D]/50"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-10 items-center justify-center rounded-xl bg-[#F2542D] font-mono text-xs font-bold text-white shadow-sm">
              {currentLangOption.shortCode}
            </span>
            <div>
              <p className="text-sm font-semibold text-[#0B1D3A] dark:text-[#F0F5FC]">
                {currentLangOption.nativeLabel}
              </p>
              <p className="text-xs text-[#4D607D] dark:text-[#A3B8D6]">
                {t.settings.selectLanguage}
              </p>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-[#4D607D] dark:text-[#A3B8D6]" />
        </button>
      </section>

      {/* Short About */}
      <section className="space-y-3 rounded-3xl border border-slate-200/80 bg-white/95 p-5 shadow-sm dark:border-[#1B3358] dark:bg-[#0D1E38]">
        <div className="flex items-center gap-3">
          <img
            src="/assets/aistudio/Rovio_Seyahat_Haritas__Logosu_d03e687d.png"
            alt="ROVIO"
            className="h-11 w-11 shrink-0 rounded-2xl bg-white object-cover shadow-sm ring-1 ring-slate-200/80 dark:ring-white/15"
          />
          <div>
            <h2 className="text-base font-bold text-[#0B1D3A] dark:text-[#F0F5FC]">
              {t.appName}
            </h2>
            <p className="text-xs text-[#4D607D] dark:text-[#A3B8D6]">
              {t.settings.aboutTitle}
            </p>
          </div>
        </div>
        <p className="text-sm leading-relaxed text-[#4D607D] dark:text-[#A3B8D6]">
          {t.settings.aboutText}
        </p>
      </section>

      {/* Multi-option 7-Language Picker Modal */}
      {showLangModal && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setShowLangModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl dark:bg-[#0D1E38]"
          >
            <div className="flex items-center justify-between border-b border-white/10 bg-[#0B1D3A] px-5 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <Globe className="h-5 w-5 text-[#FF6B3D]" />
                <h3 className="text-base font-semibold">{t.settings.selectLanguage}</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowLangModal(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 hover:bg-white/25"
                aria-label={t.common.close}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[65vh] divide-y divide-slate-100 overflow-y-auto p-2 dark:divide-[#1B3358]">
              {LANGUAGE_OPTIONS.map((opt) => {
                const selected = settings.language === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      onUpdateSettings({ language: opt.id });
                      setShowLangModal(false);
                    }}
                    className={`flex min-h-[54px] w-full items-center justify-between rounded-2xl px-4 py-3 text-left transition-colors ${
                      selected
                        ? 'bg-[#0B1D3A]/8 text-[#0B1D3A] dark:bg-[#FF6B3D]/16 dark:text-[#FF7E52]'
                        : 'text-[#0B1D3A] hover:bg-slate-50 dark:text-[#F0F5FC] dark:hover:bg-[#13294B]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`flex h-9 w-10 items-center justify-center rounded-xl font-mono text-xs font-bold ${
                          selected
                            ? 'bg-[#F2542D] text-white shadow-sm'
                            : 'bg-[#EDF2F8] text-[#4D607D] dark:bg-[#132B4F] dark:text-[#A3B8D6]'
                        }`}
                      >
                        {opt.shortCode}
                      </span>
                      <span className="text-[15px] font-semibold">{opt.nativeLabel}</span>
                    </div>
                    {selected && (
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0B1D3A] text-white dark:bg-[#F2542D]">
                        <Check className="h-4 w-4" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
