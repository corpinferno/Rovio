import { useEffect, useState } from 'react';
import { Film, Luggage, Moon, Settings, Sun } from 'lucide-react';
import { useTravelStore } from './store/useTravelStore';
import { TRANSLATIONS } from './i18n/translations';
import type { TabId } from './types/travel';
import { HomeScreen } from './screens/HomeScreen';
import { TripsScreen } from './screens/TripsScreen';
import { VideosScreen } from './screens/VideosScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { TripFormModal } from './components/TripFormModal';

const ROVIO_LOGO_URL = '/assets/aistudio/Rovio_Seyahat_Haritas__Logosu_d03e687d.png';

export default function App() {
  const store = useTravelStore();
  const lang = store.settings.language;
  const t = TRANSLATIONS[lang];

  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [openTripDetailFlag, setOpenTripDetailFlag] = useState(false);
  const [showQuickCreate, setShowQuickCreate] = useState(false);
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('light');
  const [showSplash, setShowSplash] = useState(true);
  const [splashFading, setSplashFading] = useState(false);
  const [splashProgress, setSplashProgress] = useState(false);

  useEffect(() => {
    const startBar = window.requestAnimationFrame(() => setSplashProgress(true));
    const fadeTimer = window.setTimeout(() => setSplashFading(true), 1000);
    const hideTimer = window.setTimeout(() => setShowSplash(false), 1380);
    return () => {
      window.cancelAnimationFrame(startBar);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  useEffect(() => {
    const syncResolved = () => {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setResolvedTheme(
        store.settings.theme === 'dark' ||
          (store.settings.theme === 'system' && prefersDark)
          ? 'dark'
          : 'light'
      );
    };
    syncResolved();
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', syncResolved);
    return () => mq.removeEventListener('change', syncResolved);
  }, [store.settings.theme]);

  const innerNavItems: { id: Exclude<TabId, 'home'>; label: string; icon: typeof Luggage }[] = [
    { id: 'trips', label: t.nav.trips, icon: Luggage },
    { id: 'videos', label: t.nav.videos, icon: Film },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];

  const toggleQuickTheme = () => {
    store.updateSettings({ theme: resolvedTheme === 'dark' ? 'light' : 'dark' });
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeTab]);

  const latestUserVideo = store.videos.find((v) => v.id !== 'vid_europe_seed') ?? null;
  const latestVideoTrip = latestUserVideo
    ? store.trips.find((tr) => tr.id === latestUserVideo.tripId) ?? null
    : null;

  const isHome = activeTab === 'home';

  return (
    <div className="app-surface-bg min-h-dvh text-[#0B1D3A] dark:text-[#F0F5FC]">
      {/* Desktop Navigation Rail — Navy + Orange */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col justify-between border-r border-slate-200/80 bg-white/95 px-4 py-6 backdrop-blur-md lg:flex dark:border-[#1B3358] dark:bg-[#09162B]/95">
        <div className="space-y-7">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            aria-label="ROVIO"
            className={`flex w-full items-center justify-center rounded-2xl p-2 transition-all ${
              isHome
                ? 'bg-[#0B1D3A]/6 ring-2 ring-[#F2542D]/50 dark:bg-white/8 dark:ring-[#FF6B3D]/60'
                : 'hover:bg-slate-100 dark:hover:bg-[#102545]'
            }`}
          >
            <img
              src={ROVIO_LOGO_URL}
              alt="ROVIO"
              className="h-14 w-14 rounded-2xl bg-white object-cover shadow-sm"
            />
          </button>

          <nav className="space-y-1.5">
            {innerNavItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex min-h-[46px] w-full items-center gap-3 rounded-2xl px-3.5 text-sm font-semibold transition-all whitespace-nowrap ${
                    active
                      ? 'bg-[#0B1D3A] text-white shadow-md dark:bg-[#FF6B3D] dark:text-white'
                      : 'text-[#4D607D] hover:bg-[#EDF3FA] hover:text-[#0B1D3A] dark:text-[#A3B8D6] dark:hover:bg-[#12294B] dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={toggleQuickTheme}
          className="flex min-h-[42px] w-full items-center gap-3 rounded-2xl px-3.5 text-sm font-medium text-[#4D607D] transition-colors hover:bg-[#EDF3FA] dark:text-[#A3B8D6] dark:hover:bg-[#12294B]"
        >
          {resolvedTheme === 'dark' ? (
            <>
              <Sun className="h-4 w-4 text-[#FF8A5B]" />
              <span>{t.common.lightTheme}</span>
            </>
          ) : (
            <>
              <Moon className="h-4 w-4 text-[#0B1D3A]" />
              <span>{t.common.darkTheme}</span>
            </>
          )}
        </button>
      </aside>

      {/* Main Content — Home fits in a single clean viewport without header or scroll */}
      <main
        className={
          isHome
            ? 'mx-auto flex h-dvh max-w-5xl flex-col overflow-hidden px-3 pt-3 pb-[74px] sm:px-5 sm:pt-4 lg:mr-0 lg:ml-60 lg:max-w-[calc(100%-15rem)] lg:px-8 lg:py-5'
            : 'mx-auto max-w-6xl px-4 pt-5 pb-24 sm:px-6 lg:mr-0 lg:ml-60 lg:max-w-[calc(100%-15rem)] lg:px-10 lg:pt-8 lg:pb-10'
        }
      >
        {isHome ? (
          <HomeScreen
            latestVideoTrip={latestVideoTrip}
            theme={resolvedTheme}
            lang={lang}
            onCreateTrip={() => setShowQuickCreate(true)}
            onViewTrips={() => {
              setOpenTripDetailFlag(false);
              setActiveTab('trips');
            }}
            onViewVideos={() => setActiveTab('videos')}
          />
        ) : (
          <div className="mx-auto max-w-5xl">
            {activeTab === 'trips' && (
              <TripsScreen
                trips={store.trips}
                selectedTrip={store.selectedTrip}
                theme={resolvedTheme}
                lang={lang}
                startInDetail={openTripDetailFlag}
                onDetailShown={() => setOpenTripDetailFlag(false)}
                onSelectTrip={store.setSelectedTripId}
                onCreateTrip={store.createTrip}
                onUpdateTrip={store.updateTrip}
                onDeleteTrip={store.deleteTrip}
                onAddStop={store.addStop}
                onUpdateStop={store.updateStop}
                onDeleteStop={store.deleteStop}
                onMoveStop={store.moveStop}
                onUpdateRouteLeg={store.updateRouteLeg}
                onSaveVideo={store.addSavedVideo}
                onGoToVideos={() => setActiveTab('videos')}
              />
            )}

            {activeTab === 'videos' && (
              <VideosScreen
                videos={store.videos}
                trips={store.trips}
                theme={resolvedTheme}
                lang={lang}
                onUpdateSpeed={store.updateVideoSpeed}
                onAttachBlob={store.attachVideoBlob}
                onDeleteVideo={store.deleteVideo}
                onGoToTrips={() => setActiveTab('trips')}
              />
            )}

            {activeTab === 'settings' && (
              <SettingsScreen
                settings={store.settings}
                onUpdateSettings={store.updateSettings}
              />
            )}
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation: Logo-only Home button + 3 labeled tabs */}
      <nav className="fixed right-0 bottom-0 left-0 z-40 grid grid-cols-4 border-t border-slate-200/90 bg-white/96 pb-safe backdrop-blur-md lg:hidden dark:border-[#1B3358] dark:bg-[#09162B]/96">
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          aria-label="ROVIO"
          className="flex min-h-[60px] items-center justify-center px-1"
        >
          <span
            className={`flex h-11 w-11 items-center justify-center rounded-2xl transition-all ${
              isHome
                ? 'bg-white shadow-md ring-2 ring-[#F2542D]'
                : 'bg-white/90 opacity-80 ring-1 ring-slate-200 dark:ring-white/20'
            }`}
          >
            <img
              src={ROVIO_LOGO_URL}
              alt="ROVIO"
              className="h-9 w-9 rounded-xl object-cover"
            />
          </span>
        </button>

        {innerNavItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex min-h-[60px] flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-semibold transition-colors ${
                active
                  ? 'text-[#F2542D] dark:text-[#FF6B3D]'
                  : 'text-[#4D607D] dark:text-[#A3B8D6]'
              }`}
            >
              <span
                className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
                  active ? 'bg-[#F2542D]/12 dark:bg-[#FF6B3D]/18' : ''
                }`}
              >
                <Icon className="h-[19px] w-[19px]" />
              </span>
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {showQuickCreate && (
        <TripFormModal
          lang={lang}
          onCreate={(data) => {
            const created = store.createTrip(data);
            store.setSelectedTripId(created.id);
            setShowQuickCreate(false);
            setOpenTripDetailFlag(true);
            setActiveTab('trips');
          }}
          onUpdate={(id, patch) => {
            store.updateTrip(id, patch);
            setShowQuickCreate(false);
          }}
          onClose={() => setShowQuickCreate(false)}
        />
      )}

      {showSplash && (
        <div
          className={`fixed inset-0 z-[100] flex flex-col items-center justify-center gap-6 bg-[#F4F8FC] transition-opacity duration-350 dark:bg-[#06101F] ${
            splashFading ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
        >
          <img
            src={ROVIO_LOGO_URL}
            alt="ROVIO"
            className={`h-32 w-32 rounded-[30px] bg-white object-cover shadow-2xl ring-1 ring-slate-200/70 transition-transform duration-500 ease-out sm:h-36 sm:w-36 dark:ring-white/15 ${
              splashProgress ? 'scale-100' : 'scale-90'
            }`}
          />
          <div className="h-1 w-28 overflow-hidden rounded-full bg-[#0B1D3A]/10 dark:bg-white/12">
            <div
              className={`h-full origin-left rounded-full bg-[#F2542D] transition-transform duration-900 ease-out ${
                splashProgress ? 'scale-x-100' : 'scale-x-0'
              }`}
            />
          </div>
        </div>
      )}
    </div>
  );
}
