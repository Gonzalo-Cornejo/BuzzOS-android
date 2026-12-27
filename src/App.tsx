import React, { useEffect, useMemo, useState } from 'react';
import { Maximize2, Minimize2, Moon, Sun, SlidersHorizontal, X } from 'lucide-react';
import { DEFAULT_SETTINGS, DESKTOP_TEMPLATES, INITIAL_DESKTOPS } from './data/apps';
import { BUILTIN_ICON_PACKS, BUILTIN_THEMES } from './data/themes';
import {
  CustomIconOverride,
  DesktopPage,
  DesktopWidget,
  IconPack,
  LauncherSettings,
  LauncherTheme,
  WidgetType,
} from './types/launcher';
import { LauncherPhone } from './components/LauncherPhone';
import { ThemeStudioPanel } from './components/ThemeStudioPanel';

const STORAGE_KEYS = {
  desktops: 'buzzos-desktops-v2',
  settings: 'buzzos-settings-v2',
  customThemes: 'buzzos-custom-themes-v2',
  customPacks: 'buzzos-custom-packs-v2',
  customIcons: 'buzzos-custom-icons-v1',
  customWidgets: 'buzzos-custom-widgets-v1',
  studioDark: 'buzzos-studio-dark-v1',
};

const WIDGET_CYCLE: { type: WidgetType; label: string; author?: string; isThirdParty?: boolean }[] = [
  { type: 'clock', label: 'Reloj editorial', author: 'Original' },
  { type: 'system', label: 'Monitor Tron (Sistema)', author: 'Grid Widgets', isThirdParty: true },
  { type: 'counter', label: 'Meta diaria (+1)', author: 'FocusPack', isThirdParty: true },
  { type: 'agenda', label: 'Agenda compacta', author: 'Chronos UI', isThirdParty: true },
  { type: 'quote', label: 'Cita minimalista', author: 'Krono Studio', isThirdParty: true },
  { type: 'weather', label: 'Clima local', author: 'Original' },
  { type: 'music', label: 'Reproductor', author: 'Original' },
  { type: 'notes', label: 'Notas rápidas', author: 'Original' },
  { type: 'search', label: 'Búsqueda Google', author: 'Original' },
];

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [desktops, setDesktops] = useState<DesktopPage[]>(() => {
    const loaded = loadJson<DesktopPage[]>(STORAGE_KEYS.desktops, INITIAL_DESKTOPS);
    return Array.isArray(loaded) && loaded.length >= 1 && loaded.length <= 10
      ? loaded
      : INITIAL_DESKTOPS;
  });

  const [settings, setSettings] = useState<LauncherSettings>(() => ({
    ...DEFAULT_SETTINGS,
    ...loadJson<Partial<LauncherSettings>>(STORAGE_KEYS.settings, {}),
  }));

  const [customThemes, setCustomThemes] = useState<LauncherTheme[]>(() =>
    loadJson<LauncherTheme[]>(STORAGE_KEYS.customThemes, [])
  );

  const [customIconPacks, setCustomIconPacks] = useState<IconPack[]>(() =>
    loadJson<IconPack[]>(STORAGE_KEYS.customPacks, [])
  );

  const [customAppIcons, setCustomAppIcons] = useState<Record<string, CustomIconOverride>>(() =>
    loadJson<Record<string, CustomIconOverride>>(STORAGE_KEYS.customIcons, {})
  );

  const [customWidgets, setCustomWidgets] = useState<DesktopWidget[]>(() =>
    loadJson<DesktopWidget[]>(STORAGE_KEYS.customWidgets, [])
  );

  const [studioDark, setStudioDark] = useState<boolean>(() =>
    loadJson<boolean>(STORAGE_KEYS.studioDark, true)
  );

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isOverviewOpen, setIsOverviewOpen] = useState(false);
  const [isMobileStudioOpen, setIsMobileStudioOpen] = useState(false);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (studioDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.studioDark, JSON.stringify(studioDark));
    } catch {
      // ignore
    }
  }, [studioDark]);

  // Persist launcher state
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.desktops, JSON.stringify(desktops));
    } catch {
      // ignore
    }
  }, [desktops]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.customThemes, JSON.stringify(customThemes));
    } catch {
      // ignore
    }
  }, [customThemes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.customPacks, JSON.stringify(customIconPacks));
    } catch {
      // ignore
    }
  }, [customIconPacks]);

  const allThemes = useMemo(
    () => [...customThemes, ...BUILTIN_THEMES],
    [customThemes]
  );
  const allIconPacks = useMemo(
    () => [...customIconPacks, ...BUILTIN_ICON_PACKS],
    [customIconPacks]
  );

  const activeTheme = useMemo(
    () => allThemes.find((t) => t.id === settings.themeId) || BUILTIN_THEMES[0],
    [allThemes, settings.themeId]
  );

  const activeIconPack = useMemo(
    () => allIconPacks.find((p) => p.id === settings.iconPackId) || BUILTIN_ICON_PACKS[0],
    [allIconPacks, settings.iconPackId]
  );

  const updateSettings = (partial: Partial<LauncherSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  };

  const handleAddDesktop = (templateId?: string) => {
    setDesktops((prev) => {
      if (prev.length >= 10) return prev;
      const tpl = DESKTOP_TEMPLATES.find((t) => t.id === templateId) || DESKTOP_TEMPLATES[0];
      const nextNum = prev.length + 1;
      const newPage: DesktopPage = {
        id: `desk-${Date.now()}`,
        name: tpl.id === 'clean' ? `Escritorio ${nextNum}` : `${tpl.label} ${nextNum}`,
        widget: tpl.widget
          ? { ...tpl.widget, id: `w-${Date.now()}` }
          : null,
        appIds: [...tpl.appIds],
      };
      return [...prev, newPage];
    });
  };

  const handleDuplicateDesktop = (index: number) => {
    setDesktops((prev) => {
      if (prev.length >= 10 || !prev[index]) return prev;
      const source = prev[index];
      const copy: DesktopPage = {
        id: `desk-${Date.now()}`,
        name: `${source.name} (2)`,
        widget: source.widget ? { ...source.widget, id: `w-${Date.now()}` } : null,
        appIds: [...source.appIds],
      };
      const next = [...prev];
      next.splice(index + 1, 0, copy);
      return next;
    });
  };

  const handleRemoveDesktop = (index: number) => {
    setDesktops((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.filter((_, idx) => idx !== index);
      if (settings.defaultHomeIndex >= next.length) {
        updateSettings({ defaultHomeIndex: Math.max(0, next.length - 1) });
      }
      return next;
    });
  };

  const handleMoveDesktop = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    setDesktops((prev) => {
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  const handleCycleWidget = (desktopIndex: number) => {
    setDesktops((prev) =>
      prev.map((d, idx) => {
        if (idx !== desktopIndex) return d;
        const currentType = d.widget?.type || 'clock';
        const curPos = WIDGET_CYCLE.findIndex((w) => w.type === currentType);
        const nextWidget = WIDGET_CYCLE[(curPos + 1) % WIDGET_CYCLE.length];
        return {
          ...d,
          widget: { id: `w-${Date.now()}`, type: nextWidget.type, label: nextWidget.label },
        };
      })
    );
  };

  const handleAddAppToDesktop = (desktopIndex: number, appId: string) => {
    setDesktops((prev) =>
      prev.map((d, idx) => {
        if (idx !== desktopIndex) return d;
        if (d.appIds.includes(appId)) return d;
        return { ...d, appIds: [...d.appIds, appId] };
      })
    );
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.customIcons, JSON.stringify(customAppIcons));
    } catch {
      // ignore
    }
  }, [customAppIcons]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.customWidgets, JSON.stringify(customWidgets));
    } catch {
      // ignore
    }
  }, [customWidgets]);

  const handleRemoveAppFromDesktop = (desktopIndex: number, appId: string) => {
    setDesktops((prev) =>
      prev.map((d, idx) => {
        if (idx !== desktopIndex) return d;
        return { ...d, appIds: d.appIds.filter((id) => id !== appId) };
      })
    );
  };

  const handleSwapAppsOnDesktop = (desktopIndex: number, fromAppId: string, toAppId: string) => {
    setDesktops((prev) =>
      prev.map((d, idx) => {
        if (idx !== desktopIndex) return d;
        const a = d.appIds.indexOf(fromAppId);
        const b = d.appIds.indexOf(toAppId);
        if (a === -1 || b === -1 || a === b) return d;
        const nextIds = [...d.appIds];
        [nextIds[a], nextIds[b]] = [nextIds[b], nextIds[a]];
        return { ...d, appIds: nextIds };
      })
    );
  };

  const handleSaveCustomAppIcon = (appId: string, override: CustomIconOverride | null) => {
    setCustomAppIcons((prev) => {
      const next = { ...prev };
      if (!override) {
        delete next[appId];
      } else {
        next[appId] = override;
      }
      return next;
    });
  };

  const handleApplyWidgetToHome = (widget: DesktopWidget) => {
    setDesktops((prev) =>
      prev.map((d, idx) => (idx === settings.defaultHomeIndex ? { ...d, widget } : d))
    );
    if (!settings.showWidget) updateSettings({ showWidget: true });
  };

  const handleAddCustomWidget = (widget: DesktopWidget) => {
    setCustomWidgets((prev) => [widget, ...prev]);
  };

  const handleImportTheme = (theme: LauncherTheme) => {
    setCustomThemes((prev) => [theme, ...prev]);
    updateSettings({ themeId: theme.id, customWallpaperUrl: undefined });
  };

  const handleImportIconPack = (pack: IconPack) => {
    setCustomIconPacks((prev) => [pack, ...prev]);
    updateSettings({ iconPackId: pack.id });
  };

  const handleResetAll = () => {
    setDesktops(INITIAL_DESKTOPS);
    setSettings(DEFAULT_SETTINGS);
    setCustomThemes([]);
    setCustomIconPacks([]);
    setCustomAppIcons({});
    setCustomWidgets([]);
    Object.values(STORAGE_KEYS).forEach((k) => {
      if (k !== STORAGE_KEYS.studioDark) localStorage.removeItem(k);
    });
  };

  // Fullscreen Launcher Mode
  if (isFullscreen) {
    return (
      <div className="relative h-[100dvh] w-full overflow-hidden bg-slate-950">
        <LauncherPhone
          fullscreen
          desktops={desktops}
          settings={settings}
          theme={activeTheme}
          iconPack={activeIconPack}
          customAppIcons={customAppIcons}
          isOverviewOpen={isOverviewOpen}
          onSetOverviewOpen={setIsOverviewOpen}
          onUpdateSettings={updateSettings}
          onAddDesktop={handleAddDesktop}
          onDuplicateDesktop={handleDuplicateDesktop}
          onRemoveDesktop={handleRemoveDesktop}
          onMoveDesktop={handleMoveDesktop}
          onCycleWidget={handleCycleWidget}
          onRemoveAppFromDesktop={handleRemoveAppFromDesktop}
          onAddAppToDesktop={handleAddAppToDesktop}
          onSwapAppsOnDesktop={handleSwapAppsOnDesktop}
          onSaveCustomAppIcon={handleSaveCustomAppIcon}
          onOpenMobileStudio={() => setIsMobileStudioOpen(true)}
        />
        <button
          type="button"
          onClick={() => setIsFullscreen(false)}
          className="fixed right-4 bottom-4 z-50 hidden items-center gap-1.5 rounded-xl bg-slate-900/85 px-3.5 py-2 text-xs font-medium text-white shadow-lg backdrop-blur-md transition-opacity hover:bg-slate-900 lg:flex"
        >
          <Minimize2 size={14} />
          <span>Salir de pantalla completa</span>
        </button>

        {isMobileStudioOpen && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm">
            <div className="h-full w-full max-w-sm overflow-hidden shadow-2xl">
              <ThemeStudioPanel
                settings={settings}
                themes={allThemes}
                iconPacks={allIconPacks}
                desktops={desktops}
                activeTheme={activeTheme}
                activeIconPack={activeIconPack}
                onUpdateSettings={updateSettings}
                onAddDesktop={handleAddDesktop}
                onRemoveLastDesktop={() => handleRemoveDesktop(desktops.length - 1)}
                onOpenOverview={() => {
                  setIsMobileStudioOpen(false);
                  setIsOverviewOpen(true);
                }}
                onImportTheme={handleImportTheme}
                onImportIconPack={handleImportIconPack}
                customWidgets={customWidgets}
                onApplyWidgetToHome={handleApplyWidgetToHome}
                onAddCustomWidget={handleAddCustomWidget}
                onResetAll={handleResetAll}
                onCloseMobile={() => setIsMobileStudioOpen(false)}
              />
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] w-full bg-slate-100 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <div className="grid min-h-[100dvh] w-full lg:h-[100dvh] lg:grid-cols-[minmax(0,1fr)_400px] lg:overflow-hidden">
        {/* Left/Center Live Launcher Showcase Stage */}
        <main className="relative flex flex-col items-center justify-center lg:px-8 lg:py-6">
          {/* Desktop Stage Top Bar */}
          <div className="hidden w-full max-w-[920px] items-center justify-between pb-5 lg:flex">
            <div className="flex items-center gap-3">
              <h1 className="font-display text-xl font-semibold tracking-tight whitespace-nowrap">
                BuzzOS Launcher
              </h1>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {desktops.length} escritorios · {activeTheme.name}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setStudioDark((v) => !v)}
                aria-label="Cambiar apariencia del estudio"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {studioDark ? <Sun size={15} /> : <Moon size={15} />}
              </button>
              <button
                type="button"
                onClick={() => setIsFullscreen(true)}
                className="flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Maximize2 size={13} />
                <span className="whitespace-nowrap">Pantalla completa</span>
              </button>
            </div>
          </div>

          {/* Live Android Launcher Frame */}
          <div className="flex w-full items-center justify-center lg:w-auto lg:gap-10">
            <LauncherPhone
              desktops={desktops}
              settings={settings}
              theme={activeTheme}
              iconPack={activeIconPack}
              customAppIcons={customAppIcons}
              isOverviewOpen={isOverviewOpen}
              onSetOverviewOpen={setIsOverviewOpen}
              onUpdateSettings={updateSettings}
              onAddDesktop={handleAddDesktop}
              onDuplicateDesktop={handleDuplicateDesktop}
              onRemoveDesktop={handleRemoveDesktop}
              onMoveDesktop={handleMoveDesktop}
              onCycleWidget={handleCycleWidget}
              onRemoveAppFromDesktop={handleRemoveAppFromDesktop}
              onAddAppToDesktop={handleAddAppToDesktop}
              onSwapAppsOnDesktop={handleSwapAppsOnDesktop}
              onSaveCustomAppIcon={handleSaveCustomAppIcon}
              onOpenMobileStudio={() => setIsMobileStudioOpen(true)}
            />

            {/* Subtle Desktop Gesture Reference Rail beside phone on xl screens */}
            <aside className="hidden w-56 space-y-5 xl:block">
              <div>
                <h2 className="font-display text-sm font-semibold">Gestos directos</h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Arrastra directamente sobre la pantalla o usa las teclas de flecha para probar la fluidez.
                </p>
              </div>
              <dl className="space-y-3 border-t border-slate-200 pt-4 text-xs dark:border-slate-800">
                <div>
                  <dt className="font-semibold text-slate-800 dark:text-slate-200">
                    Lado izquierdo (Google)
                  </dt>
                  <dd className="mt-0.5 text-slate-500 dark:text-slate-400">
                    Desliza hacia la derecha desde el primer escritorio para abrir Google Noticias.
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-800 dark:text-slate-200">
                    Lado derecho (Añadir)
                  </dt>
                  <dd className="mt-0.5 text-slate-500 dark:text-slate-400">
                    Desliza hacia la izquierda desde el último escritorio para añadir de 1 a 10 escritorios.
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-800 dark:text-slate-200">
                    Deslizar arriba
                  </dt>
                  <dd className="mt-0.5 text-slate-500 dark:text-slate-400">
                    Menú principal A–Z en cuadrícula o lista con buscador lateral.
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-800 dark:text-slate-200">
                    Deslizar abajo
                  </dt>
                  <dd className="mt-0.5 text-slate-500 dark:text-slate-400">
                    Centro rápido de ajustes y notificaciones.
                  </dd>
                </div>
              </dl>
              <button
                type="button"
                onClick={() => setIsOverviewOpen(true)}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <SlidersHorizontal size={13} />
                <span>Administrar escritorios ({desktops.length}/10)</span>
              </button>
            </aside>
          </div>
        </main>

        {/* Right-Hand Customization Studio Panel (Desktop) */}
        <aside className="hidden h-full border-l border-slate-200 lg:block lg:overflow-hidden dark:border-slate-800">
          <ThemeStudioPanel
            settings={settings}
            themes={allThemes}
            iconPacks={allIconPacks}
            desktops={desktops}
            activeTheme={activeTheme}
            activeIconPack={activeIconPack}
            onUpdateSettings={updateSettings}
            onAddDesktop={handleAddDesktop}
            onRemoveLastDesktop={() => handleRemoveDesktop(desktops.length - 1)}
            onOpenOverview={() => setIsOverviewOpen(true)}
            onImportTheme={handleImportTheme}
            onImportIconPack={handleImportIconPack}
            customWidgets={customWidgets}
            onApplyWidgetToHome={handleApplyWidgetToHome}
            onAddCustomWidget={handleAddCustomWidget}
            onResetAll={handleResetAll}
          />
        </aside>
      </div>

      {/* Mobile Customization Slide-Over Drawer */}
      {isMobileStudioOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm lg:hidden">
          <div className="relative h-full w-full max-w-[360px] overflow-hidden shadow-2xl">
            <ThemeStudioPanel
              settings={settings}
              themes={allThemes}
              iconPacks={allIconPacks}
              desktops={desktops}
              activeTheme={activeTheme}
              activeIconPack={activeIconPack}
              onUpdateSettings={updateSettings}
              onAddDesktop={handleAddDesktop}
              onRemoveLastDesktop={() => handleRemoveDesktop(desktops.length - 1)}
              onOpenOverview={() => {
                setIsMobileStudioOpen(false);
                setIsOverviewOpen(true);
              }}
              onImportTheme={handleImportTheme}
              onImportIconPack={handleImportIconPack}
              customWidgets={customWidgets}
              onApplyWidgetToHome={handleApplyWidgetToHome}
              onAddCustomWidget={handleAddCustomWidget}
              onResetAll={handleResetAll}
              onCloseMobile={() => setIsMobileStudioOpen(false)}
            />
            <button
              type="button"
              onClick={() => setIsMobileStudioOpen(false)}
              aria-label="Cerrar panel"
              className="sr-only"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
