import React, { memo, useEffect, useState } from 'react';
import {
  CloudSun,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Search,
  Mic,
  Check,
  Plus,
  Minus,
  Cpu,
  CalendarDays,
  Quote,
} from 'lucide-react';
import { DesktopWidget as WidgetData, LauncherTheme } from '../types/launcher';

interface DesktopWidgetProps {
  widget: WidgetData;
  theme: LauncherTheme;
  lowResourceMode?: boolean;
  onOpenGoogle: () => void;
  onOpenApp: (appId: string) => void;
  onCycleWidget?: () => void;
}

const TRACKS = [
  { title: 'Derezzed Minimal', artist: 'Grid Echo', duration: '3:12' },
  { title: 'Horizonte Claro', artist: 'Norte Sonoro', duration: '4:05' },
  { title: 'Sendero de Cristal', artist: 'Estación Verde', duration: '2:58' },
];

const INITIAL_TASKS = [
  { id: 't1', text: 'Probar iconos BlackBerry cristal', done: true },
  { id: 't2', text: 'Organizar escritorios 1 al 10', done: false },
  { id: 't3', text: 'Revisar novedades en Google', done: false },
];

const COUNTER_KEY = 'buzzos-widget-counter-v1';

const DesktopWidgetComponent: React.FC<DesktopWidgetProps> = ({
  widget,
  theme,
  lowResourceMode = false,
  onOpenGoogle,
  onOpenApp,
  onCycleWidget,
}) => {
  const [now, setNow] = useState(new Date());
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [counter, setCounter] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(COUNTER_KEY);
      return raw ? Number(raw) : 4;
    } catch {
      return 4;
    }
  });

  useEffect(() => {
    let timeoutId: number;
    const scheduleNext = () => {
      const current = new Date();
      setNow(current);
      const msUntilNextMinute =
        (60 - current.getSeconds()) * 1000 - current.getMilliseconds() + 50;
      timeoutId = window.setTimeout(scheduleNext, Math.max(1000, msUntilNextMinute));
    };
    const initial = new Date();
    const firstDelay = (60 - initial.getSeconds()) * 1000 - initial.getMilliseconds() + 50;
    timeoutId = window.setTimeout(scheduleNext, Math.max(1000, firstDelay));
    return () => window.clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(COUNTER_KEY, String(counter));
    } catch {
      // ignore
    }
  }, [counter]);

  const hours = now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  const dateLabel = now.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  const formattedDate = dateLabel.charAt(0).toUpperCase() + dateLabel.slice(1);
  const track = TRACKS[trackIndex];

  const surfaceBlurClass = lowResourceMode ? '' : 'backdrop-blur-md';
  const cardStyle: React.CSSProperties = {
    backgroundColor: lowResourceMode
      ? theme.surface === 'dark'
        ? 'rgba(8, 14, 24, 0.84)'
        : 'rgba(255, 255, 255, 0.88)'
      : theme.widgetBg,
    borderColor: theme.dockBorder,
    color: theme.widgetText,
  };

  if (widget.type === 'clock') {
    return (
      <div
        className="w-full px-1 py-2 select-none"
        onDoubleClick={(e) => {
          e.stopPropagation();
          onCycleWidget?.();
        }}
        title="Doble toque para cambiar widget"
      >
        <div
          className="font-display font-mono-num text-[58px] leading-none font-light tracking-tight"
          style={{
            color: theme.widgetText,
            textShadow: lowResourceMode
              ? 'none'
              : theme.surface === 'dark'
              ? '0 2px 18px rgba(0,0,0,0.45)'
              : '0 1px 10px rgba(255,255,255,0.45)',
          }}
        >
          {hours}
        </div>
        <div
          className="mt-1.5 flex items-center justify-between text-[13px] font-medium"
          style={{
            color: theme.widgetMuted,
          }}
        >
          <span className="truncate">{formattedDate}</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenApp('clima');
            }}
            className="flex shrink-0 items-center gap-1.5 rounded-lg px-1.5 py-0.5 transition-opacity hover:opacity-80"
          >
            <CloudSun size={15} style={{ color: theme.accentColor }} />
            <span className="font-mono-num">21°</span>
          </button>
        </div>
      </div>
    );
  }

  // Third-party preset: Tron Minimal System Monitor
  if (widget.type === 'system') {
    const secondary = theme.secondaryAccent || '#F59E0B';
    return (
      <div
        className={`w-full rounded-2xl border p-3.5 ${surfaceBlurClass}`}
        style={cardStyle}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-2.5 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold">
            <Cpu size={14} style={{ color: theme.accentColor }} />
            <span>Monitor Grid</span>
          </div>
          <span className="text-[10px]" style={{ color: theme.widgetMuted }}>
            {widget.author || 'Grid Widgets'}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl border px-2 py-2" style={{ borderColor: theme.dockBorder }}>
            <div className="text-[10px]" style={{ color: theme.widgetMuted }}>Batería</div>
            <div className="font-display font-mono-num mt-0.5 text-base font-semibold" style={{ color: theme.accentColor }}>
              88%
            </div>
          </div>
          <div className="rounded-xl border px-2 py-2" style={{ borderColor: theme.dockBorder }}>
            <div className="text-[10px]" style={{ color: theme.widgetMuted }}>Memoria</div>
            <div className="font-display font-mono-num mt-0.5 text-base font-semibold">
              4.2G
            </div>
          </div>
          <div className="rounded-xl border px-2 py-2" style={{ borderColor: theme.dockBorder }}>
            <div className="text-[10px]" style={{ color: theme.widgetMuted }}>Libre</div>
            <div className="font-display font-mono-num mt-0.5 text-base font-semibold" style={{ color: secondary }}>
              96G
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Third-party preset: Daily Counter Goal
  if (widget.type === 'counter') {
    const goal = 10;
    const pct = Math.min(100, Math.round((counter / goal) * 100));
    return (
      <div
        className={`w-full rounded-2xl border p-3.5 ${surfaceBlurClass}`}
        style={cardStyle}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold">Meta diaria</p>
            <p className="text-[10px]" style={{ color: theme.widgetMuted }}>
              {widget.author || 'FocusPack'} · Objetivo {goal}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCounter((c) => Math.max(0, c - 1))}
              aria-label="Restar 1"
              className="flex h-8 w-8 items-center justify-center rounded-lg border"
              style={{ borderColor: theme.dockBorder }}
            >
              <Minus size={14} />
            </button>
            <span className="font-display font-mono-num min-w-[28px] text-center text-lg font-semibold">
              {counter}
            </span>
            <button
              type="button"
              onClick={() => setCounter((c) => c + 1)}
              aria-label="Sumar 1"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-950"
              style={{ backgroundColor: theme.accentColor }}
            >
              <Plus size={14} />
            </button>
          </div>
        </div>
        <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full transition-all duration-200"
            style={{ width: `${pct}%`, backgroundColor: theme.accentColor }}
          />
        </div>
      </div>
    );
  }

  // Third-party preset: Compact Agenda
  if (widget.type === 'agenda') {
    return (
      <div
        className={`w-full rounded-2xl border p-3.5 ${surfaceBlurClass}`}
        style={cardStyle}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold">
            <CalendarDays size={14} style={{ color: theme.accentColor }} />
            <span>Agenda de hoy</span>
          </div>
          <span className="text-[10px]" style={{ color: theme.widgetMuted }}>
            {widget.author || 'Chronos UI'}
          </span>
        </div>
        <div className="space-y-1.5 text-[11px]">
          <div className="flex items-center justify-between">
            <span>Revisión de diseño</span>
            <span className="font-mono-num" style={{ color: theme.accentColor }}>10:30</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Sincronización de equipo</span>
            <span className="font-mono-num" style={{ color: theme.widgetMuted }}>15:00</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Lectura en Google Noticias</span>
            <span className="font-mono-num" style={{ color: theme.widgetMuted }}>20:00</span>
          </div>
        </div>
      </div>
    );
  }

  // Third-party preset: Minimalist Quote
  if (widget.type === 'quote') {
    return (
      <div
        className={`w-full rounded-2xl border p-4 ${surfaceBlurClass}`}
        style={cardStyle}
        onClick={(e) => e.stopPropagation()}
      >
        <Quote size={16} style={{ color: theme.secondaryAccent || theme.accentColor }} />
        <p className="font-display mt-2 text-sm leading-snug font-medium">
          La simplicidad es la máxima sofisticación.
        </p>
        <p className="mt-1.5 text-[11px]" style={{ color: theme.widgetMuted }}>
          {widget.author || 'Krono Studio'}
        </p>
      </div>
    );
  }

  // Custom imported third-party widget (safe structured rendering)
  if (widget.type === 'custom' && widget.customData) {
    const d = widget.customData;
    const accent = d.accentColor || theme.accentColor;
    return (
      <div
        className={`w-full rounded-2xl border p-3.5 ${surfaceBlurClass}`}
        style={{
          ...cardStyle,
          borderColor: `${accent}55`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold">{d.title}</p>
            {d.subtitle && (
              <p className="mt-0.5 truncate text-[11px]" style={{ color: theme.widgetMuted }}>
                {d.subtitle}
              </p>
            )}
          </div>
          {d.primaryValue && (
            <span
              className="font-display font-mono-num shrink-0 text-xl font-semibold"
              style={{ color: accent }}
            >
              {d.primaryValue}
            </span>
          )}
        </div>
        {d.items && d.items.length > 0 && (
          <div className="mt-2.5 space-y-1 border-t pt-2 text-[11px]" style={{ borderColor: theme.dockBorder }}>
            {d.items.slice(0, 4).map((line, i) => (
              <p key={i} className="truncate" style={{ color: theme.widgetMuted }}>
                · {line}
              </p>
            ))}
          </div>
        )}
        <p className="mt-2 text-[10px]" style={{ color: theme.widgetMuted }}>
          Widget de terceros · {d.author || widget.author || 'Externo'}
        </p>
      </div>
    );
  }

  if (widget.type === 'weather') {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onOpenApp('clima');
        }}
        className={`w-full rounded-2xl border p-4 text-left transition-transform duration-150 active:scale-[0.98] ${surfaceBlurClass}`}
        style={cardStyle}
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium" style={{ color: theme.widgetMuted }}>
              Madrid · Hoy
            </p>
            <div className="font-display font-mono-num mt-0.5 text-4xl font-medium">21°</div>
            <p className="mt-1 text-xs" style={{ color: theme.widgetMuted }}>
              Parcialmente soleado · Máx 23° / Mín 13°
            </p>
          </div>
          <CloudSun size={36} strokeWidth={1.6} style={{ color: theme.accentColor }} />
        </div>
        <div
          className="mt-3 grid grid-cols-4 gap-2 border-t pt-2.5 text-center text-[11px]"
          style={{ borderColor: theme.dockBorder, color: theme.widgetMuted }}
        >
          <div>
            <div>12:00</div>
            <div className="font-mono-num mt-0.5 font-semibold" style={{ color: theme.widgetText }}>20°</div>
          </div>
          <div>
            <div>15:00</div>
            <div className="font-mono-num mt-0.5 font-semibold" style={{ color: theme.widgetText }}>23°</div>
          </div>
          <div>
            <div>18:00</div>
            <div className="font-mono-num mt-0.5 font-semibold" style={{ color: theme.widgetText }}>19°</div>
          </div>
          <div>
            <div>21:00</div>
            <div className="font-mono-num mt-0.5 font-semibold" style={{ color: theme.widgetText }}>15°</div>
          </div>
        </div>
      </button>
    );
  }

  if (widget.type === 'music') {
    return (
      <div
        className={`w-full rounded-2xl border p-3.5 ${surfaceBlurClass}`}
        style={cardStyle}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{track.title}</p>
            <p className="truncate text-xs" style={{ color: theme.widgetMuted }}>
              {track.artist} · {track.duration}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              aria-label="Anterior"
              onClick={() => setTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length)}
              className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-white/10"
            >
              <SkipBack size={15} />
            </button>
            <button
              type="button"
              aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
              onClick={() => setIsPlaying((prev) => !prev)}
              className="flex h-9 w-9 items-center justify-center rounded-full text-slate-950 transition-transform active:scale-95"
              style={{ backgroundColor: theme.accentColor }}
            >
              {isPlaying ? <Pause size={15} /> : <Play size={15} className="translate-x-[1px]" />}
            </button>
            <button
              type="button"
              aria-label="Siguiente"
              onClick={() => setTrackIndex((prev) => (prev + 1) % TRACKS.length)}
              className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-white/10"
            >
              <SkipForward size={15} />
            </button>
          </div>
        </div>
        <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: isPlaying ? '64%' : '32%',
              backgroundColor: theme.accentColor,
            }}
          />
        </div>
      </div>
    );
  }

  if (widget.type === 'notes') {
    return (
      <div
        className={`w-full rounded-2xl border p-3.5 ${surfaceBlurClass}`}
        style={cardStyle}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-semibold">Notas rápidas</span>
          <button
            type="button"
            onClick={() => onOpenApp('bloc-notas')}
            className="text-[11px] font-medium hover:underline"
            style={{ color: theme.accentColor }}
          >
            Abrir
          </button>
        </div>
        <div className="space-y-1.5">
          {tasks.map((task) => (
            <button
              key={task.id}
              type="button"
              onClick={() =>
                setTasks((prev) =>
                  prev.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t))
                )
              }
              className="flex w-full items-center gap-2.5 py-0.5 text-left text-xs transition-opacity hover:opacity-90"
            >
              <span
                className="flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors"
                style={{
                  borderColor: task.done ? theme.accentColor : theme.widgetMuted,
                  backgroundColor: task.done ? theme.accentColor : 'transparent',
                  color: '#08101A',
                }}
              >
                {task.done && <Check size={11} strokeWidth={2.8} />}
              </span>
              <span
                className={`truncate ${task.done ? 'line-through opacity-60' : ''}`}
                style={{ color: theme.widgetText }}
              >
                {task.text}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onOpenGoogle();
      }}
      className={`flex w-full items-center justify-between rounded-2xl border px-3.5 py-2.5 transition-transform active:scale-[0.98] ${surfaceBlurClass}`}
      style={cardStyle}
    >
      <div className="flex items-center gap-2.5 text-sm" style={{ color: theme.widgetMuted }}>
        <Search size={16} style={{ color: theme.accentColor }} />
        <span>Buscar en Google...</span>
      </div>
      <Mic size={16} style={{ color: theme.secondaryAccent || theme.accentColor }} />
    </button>
  );
};

export const DesktopWidget = memo(DesktopWidgetComponent);
