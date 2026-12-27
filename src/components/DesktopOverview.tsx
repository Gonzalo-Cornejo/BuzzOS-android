import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Home,
  ChevronLeft,
  ChevronRight,
  Copy,
  X,
} from 'lucide-react';
import { DESKTOP_TEMPLATES } from '../data/apps';
import { DesktopPage, LauncherTheme } from '../types/launcher';

interface DesktopOverviewProps {
  isOpen: boolean;
  desktops: DesktopPage[];
  activeDesktopIndex: number;
  defaultHomeIndex: number;
  theme: LauncherTheme;
  wallpaperUrl: string;
  lowResourceMode?: boolean;
  onClose: () => void;
  onSelectDesktop: (index: number) => void;
  onAddDesktop: (templateId?: string) => void;
  onDuplicateDesktop: (index: number) => void;
  onRemoveDesktop: (index: number) => void;
  onMoveDesktop: (index: number, direction: -1 | 1) => void;
  onSetDefaultHome: (index: number) => void;
}

export const DesktopOverview: React.FC<DesktopOverviewProps> = ({
  isOpen,
  desktops,
  activeDesktopIndex,
  defaultHomeIndex,
  theme,
  wallpaperUrl,
  lowResourceMode = false,
  onClose,
  onSelectDesktop,
  onAddDesktop,
  onDuplicateDesktop,
  onRemoveDesktop,
  onMoveDesktop,
  onSetDefaultHome,
}) => {
  const [showTemplates, setShowTemplates] = useState(false);

  if (!isOpen) return null;

  const isDark = theme.surface === 'dark';
  const canAdd = desktops.length < 10;
  const canRemove = desktops.length > 1;

  return (
    <div
      className={`animate-launcher-zoom absolute inset-0 z-50 flex flex-col ${
        lowResourceMode ? '' : 'backdrop-blur-xl'
      }`}
      style={{
        backgroundColor: lowResourceMode
          ? isDark
            ? '#080B11'
            : '#F1F5F9'
          : isDark
          ? 'rgba(10, 12, 18, 0.92)'
          : 'rgba(241, 245, 249, 0.94)',
        color: isDark ? '#F8FAFC' : '#0F172A',
      }}
    >
      {/* Header */}
      <div
        className="flex shrink-0 items-center justify-between border-b px-4 py-3"
        style={{ borderColor: theme.dockBorder }}
      >
        <div>
          <h2 className="font-display text-sm font-semibold">
            Gestor de escritorios
          </h2>
          <p
            className="font-mono-num text-[11px]"
            style={{ color: isDark ? '#94A3B8' : '#64748B' }}
          >
            {desktops.length} de 10 escritorios activos
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar gestor de escritorios"
          className="flex h-8 w-8 items-center justify-center rounded-lg border transition-colors hover:bg-white/10"
          style={{ borderColor: theme.dockBorder }}
        >
          <X size={16} />
        </button>
      </div>

      {/* Scrollable grid of desktop cards (1 to 10) */}
      <div className="no-scrollbar flex-1 overflow-y-auto px-4 py-4">
        <div className="grid grid-cols-2 gap-3">
          {desktops.map((desk, idx) => {
            const isCurrent = idx === activeDesktopIndex;
            const isHome = idx === defaultHomeIndex;
            return (
              <div
                key={desk.id}
                className="flex flex-col overflow-hidden rounded-2xl border transition-all"
                style={{
                  borderColor: isCurrent ? theme.accentColor : theme.dockBorder,
                  backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : '#FFFFFF',
                  boxShadow: isCurrent ? `0 0 0 1px ${theme.accentColor}` : undefined,
                }}
              >
                {/* Live miniature preview */}
                <button
                  type="button"
                  onClick={() => {
                    onSelectDesktop(idx);
                    onClose();
                  }}
                  className="relative h-28 w-full overflow-hidden p-2.5 text-left"
                  style={{
                    background: wallpaperUrl ? undefined : theme.wallpaperFallback,
                  }}
                >
                  {wallpaperUrl && (
                    <img
                      src={wallpaperUrl}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-85"
                    />
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/50" />
                  <div className="relative flex h-full flex-col justify-between">
                    <div className="flex items-center justify-between text-[10px] font-semibold text-white">
                      <span className="truncate">{desk.name}</span>
                      <span className="font-mono-num opacity-80">{idx + 1}</span>
                    </div>
                    {desk.widget && (
                      <div
                        className={`h-5 w-16 rounded-md bg-white/25 ${
                          lowResourceMode ? '' : 'backdrop-blur-sm'
                        }`}
                      />
                    )}
                    <div className="grid grid-cols-4 gap-1">
                      {desk.appIds.slice(0, 8).map((aid) => (
                        <div key={aid} className="h-2.5 rounded-[3px] bg-white/75" />
                      ))}
                    </div>
                  </div>
                </button>

                {/* Controls row */}
                <div className="flex items-center justify-between px-1.5 py-1.5">
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => onSetDefaultHome(idx)}
                      title={isHome ? 'Escritorio principal' : 'Fijar como inicio'}
                      aria-label="Fijar como escritorio principal"
                      className="flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-white/10"
                      style={{
                        color: isHome ? theme.accentColor : isDark ? '#94A3B8' : '#64748B',
                      }}
                    >
                      <Home size={13} strokeWidth={isHome ? 2.5 : 1.8} />
                    </button>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => onMoveDesktop(idx, -1)}
                      title="Mover a la izquierda"
                      aria-label="Mover escritorio a la izquierda"
                      className="flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-white/10 disabled:opacity-25"
                    >
                      <ChevronLeft size={13} />
                    </button>
                    <button
                      type="button"
                      disabled={idx === desktops.length - 1}
                      onClick={() => onMoveDesktop(idx, 1)}
                      title="Mover a la derecha"
                      aria-label="Mover escritorio a la derecha"
                      className="flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-white/10 disabled:opacity-25"
                    >
                      <ChevronRight size={13} />
                    </button>
                  </div>
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      disabled={!canAdd}
                      onClick={() => onDuplicateDesktop(idx)}
                      title="Duplicar escritorio"
                      aria-label="Duplicar escritorio"
                      className="flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-white/10 disabled:opacity-25"
                    >
                      <Copy size={12} />
                    </button>
                    <button
                      type="button"
                      disabled={!canRemove}
                      onClick={() => onRemoveDesktop(idx)}
                      title="Eliminar escritorio"
                      aria-label="Eliminar escritorio"
                      className="flex h-7 w-7 items-center justify-center rounded-md text-rose-400 transition-colors hover:bg-rose-500/15 disabled:opacity-25"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Add new desktop slot */}
          {canAdd && (
            <button
              type="button"
              onClick={() => setShowTemplates((prev) => !prev)}
              className="flex min-h-[146px] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed p-3 text-center transition-colors hover:border-opacity-80"
              style={{
                borderColor: theme.accentColor,
                backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(15,23,42,0.02)',
                color: theme.accentColor,
              }}
            >
              <div
                className="flex h-9 w-9 items-center justify-center rounded-full"
                style={{ backgroundColor: `${theme.accentColor}22` }}
              >
                <Plus size={18} />
              </div>
              <span className="text-xs font-semibold">Nuevo escritorio</span>
              <span
                className="text-[10px]"
                style={{ color: isDark ? '#94A3B8' : '#64748B' }}
              >
                Hasta {10 - desktops.length} disponibles
              </span>
            </button>
          )}
        </div>

        {/* Starter Template Picker when adding */}
        {showTemplates && canAdd && (
          <div
            className="animate-sheet-up mt-4 rounded-2xl border p-3"
            style={{
              borderColor: theme.dockBorder,
              backgroundColor: isDark ? '#151822' : '#FFFFFF',
            }}
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold">Elegir plantilla inicial</span>
              <button
                type="button"
                onClick={() => setShowTemplates(false)}
                className="text-[11px] opacity-60 hover:opacity-100"
              >
                Cancelar
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {DESKTOP_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => {
                    onAddDesktop(tpl.id);
                    setShowTemplates(false);
                  }}
                  className="rounded-xl border p-2.5 text-left transition-colors hover:border-opacity-80"
                  style={{ borderColor: theme.dockBorder }}
                >
                  <p className="text-xs font-semibold">{tpl.label}</p>
                  <p
                    className="mt-0.5 text-[10px] leading-snug"
                    style={{ color: isDark ? '#94A3B8' : '#64748B' }}
                  >
                    {tpl.description}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom quick action bar */}
      <div
        className="flex shrink-0 items-center justify-between border-t px-4 py-3"
        style={{ borderColor: theme.dockBorder }}
      >
        <button
          type="button"
          disabled={!canAdd}
          onClick={() => onAddDesktop('clean')}
          className="flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white transition-transform active:scale-95 disabled:opacity-40"
          style={{ backgroundColor: theme.accentColor }}
        >
          <Plus size={14} />
          <span>Crear escritorio ({desktops.length}/10)</span>
        </button>
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border px-3.5 py-2 text-xs font-medium"
          style={{ borderColor: theme.dockBorder }}
        >
          Listo
        </button>
      </div>
    </div>
  );
};
