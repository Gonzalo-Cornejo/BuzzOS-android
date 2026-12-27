import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  LayoutGrid,
  List,
  Plus,
  X,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Filter,
} from 'lucide-react';
import {
  AlphabetMode,
  CustomIconOverride,
  DrawerLayout,
  GlobalIconColors,
  IconPack,
  LauncherApp,
  LauncherTheme,
} from '../types/launcher';
import { AppIcon } from './AppIcon';

interface AppDrawerProps {
  isOpen: boolean;
  apps: LauncherApp[];
  theme: LauncherTheme;
  iconPack: IconPack;
  layout: DrawerLayout;
  columns: 4 | 5;
  alphabetMode: AlphabetMode;
  iconSizePx: number;
  iconCornerRadius: number;
  showLabels: boolean;
  currentDesktopName: string;
  customAppIcons?: Record<string, CustomIconOverride>;
  globalIconColors?: GlobalIconColors;
  lowResourceMode?: boolean;
  onClose: () => void;
  onLaunchApp: (app: LauncherApp) => void;
  onAddAppToDesktop: (app: LauncherApp) => void;
  onChangeLayout: (layout: DrawerLayout) => void;
  onChangeColumns: (cols: 4 | 5) => void;
  onChangeAlphabetMode: (mode: AlphabetMode) => void;
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const normalizeInitial = (name: string) => {
  const clean = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .charAt(0)
    .toUpperCase();
  return /[A-Z]/.test(clean) ? clean : '#';
};

export const AppDrawer: React.FC<AppDrawerProps> = ({
  isOpen,
  apps,
  theme,
  iconPack,
  layout,
  columns,
  alphabetMode,
  iconSizePx,
  iconCornerRadius,
  showLabels,
  currentDesktopName,
  customAppIcons,
  globalIconColors,
  lowResourceMode = false,
  onClose,
  onLaunchApp,
  onAddAppToDesktop,
  onChangeLayout,
  onChangeColumns,
  onChangeAlphabetMode,
}) => {
  const [search, setSearch] = useState('');
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const [scrollLetter, setScrollLetter] = useState<string | null>(null);
  const [scrubLetter, setScrubLetter] = useState<string | null>(null);
  const [highlightedLetter, setHighlightedLetter] = useState<string | null>(null);
  const [pinNotice, setPinNotice] = useState<string | null>(null);
  const [gridPage, setGridPage] = useState(0);
  const [gridDragX, setGridDragX] = useState(0);
  const [isGridDragging, setIsGridDragging] = useState(false);

  const listRef = useRef<HTMLDivElement>(null);
  const gridViewportRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const gridPointerStartRef = useRef<{ x: number; y: number; time: number; axis: 'x' | 'y' | null } | null>(null);
  const gridWheelLockRef = useRef(0);
  const isScrubbingRef = useRef(false);

  // Always show all applications when the menu opens
  useEffect(() => {
    if (isOpen) {
      setSearch('');
      setSelectedLetter(null);
      setHighlightedLetter(null);
      setScrubLetter(null);
      setGridPage(0);
      setGridDragX(0);
      if (listRef.current) listRef.current.scrollTop = 0;
    }
  }, [isOpen]);

  // Strictly sorted alphabetically in Spanish locale
  const sortedApps = useMemo(
    () => [...apps].sort((a, b) => a.name.localeCompare(b.name, 'es', { sensitivity: 'base' })),
    [apps]
  );

  // Letters that actually have installed apps
  const availableLetters = useMemo(() => {
    const set = new Set<string>();
    sortedApps.forEach((app) => set.add(normalizeInitial(app.name)));
    return set;
  }, [sortedApps]);

  // Apply search and optional letter filter
  const visibleApps = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sortedApps.filter((app) => {
      const matchQuery =
        !q ||
        app.name.toLowerCase().includes(q) ||
        app.category.toLowerCase().includes(q);
      const matchLetter =
        alphabetMode === 'filter' && selectedLetter
          ? normalizeInitial(app.name) === selectedLetter
          : true;
      return matchQuery && matchLetter;
    });
  }, [sortedApps, search, alphabetMode, selectedLetter]);

  // Group apps by starting letter
  const groupedApps = useMemo(() => {
    const groups: { letter: string; items: LauncherApp[] }[] = [];
    visibleApps.forEach((app) => {
      const letter = normalizeInitial(app.name);
      const last = groups[groups.length - 1];
      if (!last || last.letter !== letter) {
        groups.push({ letter, items: [app] });
      } else {
        last.items.push(app);
      }
    });
    return groups;
  }, [visibleApps]);

  // Paginate apps for horizontal left-right grid browsing
  const appsPerPage = columns === 5 ? 20 : 16;
  const gridPages = useMemo(() => {
    const pages: LauncherApp[][] = [];
    for (let i = 0; i < visibleApps.length; i += appsPerPage) {
      pages.push(visibleApps.slice(i, i + appsPerPage));
    }
    return pages;
  }, [visibleApps, appsPerPage]);

  const totalGridPages = Math.max(1, gridPages.length);

  // Keep gridPage in bounds whenever search/filter/columns change
  useEffect(() => {
    if (gridPage >= totalGridPages) {
      setGridPage(Math.max(0, totalGridPages - 1));
    }
  }, [gridPage, totalGridPages]);

  // Compute the letter currently visible at the top of the vertical list
  const syncScrollLetter = () => {
    const container = listRef.current;
    if (!container || groupedApps.length === 0) {
      setScrollLetter(null);
      return;
    }
    if (container.scrollTop + container.clientHeight >= container.scrollHeight - 12) {
      setScrollLetter(groupedApps[groupedApps.length - 1].letter);
      return;
    }
    const anchorY = container.scrollTop + 28;
    let active = groupedApps[0].letter;
    for (const group of groupedApps) {
      const el = sectionRefs.current[group.letter];
      if (el && el.offsetTop <= anchorY) {
        active = group.letter;
      } else {
        break;
      }
    }
    setScrollLetter((prev) => (prev === active ? prev : active));
  };

  // Initialize active scroll letter whenever entering list mode or changing visible groups
  useEffect(() => {
    if (isOpen && layout === 'list') {
      requestAnimationFrame(() => syncScrollLetter());
    } else if (layout !== 'list') {
      setScrollLetter(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, layout, groupedApps.length, selectedLetter, search]);

  const handleListScroll = () => {
    if (isScrubbingRef.current) return;
    if (alphabetMode === 'jump' && selectedLetter) {
      setSelectedLetter(null);
    }
    syncScrollLetter();
  };

  const jumpToLetterInCurrentLayout = (letter: string, smooth = true) => {
    if (layout === 'list') {
      const target = sectionRefs.current[letter];
      if (target && listRef.current) {
        if (smooth) {
          listRef.current.scrollTo({ top: target.offsetTop - 8, behavior: 'smooth' });
        } else {
          listRef.current.scrollTop = target.offsetTop - 8;
        }
      }
    } else {
      const idx = visibleApps.findIndex((app) => normalizeInitial(app.name) === letter);
      if (idx !== -1) {
        setGridPage(Math.floor(idx / appsPerPage));
        setHighlightedLetter(letter);
        setTimeout(() => {
          setHighlightedLetter((prev) => (prev === letter ? null : prev));
        }, 1400);
      }
    }
  };

  const handleSelectLetter = (letter: string) => {
    setScrubLetter(letter);
    if (alphabetMode === 'filter') {
      setSelectedLetter((prev) => (prev === letter ? null : letter));
      setGridPage(0);
      if (listRef.current) listRef.current.scrollTop = 0;
    } else {
      setSelectedLetter(letter);
      jumpToLetterInCurrentLayout(letter, true);
    }
  };

  const handleRailPointerMove = (clientY: number) => {
    if (!railRef.current) return;
    const rect = railRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(0.999, (clientY - rect.top) / rect.height));
    const idx = Math.floor(ratio * ALPHABET.length);
    const letter = ALPHABET[idx];
    if (letter && letter !== scrubLetter) {
      setScrubLetter(letter);
      if (alphabetMode === 'filter') {
        if (availableLetters.has(letter)) {
          setSelectedLetter(letter);
          setGridPage(0);
        }
      } else {
        setSelectedLetter(letter);
        jumpToLetterInCurrentLayout(letter, false);
      }
    }
  };

  const handleGridPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    gridPointerStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      time: Date.now(),
      axis: null,
    };
    setIsGridDragging(true);
  };

  const handleGridPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = gridPointerStartRef.current;
    if (!start || !isGridDragging) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (!start.axis && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
      start.axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
    }
    if (start.axis === 'x') {
      const atStartEdge = gridPage === 0 && dx > 0;
      const atEndEdge = gridPage === totalGridPages - 1 && dx < 0;
      setGridDragX(atStartEdge || atEndEdge ? dx * 0.35 : dx);
    }
  };

  const handleGridPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = gridPointerStartRef.current;
    gridPointerStartRef.current = null;
    setIsGridDragging(false);
    if (!start) {
      setGridDragX(0);
      return;
    }
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const dt = Math.max(1, Date.now() - start.time);
    const vx = Math.abs(dx) / dt;

    if (start.axis === 'x' && (Math.abs(dx) > 48 || vx > 0.42)) {
      if (dx < 0 && gridPage < totalGridPages - 1) {
        setGridPage((p) => p + 1);
      } else if (dx > 0 && gridPage > 0) {
        setGridPage((p) => p - 1);
      }
    } else if (start.axis === 'y' && dy > 70) {
      onClose();
    }
    setGridDragX(0);
  };

  const handleGridWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (totalGridPages <= 1) return;
    const dominant = Math.abs(e.deltaX) >= Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(dominant) > 22 && Date.now() - gridWheelLockRef.current > 320) {
      gridWheelLockRef.current = Date.now();
      if (dominant > 0 && gridPage < totalGridPages - 1) {
        setGridPage((p) => p + 1);
      } else if (dominant < 0 && gridPage > 0) {
        setGridPage((p) => p - 1);
      }
    }
  };

  const handlePinApp = (app: LauncherApp) => {
    onAddAppToDesktop(app);
    setPinNotice(`«${app.name}» añadida a ${currentDesktopName}`);
    setTimeout(() => setPinNotice(null), 2000);
  };

  return (
    <div
      className={`absolute inset-0 z-40 flex flex-col transition-all duration-200 ease-out ${
        lowResourceMode ? '' : 'backdrop-blur-xl'
      }`}
      style={{
        backgroundColor: lowResourceMode
          ? theme.surface === 'dark'
            ? '#070B12'
            : '#F8FAFC'
          : theme.drawerBg,
        color: theme.drawerText,
        transform: isOpen ? 'translate3d(0, 0, 0)' : 'translate3d(0, 100%, 0)',
        opacity: isOpen ? 1 : 0,
        pointerEvents: isOpen ? 'auto' : 'none',
        contain: 'layout style paint',
      }}
      aria-hidden={!isOpen}
    >
      {/* Top Grab / Header */}
      <div className="shrink-0 px-4 pt-2.5 pb-2">
        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar menú de aplicaciones"
            className="flex h-6 w-16 items-center justify-center rounded-full hover:bg-white/10"
          >
            <ChevronDown size={18} style={{ color: theme.drawerMuted }} />
          </button>
        </div>

        {/* Search bar */}
        <div
          className="mt-1 flex items-center gap-2 rounded-xl border px-3 py-2"
          style={{
            backgroundColor:
              theme.surface === 'dark' ? 'rgba(255,255,255,0.07)' : 'rgba(15,23,42,0.05)',
            borderColor: theme.dockBorder,
          }}
        >
          <Search size={15} style={{ color: theme.drawerMuted }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar apps instaladas (A-Z)..."
            className="w-full bg-transparent text-xs outline-none placeholder:opacity-60"
            style={{ color: theme.drawerText }}
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Borrar búsqueda"
              style={{ color: theme.drawerMuted }}
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Controls Row: Grid/List + Columns + Filter/Jump A-Z mode */}
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 rounded-lg p-0.5" style={{ backgroundColor: theme.surface === 'dark' ? 'rgba(255,255,255,0.07)' : 'rgba(15,23,42,0.06)' }}>
            <button
              type="button"
              onClick={() => onChangeLayout('grid')}
              className="flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors"
              style={{
                backgroundColor: layout === 'grid' ? theme.accentColor : 'transparent',
                color: layout === 'grid' ? '#FFFFFF' : theme.drawerMuted,
              }}
            >
              <LayoutGrid size={13} />
              <span>Cuadrícula</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeLayout('list')}
              className="flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors"
              style={{
                backgroundColor: layout === 'list' ? theme.accentColor : 'transparent',
                color: layout === 'list' ? '#FFFFFF' : theme.drawerMuted,
              }}
            >
              <List size={13} />
              <span>Lista</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {layout === 'grid' && (
              <button
                type="button"
                onClick={() => onChangeColumns(columns === 4 ? 5 : 4)}
                className="font-mono-num rounded-md border px-2 py-1 text-[10px] font-medium transition-colors"
                style={{ borderColor: theme.dockBorder, color: theme.drawerMuted }}
                title="Cambiar columnas de cuadrícula"
              >
                {columns} col
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onChangeAlphabetMode(alphabetMode === 'filter' ? 'jump' : 'filter');
                setSelectedLetter(null);
              }}
              className="flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-medium whitespace-nowrap transition-colors"
              style={{
                borderColor: theme.dockBorder,
                color: theme.drawerMuted,
              }}
              title="Cambiar comportamiento del abecedario lateral"
            >
              <Filter size={11} />
              <span>{alphabetMode === 'filter' ? 'Filtrar' : 'Saltar'}</span>
            </button>
          </div>
        </div>

        {/* Quiet summary showing all apps & current scroll direction */}
        <div
          className="mt-2 flex items-center justify-between text-[10.5px]"
          style={{ color: theme.drawerMuted }}
        >
          <span className="font-mono-num">
            {visibleApps.length} {visibleApps.length === 1 ? 'aplicación' : 'aplicaciones'}
            {!selectedLetter && !search ? ' · Orden A–Z' : ''}
          </span>
          <span>
            {layout === 'grid'
              ? `Desliza ← → (${gridPage + 1}/${totalGridPages})`
              : 'Desliza ↑ ↓'}
          </span>
        </div>

        {/* Active letter filter status bar */}
        {selectedLetter && (
          <div className="mt-2 flex items-center justify-between text-[11px]">
            <span style={{ color: theme.drawerMuted }}>
              {alphabetMode === 'filter'
                ? `Apps que comienzan con «${selectedLetter}» (${visibleApps.length})`
                : `Mostrando desde la letra «${selectedLetter}»`}
            </span>
            <button
              type="button"
              onClick={() => setSelectedLetter(null)}
              className="font-medium underline"
              style={{ color: theme.accentColor }}
            >
              Ver todas
            </button>
          </div>
        )}

        {pinNotice && (
          <div
            className="mt-2 rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-white"
            style={{ backgroundColor: theme.accentColor }}
          >
            {pinNotice}
          </div>
        )}
      </div>

      {/* Main Content Area + Right A-Z Alphabet Rail */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {visibleApps.length === 0 ? (
          <div className="flex h-full flex-1 flex-col items-center justify-center px-6 pr-10 text-center">
            <p className="text-xs" style={{ color: theme.drawerMuted }}>
              No hay aplicaciones instaladas que coincidan.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedLetter(null);
                setGridPage(0);
              }}
              className="mt-2 text-xs font-semibold underline"
              style={{ color: theme.accentColor }}
            >
              Mostrar todas ({sortedApps.length})
            </button>
          </div>
        ) : layout === 'grid' ? (
          /* HORIZONTAL LEFT-TO-RIGHT PAGED GRID VIEW */
          <div className="flex h-full min-w-0 flex-1 flex-col">
            <div
              ref={gridViewportRef}
              onPointerDown={handleGridPointerDown}
              onPointerMove={handleGridPointerMove}
              onPointerUp={handleGridPointerUp}
              onPointerCancel={handleGridPointerUp}
              onWheel={handleGridWheel}
              className="relative min-h-0 flex-1 touch-pan-y overflow-hidden select-none"
            >
              <div
                className="flex h-full w-full"
                style={{
                  transform: `translate3d(calc(-${gridPage * 100}% + ${gridDragX}px), 0, 0)`,
                  transition: isGridDragging
                    ? 'none'
                    : 'transform 320ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                {gridPages.map((pageApps, pageIdx) => {
                  const firstL = normalizeInitial(pageApps[0].name);
                  const lastL = normalizeInitial(pageApps[pageApps.length - 1].name);
                  return (
                    <div
                      key={`grid-page-${pageIdx}`}
                      className="flex h-full w-full shrink-0 flex-col px-4 pt-2 pr-9 pb-2"
                    >
                      <div
                        className="mb-2.5 flex items-center justify-between border-b pb-1 text-[10.5px]"
                        style={{ borderColor: theme.dockBorder, color: theme.drawerMuted }}
                      >
                        <span
                          className="font-display font-semibold"
                          style={{ color: theme.accentColor }}
                        >
                          {firstL === lastL ? firstL : `${firstL} – ${lastL}`}
                        </span>
                        <span className="font-mono-num">
                          Página {pageIdx + 1} de {totalGridPages}
                        </span>
                      </div>

                      <div
                        className="grid content-start gap-x-2 gap-y-4"
                        style={{
                          gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
                        }}
                      >
                        {pageApps.map((app) => {
                          const isHighlighted =
                            highlightedLetter !== null &&
                            normalizeInitial(app.name) === highlightedLetter;
                          return (
                            <div
                              key={app.id}
                              className="group relative flex flex-col items-center rounded-xl py-1 transition-transform duration-150"
                              style={{
                                transform: isHighlighted ? 'scale(1.06)' : 'scale(1)',
                                backgroundColor: isHighlighted
                                  ? `${theme.accentColor}22`
                                  : 'transparent',
                              }}
                            >
                              <button
                                type="button"
                                onClick={() => onLaunchApp(app)}
                                className="flex w-full flex-col items-center gap-1.5 rounded-xl py-0.5 transition-transform duration-150 active:scale-95"
                              >
                                <AppIcon
                                  app={app}
                                  iconPack={iconPack}
                                  theme={theme}
                                  sizePx={
                                    columns === 5
                                      ? Math.max(36, iconSizePx - 8)
                                      : Math.max(40, iconSizePx - 4)
                                  }
                                  cornerRadiusOverride={iconCornerRadius}
                                  customOverride={customAppIcons?.[app.id]}
                                  globalColors={globalIconColors}
                                  lowResourceMode={lowResourceMode}
                                />
                                {showLabels && (
                                  <span
                                    className="w-full truncate text-center text-[10.5px] font-medium"
                                    style={{ color: theme.drawerText }}
                                  >
                                    {app.name}
                                  </span>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handlePinApp(app);
                                }}
                                title={`Añadir ${app.name} al escritorio`}
                                aria-label={`Añadir ${app.name} al escritorio`}
                                className="absolute -top-0.5 right-0.5 flex h-5 w-5 items-center justify-center rounded-full opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
                                style={{
                                  backgroundColor: theme.accentColor,
                                  color: '#FFFFFF',
                                }}
                              >
                                <Plus size={11} strokeWidth={2.5} />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Pagination Controls for Horizontal Grid */}
            {totalGridPages > 1 && (
              <div className="flex shrink-0 items-center justify-center gap-2 pr-6 pb-4 pt-1">
                <button
                  type="button"
                  disabled={gridPage === 0}
                  onClick={() => setGridPage((p) => Math.max(0, p - 1))}
                  aria-label="Página anterior"
                  className="flex h-7 w-7 items-center justify-center rounded-full transition-opacity disabled:opacity-25"
                  style={{ color: theme.drawerText }}
                >
                  <ChevronLeft size={16} />
                </button>
                <div className="flex items-center gap-1.5">
                  {gridPages.map((_, idx) => {
                    const active = idx === gridPage;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setGridPage(idx)}
                        aria-label={`Ir a página ${idx + 1}`}
                        className="block rounded-full transition-all duration-200"
                        style={{
                          width: active ? '18px' : '6px',
                          height: '6px',
                          backgroundColor: active ? theme.accentColor : theme.drawerMuted,
                          opacity: active ? 1 : 0.45,
                        }}
                      />
                    );
                  })}
                </div>
                <button
                  type="button"
                  disabled={gridPage >= totalGridPages - 1}
                  onClick={() => setGridPage((p) => Math.min(totalGridPages - 1, p + 1))}
                  aria-label="Página siguiente"
                  className="flex h-7 w-7 items-center justify-center rounded-full transition-opacity disabled:opacity-25"
                  style={{ color: theme.drawerText }}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>
        ) : (
          /* VERTICAL UP-AND-DOWN SCROLLABLE LIST VIEW */
          <div
            ref={listRef}
            onScroll={handleListScroll}
            className="no-scrollbar relative h-full flex-1 overflow-y-auto px-4 pr-8 pb-8"
            style={{ contain: 'layout style' }}
          >
            <div className="space-y-4">
              {groupedApps.map((group) => (
                <div
                  key={group.letter}
                  ref={(el) => {
                    sectionRefs.current[group.letter] = el;
                  }}
                >
                  <div
                    className="mb-1.5 flex items-center justify-between border-b pb-1"
                    style={{ borderColor: theme.dockBorder }}
                  >
                    <span
                      className="font-display text-xs font-semibold"
                      style={{ color: theme.accentColor }}
                    >
                      {group.letter}
                    </span>
                    <span
                      className="font-mono-num text-[10px]"
                      style={{ color: theme.drawerMuted }}
                    >
                      {group.items.length}
                    </span>
                  </div>

                  <div className="divide-y" style={{ borderColor: theme.dockBorder }}>
                    {group.items.map((app) => (
                      <div
                        key={app.id}
                        className="flex items-center justify-between gap-2.5 py-2"
                      >
                        <button
                          type="button"
                          onClick={() => onLaunchApp(app)}
                          className="flex min-w-0 flex-1 items-center gap-3 text-left transition-opacity hover:opacity-80"
                        >
                          <AppIcon
                            app={app}
                            iconPack={iconPack}
                            theme={theme}
                            sizePx={38}
                            cornerRadiusOverride={iconCornerRadius}
                            customOverride={customAppIcons?.[app.id]}
                            globalColors={globalIconColors}
                            lowResourceMode={lowResourceMode}
                          />
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-medium">{app.name}</p>
                            <p
                              className="truncate text-[11px]"
                              style={{ color: theme.drawerMuted }}
                            >
                              {app.category} · v{app.version}
                            </p>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => handlePinApp(app)}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors hover:bg-white/10"
                          style={{ borderColor: theme.dockBorder, color: theme.drawerMuted }}
                          title={`Añadir ${app.name} al escritorio`}
                          aria-label={`Añadir ${app.name} al escritorio`}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Right-Side A–Z Alphabetical Fast Scroller Rail */}
        <div
          ref={railRef}
          onPointerDown={(e) => {
            isScrubbingRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            handleRailPointerMove(e.clientY);
          }}
          onPointerMove={(e) => {
            if (e.buttons === 1) {
              handleRailPointerMove(e.clientY);
            }
          }}
          onPointerUp={() => {
            isScrubbingRef.current = false;
            setTimeout(() => setScrubLetter(null), 350);
          }}
          onPointerCancel={() => {
            isScrubbingRef.current = false;
            setScrubLetter(null);
          }}
          className="absolute top-1 right-0.5 bottom-3 z-20 flex w-6 touch-none flex-col items-center justify-between py-1 select-none"
          aria-label="Buscador rápido alfabético A-Z"
        >
          {ALPHABET.map((letter) => {
            const exists = availableLetters.has(letter);
            const active =
              scrubLetter === letter ||
              selectedLetter === letter ||
              (layout === 'list' && !scrubLetter && !selectedLetter && scrollLetter === letter);
            return (
              <button
                key={letter}
                type="button"
                disabled={!exists}
                onClick={() => exists && handleSelectLetter(letter)}
                className="font-mono-num flex h-[17px] w-5 items-center justify-center rounded text-[9.5px] font-semibold transition-transform"
                style={{
                  color: active
                    ? '#FFFFFF'
                    : exists
                    ? theme.drawerText
                    : theme.drawerMuted,
                  opacity: exists ? (active ? 1 : 0.72) : 0.25,
                  backgroundColor: active ? theme.accentColor : 'transparent',
                  transform: active ? 'scale(1.18)' : 'scale(1)',
                }}
              >
                {letter}
              </button>
            );
          })}
        </div>

        {/* Tactile Floating Letter Loupe when scrubbing */}
        {scrubLetter && (
          <div
            className="font-display pointer-events-none absolute top-1/2 right-12 z-30 flex h-14 w-14 -translate-y-1/2 items-center justify-center rounded-2xl text-2xl font-bold text-white shadow-xl transition-opacity"
            style={{ backgroundColor: theme.accentColor }}
          >
            {scrubLetter}
          </div>
        )}
      </div>
    </div>
  );
};
