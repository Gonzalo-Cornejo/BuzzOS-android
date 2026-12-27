import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Wifi,
  BatteryFull,
  Signal,
  Plus,
  ChevronUp,
  SlidersHorizontal,
  X,
  RefreshCw,
  Home,
  LayoutGrid,
  Pencil,
} from 'lucide-react';
import { APP_MAP, INSTALLED_APPS } from '../data/apps';
import {
  AlphabetMode,
  CustomIconOverride,
  DesktopPage,
  DrawerLayout,
  GlobalIconColors,
  IconPack,
  LauncherApp,
  LauncherSettings,
  LauncherTheme,
} from '../types/launcher';
import { AppIcon } from './AppIcon';
import { DesktopWidget } from './DesktopWidget';
import { GoogleDiscoverPanel } from './GoogleDiscoverPanel';
import { AppDrawer } from './AppDrawer';
import { DesktopOverview } from './DesktopOverview';
import { NotificationShade } from './NotificationShade';
import { AppPreviewModal } from './AppPreviewModal';
import { IconSwapModal } from './IconSwapModal';

interface LauncherPhoneProps {
  desktops: DesktopPage[];
  settings: LauncherSettings;
  theme: LauncherTheme;
  iconPack: IconPack;
  customAppIcons: Record<string, CustomIconOverride>;
  isOverviewOpen: boolean;
  onSetOverviewOpen: (open: boolean) => void;
  onUpdateSettings: (partial: Partial<LauncherSettings>) => void;
  onAddDesktop: (templateId?: string) => void;
  onDuplicateDesktop: (index: number) => void;
  onRemoveDesktop: (index: number) => void;
  onMoveDesktop: (index: number, direction: -1 | 1) => void;
  onCycleWidget: (desktopIndex: number) => void;
  onRemoveAppFromDesktop: (desktopIndex: number, appId: string) => void;
  onAddAppToDesktop: (desktopIndex: number, appId: string) => void;
  onSwapAppsOnDesktop: (desktopIndex: number, fromAppId: string, toAppId: string) => void;
  onSaveCustomAppIcon: (appId: string, override: CustomIconOverride | null) => void;
  onOpenMobileStudio?: () => void;
  fullscreen?: boolean;
}

export const LauncherPhone: React.FC<LauncherPhoneProps> = ({
  desktops,
  settings,
  theme,
  iconPack,
  customAppIcons,
  isOverviewOpen,
  onSetOverviewOpen,
  onUpdateSettings,
  onAddDesktop,
  onDuplicateDesktop,
  onRemoveDesktop,
  onMoveDesktop,
  onCycleWidget,
  onRemoveAppFromDesktop,
  onAddAppToDesktop,
  onSwapAppsOnDesktop,
  onSaveCustomAppIcon,
  onOpenMobileStudio,
  fullscreen = false,
}) => {
  // Horizontal page order:
  // [0: Google Discover (left, optional)] -> [desktopOffset..maxPageIndex: Desktops 1..N] -> [Right edge: Add Desktop 1..10]
  const hasGoogle = settings.showGoogleDiscover;
  const googlePageIndex = 0;
  const desktopOffset = hasGoogle ? 1 : 0;
  const maxPageIndex = desktopOffset + desktops.length - 1;

  const [activeIndex, setActiveIndex] = useState(
    desktopOffset + Math.min(settings.defaultHomeIndex, desktops.length - 1)
  );
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isShadeOpen, setIsShadeOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [swapSourceAppId, setSwapSourceAppId] = useState<string | null>(null);
  const [draggedAppId, setDraggedAppId] = useState<string | null>(null);
  const [editingIconApp, setEditingIconApp] = useState<LauncherApp | null>(null);
  const [launchedApp, setLaunchedApp] = useState<LauncherApp | null>(null);
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [clockText, setClockText] = useState(() =>
    new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
  );

  const containerRef = useRef<HTMLDivElement>(null);
  const pointerStartRef = useRef<{ x: number; y: number; time: number; lockedAxis: 'x' | 'y' | null } | null>(null);
  const lastTapRef = useRef<number>(0);
  const prevOffsetRef = useRef(desktopOffset);

  const lowResource = settings.lowResourceMode;

  const globalIconColors = useMemo<GlobalIconColors>(
    () => ({
      glyphColor: settings.customIconGlyphColor,
      bgColor: settings.customIconBgColor,
      borderColor: settings.customIconBorderColor,
      bgOpacity: settings.customIconBgOpacity,
    }),
    [
      settings.customIconGlyphColor,
      settings.customIconBgColor,
      settings.customIconBorderColor,
      settings.customIconBgOpacity,
    ]
  );

  useEffect(() => {
    let timeoutId: number;
    const scheduleNext = () => {
      const current = new Date();
      setClockText(current.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }));
      const msUntilNextMinute =
        (60 - current.getSeconds()) * 1000 - current.getMilliseconds() + 50;
      timeoutId = window.setTimeout(scheduleNext, Math.max(1000, msUntilNextMinute));
    };
    const initial = new Date();
    const firstDelay = (60 - initial.getSeconds()) * 1000 - initial.getMilliseconds() + 50;
    timeoutId = window.setTimeout(scheduleNext, Math.max(1000, firstDelay));
    return () => window.clearTimeout(timeoutId);
  }, []);

  // Preserve current desktop when toggling Google Discover left panel on/off
  useEffect(() => {
    const diff = desktopOffset - prevOffsetRef.current;
    if (diff !== 0) {
      prevOffsetRef.current = desktopOffset;
      setActiveIndex((prev) => Math.max(0, Math.min(maxPageIndex, prev + diff)));
    }
  }, [desktopOffset, maxPageIndex]);

  useEffect(() => {
    if (activeIndex > maxPageIndex) {
      setActiveIndex(Math.max(0, maxPageIndex));
    }
  }, [maxPageIndex, activeIndex]);

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isDrawerOpen || isOverviewOpen || isShadeOpen || launchedApp) {
        if (e.key === 'Escape') {
          setIsDrawerOpen(false);
          onSetOverviewOpen(false);
          setIsShadeOpen(false);
          setLaunchedApp(null);
        }
        return;
      }
      if (e.key === 'ArrowRight') {
        if (activeIndex === maxPageIndex) {
          onSetOverviewOpen(true);
        } else {
          setActiveIndex((prev) => Math.min(maxPageIndex, prev + 1));
        }
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => Math.max(0, prev - 1));
      } else if (e.key === 'ArrowUp') {
        setIsDrawerOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isDrawerOpen, isOverviewOpen, isShadeOpen, launchedApp, maxPageIndex, onSetOverviewOpen]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  const effectiveWallpaper = settings.customWallpaperUrl || theme.wallpaperUrl;
  const iconSizePx = settings.iconSize === 'sm' ? 42 : settings.iconSize === 'lg' ? 54 : 48;

  const isOnGoogle = hasGoogle && activeIndex === googlePageIndex;

  // Desktop pointer gesture engine (1:1 horizontal drag + vertical swipe up/down)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDrawerOpen || isOverviewOpen || isShadeOpen || launchedApp) return;
    if ((e.target as HTMLElement).closest('button, input, a, select, article')) return;
    pointerStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      time: Date.now(),
      lockedAxis: null,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    if (!start || !isDragging) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;

    if (!start.lockedAxis && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
      start.lockedAxis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
    }

    if (start.lockedAxis === 'x') {
      // Allow rubber-band pull past Google (left edge) or past last desktop (right edge to add desktop)
      if ((activeIndex === 0 && dx > 0) || (activeIndex === maxPageIndex && dx < 0)) {
        setDragOffsetX(dx * 0.42);
      } else {
        setDragOffsetX(dx);
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    setIsDragging(false);
    if (!start) {
      setDragOffsetX(0);
      return;
    }

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const dt = Math.max(1, Date.now() - start.time);
    const vx = Math.abs(dx) / dt;

    // Swipe left past last desktop → Create / add desktops (1–10) on the RIGHT side
    if (start.lockedAxis === 'x' && activeIndex === maxPageIndex && dx < -62) {
      setDragOffsetX(0);
      if (desktops.length < 10) {
        onSetOverviewOpen(true);
        showToast('Añade un nuevo escritorio (1–10)');
      } else {
        onSetOverviewOpen(true);
        showToast('Máximo de 10 escritorios alcanzado');
      }
      return;
    }

    // Horizontal page switching (swipe right toward Google on left, swipe left toward next desktop / add)
    if (start.lockedAxis === 'x' && (Math.abs(dx) > 52 || vx > 0.45)) {
      if (dx < 0 && activeIndex < maxPageIndex) {
        setActiveIndex((prev) => prev + 1);
      } else if (dx > 0 && activeIndex > 0) {
        setActiveIndex((prev) => prev - 1);
      }
    }

    // Vertical gestures on desktop
    if (start.lockedAxis === 'y' && !isOnGoogle) {
      if (dy < -52) {
        setIsDrawerOpen(true);
      } else if (dy > 52) {
        setIsShadeOpen(true);
      }
    }

    setDragOffsetX(0);
  };

  const handleDesktopTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, input, a')) return;
    if (isEditMode) {
      setIsEditMode(false);
      return;
    }
    const now = Date.now();
    if (now - lastTapRef.current < 280) {
      lastTapRef.current = 0;
      switch (settings.doubleTapAction) {
        case 'drawer':
          setIsDrawerOpen(true);
          break;
        case 'overview':
          onSetOverviewOpen(true);
          break;
        case 'google':
          if (hasGoogle) setActiveIndex(googlePageIndex);
          break;
        case 'studio':
          onOpenMobileStudio?.();
          break;
      }
    } else {
      lastTapRef.current = now;
    }
  };

  // Horizontal wheel/trackpad support
  const wheelLockRef = useRef(0);
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (isDrawerOpen || isOverviewOpen || isShadeOpen || launchedApp) return;
    if (Math.abs(e.deltaX) > 28 && Date.now() - wheelLockRef.current > 360) {
      wheelLockRef.current = Date.now();
      if (e.deltaX > 0 && activeIndex < maxPageIndex) {
        setActiveIndex((prev) => prev + 1);
      } else if (e.deltaX > 0 && activeIndex === maxPageIndex) {
        onSetOverviewOpen(true);
      } else if (e.deltaX < 0 && activeIndex > 0) {
        setActiveIndex((prev) => prev - 1);
      }
    }
  };

  // Compute GPU-composited transition style per page
  const getPageTransform = (pageIdx: number): React.CSSProperties => {
    const width = containerRef.current?.offsetWidth || 360;
    const progress = pageIdx - activeIndex - dragOffsetX / width;
    const abs = Math.abs(progress);

    // Lightweight 2D slide for Android 7+ / low-resource devices
    if (lowResource) {
      return {
        transform: `translate3d(${progress * 100}%, 0, 0)`,
        transition: isDragging ? 'none' : 'transform 220ms ease-out',
        visibility: abs > 1.25 ? 'hidden' : 'visible',
      };
    }

    const transition = isDragging
      ? 'none'
      : 'transform 340ms cubic-bezier(0.16, 1, 0.3, 1), opacity 300ms ease';

    switch (settings.transitionStyle) {
      case 'cube':
        return {
          transform: `translate3d(${progress * 100}%, 0, 0) rotateY(${progress * 32}deg)`,
          transformOrigin: progress >= 0 ? 'left center' : 'right center',
          opacity: abs > 1.2 ? 0 : 1 - abs * 0.25,
          transition,
          backfaceVisibility: 'hidden',
        };
      case 'depth':
        return {
          transform: `translate3d(${progress * 100}%, 0, 0) scale(${Math.max(0.84, 1 - abs * 0.14)})`,
          opacity: abs > 1.2 ? 0 : 1 - abs * 0.35,
          transition,
        };
      case 'stack':
        return {
          transform:
            progress < 0
              ? `translate3d(${progress * 26}%, 0, 0) scale(${Math.max(0.9, 1 + progress * 0.08)})`
              : `translate3d(${progress * 100}%, 0, 0)`,
          opacity: progress < -1 ? 0 : progress < 0 ? 1 + progress * 0.5 : 1,
          zIndex: pageIdx === activeIndex ? 10 : progress < 0 ? 5 : 15,
          transition,
        };
      case 'fade':
        return {
          transform: `translate3d(${progress * 18}%, 0, 0)`,
          opacity: Math.max(0, 1 - abs * 1.15),
          pointerEvents: abs < 0.3 ? 'auto' : 'none',
          transition,
        };
      case 'fluid':
      default:
        return {
          transform: `translate3d(${progress * 100}%, 0, 0) scale(${1 - Math.min(0.04, abs * 0.04)})`,
          opacity: abs > 1.2 ? 0 : 1 - abs * 0.12,
          transition,
        };
    }
  };

  const dockApps = useMemo(
    () => settings.dockAppIds.map((id) => APP_MAP[id]).filter(Boolean),
    [settings.dockAppIds]
  );

  const currentDesktopIndex = Math.max(
    0,
    Math.min(activeIndex - desktopOffset, desktops.length - 1)
  );
  const currentDesktop = desktops[currentDesktopIndex] || desktops[0];
  const isLightTheme = theme.surface === 'light';

  const statusTextColor = isOnGoogle
    ? isLightTheme
      ? '#0F172A'
      : '#F8FAFC'
    : isLightTheme
    ? '#0F172A'
    : '#FFFFFF';

  const handleOpenGoogle = () => {
    if (!settings.showGoogleDiscover) {
      onUpdateSettings({ showGoogleDiscover: true });
      setTimeout(() => setActiveIndex(0), 40);
      return;
    }
    setActiveIndex(googlePageIndex);
  };

  return (
    <div
      ref={containerRef}
      onWheel={handleWheel}
      className={`relative flex select-none flex-col overflow-hidden ${
        fullscreen
          ? 'h-[100dvh] w-full rounded-none'
          : 'h-[100dvh] w-full lg:h-[780px] lg:max-h-[calc(100vh-48px)] lg:w-[378px] lg:rounded-[44px] lg:border-[8px] lg:border-slate-900 lg:shadow-[0_32px_70px_-20px_rgba(15,23,42,0.45)] dark:lg:border-slate-800'
      }`}
      style={{
        background: theme.wallpaperFallback,
      }}
    >
      {/* Background Wallpaper Layer */}
      {effectiveWallpaper && (
        <img
          src={effectiveWallpaper}
          alt="Fondo del escritorio"
          decoding="async"
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${
            lowResource ? '' : 'transition-transform duration-300'
          }`}
          style={
            lowResource
              ? undefined
              : {
                  transform: `scale(1.04) translate3d(${Math.max(
                    -14,
                    Math.min(
                      14,
                      -(activeIndex - (desktops.length - 1) / 2) * 5 + dragOffsetX * 0.03
                    )
                  )}px, 0, 0)`,
                }
          }
        />
      )}

      {/* Minimalist Tron Legacy hairline grid overlay */}
      {theme.hasGridOverlay && !effectiveWallpaper && (
        <>
          <div className="tron-grid-bg pointer-events-none absolute inset-0 opacity-75" />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] overflow-hidden"
            aria-hidden="true"
          >
            <div className="tron-horizon-grid h-full w-full" />
          </div>
          <div
            className="pointer-events-none absolute inset-x-0 bottom-[28%] h-px"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(56,189,248,0.45) 50%, transparent 100%)',
            }}
            aria-hidden="true"
          />
        </>
      )}

      {/* Measured contrast scrim */}
      <div className={`pointer-events-none absolute inset-0 ${theme.scrimClass}`} />

      {/* Top Android Status Bar */}
      <div
        className="relative z-20 flex h-9 shrink-0 items-center justify-between px-5 text-[11px] font-semibold transition-colors"
        style={{
          color: statusTextColor,
          backgroundColor: isOnGoogle
            ? isLightTheme
              ? '#F8FAFC'
              : '#0F1117'
            : 'transparent',
        }}
      >
        <span className="font-mono-num">{clockText}</span>
        {!fullscreen && (
          <span className="hidden h-3.5 w-16 rounded-full bg-black/80 lg:block" aria-hidden="true" />
        )}
        <div className="flex items-center gap-1.5">
          <Signal size={12} />
          <Wifi size={12} />
          <BatteryFull size={14} />
        </div>
      </div>

      {/* Main Horizontal Paged Viewport */}
      <div
        className={`relative min-h-0 flex-1 overflow-hidden ${
          lowResource ? '' : 'perspective-launcher'
        }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onClick={handleDesktopTap}
      >
        {/* Elastic Left-Swipe Add Desktop Reveal on the RIGHT edge past last desktop */}
        {activeIndex === maxPageIndex && dragOffsetX < -10 && (
          <div
            className={`pointer-events-none absolute inset-y-4 right-3 z-20 flex w-24 flex-col items-center justify-center rounded-2xl border border-dashed text-center ${
              lowResource ? '' : 'backdrop-blur-md'
            }`}
            style={{
              borderColor: theme.accentColor,
              backgroundColor: lowResource ? 'rgba(10, 16, 26, 0.88)' : 'rgba(15, 23, 42, 0.5)',
              color: '#FFFFFF',
              opacity: Math.min(1, Math.abs(dragOffsetX) / 62),
            }}
          >
            <Plus size={20} style={{ color: theme.accentColor }} />
            <span className="mt-1 text-[10px] leading-tight font-semibold">
              Añadir escritorio
            </span>
            <span className="font-mono-num mt-0.5 text-[9px] opacity-80">
              {desktops.length}/10
            </span>
          </div>
        )}

        {/* Google Discover / Noticias Page on the LEFT side of the desktops */}
        {hasGoogle && (
          <div
            className={`absolute inset-0 ${lowResource ? '' : 'transform-style-3d'}`}
            style={getPageTransform(googlePageIndex)}
          >
            <GoogleDiscoverPanel
              theme={theme}
              onBackToDesktop={() => setActiveIndex(desktopOffset)}
            />
          </div>
        )}

        {/* All Desktops (1 to 10) */}
        {desktops.map((desk, idx) => {
          const appsOnDesk = desk.appIds.map((id) => APP_MAP[id]).filter(Boolean);
          return (
            <div
              key={desk.id}
              className={`absolute inset-0 flex flex-col justify-between px-4 pt-2 pb-3 ${
                lowResource ? '' : 'transform-style-3d'
              }`}
              style={getPageTransform(desktopOffset + idx)}
            >
              {/* Top quick bar inside desktop */}
              <div className="flex items-center justify-between gap-2">
                <span
                  className="text-[11px] font-medium opacity-75"
                  style={{
                    color: theme.widgetText,
                    textShadow: isLightTheme ? 'none' : '0 1px 6px rgba(0,0,0,0.35)',
                  }}
                >
                  {desk.name}
                  {idx === settings.defaultHomeIndex ? ' · Inicio' : ''}
                </span>
                <div className="flex items-center gap-1">
                  {isEditMode && desk.widget && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onCycleWidget(idx);
                      }}
                      className={`flex h-6 items-center gap-1 rounded-md px-2 text-[10px] font-medium text-white ${
                        lowResource ? 'bg-black/75' : 'bg-black/45 backdrop-blur-md'
                      }`}
                    >
                      <RefreshCw size={10} />
                      <span>Widget</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsEditMode((v) => !v);
                    }}
                    title="Editar iconos del escritorio"
                    aria-label="Editar escritorio"
                    className={`flex h-6 items-center rounded-md px-2 text-[10px] font-medium transition-colors ${
                      lowResource ? '' : 'backdrop-blur-md'
                    }`}
                    style={{
                      backgroundColor: isEditMode
                        ? theme.accentColor
                        : isLightTheme
                        ? lowResource
                          ? 'rgba(255,255,255,0.78)'
                          : 'rgba(255,255,255,0.45)'
                        : lowResource
                        ? 'rgba(8,14,24,0.72)'
                        : 'rgba(0,0,0,0.28)',
                      color: isEditMode ? '#FFFFFF' : theme.widgetText,
                    }}
                  >
                    {isEditMode ? 'Listo' : 'Editar'}
                  </button>
                  {onOpenMobileStudio && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenMobileStudio();
                      }}
                      aria-label="Personalizar temas e iconos"
                      className={`flex h-6 w-6 items-center justify-center rounded-md lg:hidden ${
                        lowResource ? '' : 'backdrop-blur-md'
                      }`}
                      style={{
                        backgroundColor: isLightTheme
                          ? lowResource
                            ? 'rgba(255,255,255,0.78)'
                            : 'rgba(255,255,255,0.5)'
                          : lowResource
                          ? 'rgba(8,14,24,0.72)'
                          : 'rgba(0,0,0,0.3)',
                        color: theme.widgetText,
                      }}
                    >
                      <SlidersHorizontal size={12} />
                    </button>
                  )}
                </div>
              </div>

              {/* Widget Area */}
              {settings.showWidget && desk.widget && (
                <div className="my-2">
                  <DesktopWidget
                    widget={desk.widget}
                    theme={theme}
                    lowResourceMode={lowResource}
                    onOpenGoogle={handleOpenGoogle}
                    onOpenApp={(appId) => {
                      const found = APP_MAP[appId];
                      if (found) setLaunchedApp(found);
                    }}
                    onCycleWidget={() => onCycleWidget(idx)}
                  />
                </div>
              )}

              {/* App Icon Grid */}
              <div className="mt-auto">
                {appsOnDesk.length === 0 ? (
                  <div
                    className={`mb-4 rounded-2xl border border-dashed px-4 py-6 text-center ${
                      lowResource ? 'bg-black/45' : 'backdrop-blur-sm'
                    }`}
                    style={{
                      borderColor: theme.dockBorder,
                      color: theme.widgetMuted,
                    }}
                  >
                    <p className="text-xs font-medium">Escritorio limpio</p>
                    <button
                      type="button"
                      onClick={() => setIsDrawerOpen(true)}
                      className="mt-1.5 text-[11px] font-semibold underline"
                      style={{ color: theme.accentColor }}
                    >
                      Añadir apps desde el menú A–Z
                    </button>
                  </div>
                ) : (
                  <div
                    className="grid gap-x-2 gap-y-4 pb-2"
                    style={{
                      gridTemplateColumns: `repeat(${settings.gridColumns}, minmax(0, 1fr))`,
                    }}
                  >
                    {appsOnDesk.map((app) => {
                      const isSelectedForSwap = isEditMode && swapSourceAppId === app.id;
                      return (
                        <div
                          key={app.id}
                          draggable={isEditMode}
                          onDragStart={() => {
                            if (isEditMode) setDraggedAppId(app.id);
                          }}
                          onDragOver={(e) => {
                            if (isEditMode && draggedAppId && draggedAppId !== app.id) {
                              e.preventDefault();
                            }
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            if (isEditMode && draggedAppId && draggedAppId !== app.id) {
                              onSwapAppsOnDesktop(idx, draggedAppId, app.id);
                              showToast('Iconos intercambiados');
                            }
                            setDraggedAppId(null);
                          }}
                          onDragEnd={() => setDraggedAppId(null)}
                          className={`relative flex flex-col items-center rounded-xl transition-all ${
                            isSelectedForSwap ? 'ring-1 ring-sky-400 bg-sky-400/15' : ''
                          }`}
                        >
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (isEditMode) {
                                if (!swapSourceAppId) {
                                  setSwapSourceAppId(app.id);
                                  showToast('Toca otro icono para intercambiar posición');
                                } else if (swapSourceAppId === app.id) {
                                  setSwapSourceAppId(null);
                                } else {
                                  onSwapAppsOnDesktop(idx, swapSourceAppId, app.id);
                                  setSwapSourceAppId(null);
                                  showToast('Iconos intercambiados');
                                }
                              } else {
                                setLaunchedApp(app);
                              }
                            }}
                            className={`group flex w-full flex-col items-center gap-1.5 transition-transform duration-150 ${
                              isEditMode ? 'scale-95 cursor-grab' : 'active:scale-92'
                            }`}
                          >
                            <AppIcon
                              app={app}
                              iconPack={iconPack}
                              theme={theme}
                              sizePx={
                                settings.gridColumns === 5
                                  ? Math.max(38, iconSizePx - 7)
                                  : iconSizePx
                              }
                              cornerRadiusOverride={settings.iconCornerRadius}
                              customOverride={customAppIcons[app.id]}
                              globalColors={globalIconColors}
                              lowResourceMode={lowResource}
                            />
                            {settings.showLabels && (
                              <span
                                className="w-full truncate text-center text-[11px] font-medium"
                                style={{
                                  color: theme.widgetText,
                                  textShadow: lowResource
                                    ? 'none'
                                    : isLightTheme
                                    ? '0 1px 4px rgba(255,255,255,0.65)'
                                    : '0 1px 6px rgba(0,0,0,0.65)',
                                }}
                              >
                                {app.name}
                              </span>
                            )}
                          </button>
                          {isEditMode && (
                            <>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditingIconApp(app);
                                }}
                                aria-label={`Cambiar icono de ${app.name}`}
                                title="Cambiar icono (terceros o color)"
                                className={`absolute -top-1 left-1 flex h-5 w-5 items-center justify-center rounded-full border text-sky-200 ${
                                  lowResource ? '' : 'shadow backdrop-blur-md'
                                }`}
                                style={{
                                  backgroundColor: 'rgba(6, 12, 22, 0.92)',
                                  borderColor: theme.accentColor,
                                }}
                              >
                                <Pencil size={9} strokeWidth={2.3} />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onRemoveAppFromDesktop(idx, app.id);
                                }}
                                aria-label={`Quitar ${app.name}`}
                                className="absolute -top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-white shadow"
                              >
                                <X size={11} strokeWidth={2.5} />
                              </button>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Subtle directional edge cues matching left Google / right Add Desktop */}
                {settings.showGestureHints && idx === 0 && hasGoogle && (
                  <button
                    type="button"
                    onClick={handleOpenGoogle}
                    className="mt-1 flex w-full items-center justify-center gap-1 text-[10.5px] font-medium opacity-75 transition-opacity hover:opacity-100"
                    style={{
                      color: theme.widgetText,
                      textShadow: isLightTheme ? 'none' : '0 1px 6px rgba(0,0,0,0.5)',
                    }}
                  >
                    <span>← Google Noticias a la izquierda</span>
                  </button>
                )}

                {settings.showGestureHints && idx === desktops.length - 1 && (
                  <button
                    type="button"
                    onClick={() => onSetOverviewOpen(true)}
                    className="mt-1 flex w-full items-center justify-center gap-1 text-[10.5px] font-medium opacity-75 transition-opacity hover:opacity-100"
                    style={{
                      color: theme.widgetText,
                      textShadow: isLightTheme ? 'none' : '0 1px 6px rgba(0,0,0,0.5)',
                    }}
                  >
                    <span>Añadir escritorio a la derecha ({desktops.length}/10) →</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Persistent Page Indicator + App Drawer Handle + Dock (hidden while reading Google full panel) */}
      {!isOnGoogle && (
        <div className="relative z-20 shrink-0 px-3 pt-1 pb-3">
          {/* Page Dots Bar: [G (left)] [Desktop 1..N] [+ (right)] */}
          <div className="mb-2 flex items-center justify-center gap-1.5">
            {hasGoogle && (
              <button
                type="button"
                onClick={handleOpenGoogle}
                title="Google Noticias (izquierda)"
                aria-label="Abrir Google Noticias"
                className={`font-display flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold transition-transform hover:scale-105 ${
                  lowResource ? '' : 'backdrop-blur-md'
                }`}
                style={{
                  backgroundColor: isLightTheme
                    ? lowResource
                      ? 'rgba(255,255,255,0.88)'
                      : 'rgba(255,255,255,0.72)'
                    : lowResource
                    ? 'rgba(8,14,24,0.82)'
                    : 'rgba(0,0,0,0.38)',
                  color: '#4285F4',
                }}
              >
                G
              </button>
            )}

            <div className="flex items-center gap-1 px-1">
              {desktops.map((d, i) => {
                const isActive = desktopOffset + i === activeIndex;
                const isHome = i === settings.defaultHomeIndex;
                return (
                  <button
                    key={d.id}
                    type="button"
                    aria-label={`Ir a ${d.name}`}
                    onClick={() => setActiveIndex(desktopOffset + i)}
                    className="flex h-5 items-center justify-center px-0.5 transition-all"
                  >
                    {isHome ? (
                      <Home
                        size={11}
                        strokeWidth={isActive ? 2.6 : 1.9}
                        style={{
                          color: isActive ? theme.accentColor : theme.widgetMuted,
                        }}
                      />
                    ) : (
                      <span
                        className="block rounded-full transition-all duration-200"
                        style={{
                          width: isActive ? '14px' : '6px',
                          height: '6px',
                          backgroundColor: isActive ? theme.accentColor : theme.widgetMuted,
                          opacity: isActive ? 1 : 0.65,
                        }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onSetOverviewOpen(true)}
              title="Añadir o gestionar escritorios (1 a 10)"
              aria-label="Añadir escritorio"
              className={`flex h-6 w-6 items-center justify-center rounded-full transition-transform hover:scale-105 ${
                lowResource ? '' : 'backdrop-blur-md'
              }`}
              style={{
                backgroundColor: isLightTheme
                  ? lowResource
                    ? 'rgba(255,255,255,0.84)'
                    : 'rgba(255,255,255,0.55)'
                  : lowResource
                  ? 'rgba(8,14,24,0.78)'
                  : 'rgba(0,0,0,0.32)',
                color: theme.widgetText,
              }}
            >
              <Plus size={12} />
            </button>
          </div>

          {/* Swipe-up trigger chevron for App Drawer */}
          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            aria-label="Abrir menú principal de aplicaciones"
            className="mx-auto mb-1.5 flex items-center gap-1 rounded-full px-3 py-0.5 text-[10px] font-medium opacity-80 transition-opacity hover:opacity-100"
            style={{
              color: theme.widgetText,
              textShadow: isLightTheme ? 'none' : '0 1px 4px rgba(0,0,0,0.45)',
            }}
          >
            <ChevronUp size={13} />
            <span>Apps</span>
          </button>

          {/* Bottom Dock with centered Menu Button + swipe-up gesture preserved */}
          <div
            className={`flex items-center justify-around rounded-[24px] border px-2 py-2.5 transition-colors ${
              lowResource ? '' : 'backdrop-blur-xl'
            }`}
            style={{
              backgroundColor: lowResource
                ? theme.surface === 'dark'
                  ? 'rgba(6, 12, 22, 0.86)'
                  : 'rgba(248, 250, 252, 0.88)'
                : theme.dockBg,
              borderColor: theme.dockBorder,
              boxShadow:
                !lowResource && theme.id === 'tron-legacy'
                  ? '0 0 0 1px rgba(56,189,248,0.12), inset 0 1px 0 rgba(255,255,255,0.12)'
                  : undefined,
            }}
          >
            {dockApps.slice(0, 2).map((app) => (
              <button
                key={app.id}
                type="button"
                onClick={() => setLaunchedApp(app)}
                className="flex flex-col items-center gap-1 transition-transform duration-150 active:scale-90"
              >
                <AppIcon
                  app={app}
                  iconPack={iconPack}
                  theme={theme}
                  sizePx={44}
                  cornerRadiusOverride={settings.iconCornerRadius}
                  customOverride={customAppIcons[app.id]}
                  globalColors={globalIconColors}
                  lowResourceMode={lowResource}
                />
                {settings.showDockLabels && (
                  <span
                    className="max-w-[54px] truncate text-[10px] font-medium"
                    style={{ color: theme.widgetText }}
                  >
                    {app.name}
                  </span>
                )}
              </button>
            ))}

            {/* Centered App Drawer Menu Button (BlackBerry transparent / Tron rim) */}
            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              aria-label="Abrir menú principal de aplicaciones"
              title="Menú de aplicaciones (o desliza arriba)"
              className="flex flex-col items-center gap-1 transition-transform duration-150 active:scale-90"
            >
              <span
                className={`flex h-[48px] w-[48px] items-center justify-center rounded-full border transition-all ${
                  lowResource ? '' : 'backdrop-blur-md'
                }`}
                style={{
                  backgroundColor:
                    theme.surface === 'dark'
                      ? 'rgba(56, 189, 248, 0.16)'
                      : 'rgba(15, 23, 42, 0.08)',
                  borderColor: theme.accentColor,
                  color: theme.accentColor,
                  boxShadow:
                    !lowResource && theme.surface === 'dark'
                      ? 'inset 0 1px 0 rgba(255,255,255,0.22), 0 0 14px -4px rgba(56,189,248,0.45)'
                      : undefined,
                }}
              >
                <LayoutGrid size={21} strokeWidth={1.8} />
              </span>
              {settings.showDockLabels && (
                <span
                  className="max-w-[54px] truncate text-[10px] font-medium"
                  style={{ color: theme.widgetText }}
                >
                  Menú
                </span>
              )}
            </button>

            {dockApps.slice(2, 4).map((app) => (
              <button
                key={app.id}
                type="button"
                onClick={() => setLaunchedApp(app)}
                className="flex flex-col items-center gap-1 transition-transform duration-150 active:scale-90"
              >
                <AppIcon
                  app={app}
                  iconPack={iconPack}
                  theme={theme}
                  sizePx={44}
                  cornerRadiusOverride={settings.iconCornerRadius}
                  customOverride={customAppIcons[app.id]}
                  globalColors={globalIconColors}
                  lowResourceMode={lowResource}
                />
                {settings.showDockLabels && (
                  <span
                    className="max-w-[54px] truncate text-[10px] font-medium"
                    style={{ color: theme.widgetText }}
                  >
                    {app.name}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Subtle Toast feedback */}
      {toast && (
        <div
          className={`pointer-events-none absolute bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-xl px-3.5 py-2 text-[11px] font-medium whitespace-nowrap text-white ${
            lowResource ? 'bg-slate-900 border border-slate-700' : 'bg-slate-900/90 shadow-lg backdrop-blur-md'
          }`}
        >
          {toast}
        </div>
      )}

      {/* Alphabetical A–Z App Drawer */}
      <AppDrawer
        isOpen={isDrawerOpen}
        apps={INSTALLED_APPS}
        theme={theme}
        iconPack={iconPack}
        layout={settings.drawerLayout}
        columns={settings.drawerColumns}
        alphabetMode={settings.alphabetMode}
        iconSizePx={iconSizePx}
        iconCornerRadius={settings.iconCornerRadius}
        showLabels={settings.showLabels}
        currentDesktopName={currentDesktop?.name || 'Principal'}
        customAppIcons={customAppIcons}
        globalIconColors={globalIconColors}
        lowResourceMode={lowResource}
        onClose={() => setIsDrawerOpen(false)}
        onLaunchApp={(app) => {
          setIsDrawerOpen(false);
          setLaunchedApp(app);
        }}
        onAddAppToDesktop={(app) => {
          onAddAppToDesktop(currentDesktopIndex, app.id);
        }}
        onChangeLayout={(layout: DrawerLayout) => onUpdateSettings({ drawerLayout: layout })}
        onChangeColumns={(cols) => onUpdateSettings({ drawerColumns: cols })}
        onChangeAlphabetMode={(mode: AlphabetMode) => onUpdateSettings({ alphabetMode: mode })}
      />

      {/* Buzz-style Desktop Overview Manager (1 to 10) */}
      <DesktopOverview
        isOpen={isOverviewOpen}
        desktops={desktops}
        activeDesktopIndex={currentDesktopIndex}
        defaultHomeIndex={settings.defaultHomeIndex}
        theme={theme}
        wallpaperUrl={effectiveWallpaper}
        lowResourceMode={lowResource}
        onClose={() => onSetOverviewOpen(false)}
        onSelectDesktop={(idx) => setActiveIndex(desktopOffset + idx)}
        onAddDesktop={(tplId) => {
          onAddDesktop(tplId);
          setActiveIndex(desktopOffset + Math.min(desktops.length, 9));
        }}
        onDuplicateDesktop={onDuplicateDesktop}
        onRemoveDesktop={onRemoveDesktop}
        onMoveDesktop={onMoveDesktop}
        onSetDefaultHome={(idx) => onUpdateSettings({ defaultHomeIndex: idx })}
      />

      {/* Swipe-down Quick Settings & Notifications */}
      <NotificationShade
        isOpen={isShadeOpen}
        theme={theme}
        lowResourceMode={lowResource}
        onClose={() => setIsShadeOpen(false)}
        onOpenGoogle={handleOpenGoogle}
        onOpenApp={(appId) => {
          const found = APP_MAP[appId];
          if (found) setLaunchedApp(found);
        }}
      />

      {/* Interactive App Preview Modal */}
      <AppPreviewModal
        app={launchedApp}
        theme={theme}
        iconPack={iconPack}
        customOverride={launchedApp ? customAppIcons[launchedApp.id] : undefined}
        globalIconColors={globalIconColors}
        lowResourceMode={lowResource}
        onClose={() => setLaunchedApp(null)}
        onPinToDesktop={(app) => {
          onAddAppToDesktop(currentDesktopIndex, app.id);
          showToast(`«${app.name}» añadida a ${currentDesktop.name}`);
        }}
        onOpenGoogle={handleOpenGoogle}
      />

      {/* Interchangeable Icon Customizer Modal */}
      <IconSwapModal
        app={editingIconApp}
        currentOverride={editingIconApp ? customAppIcons[editingIconApp.id] : undefined}
        theme={theme}
        iconPack={iconPack}
        globalIconColors={globalIconColors}
        lowResourceMode={lowResource}
        onClose={() => setEditingIconApp(null)}
        onSave={(appId, override) => {
          onSaveCustomAppIcon(appId, override);
          showToast(override ? 'Icono actualizado' : 'Icono restaurado');
        }}
      />
    </div>
  );
};
