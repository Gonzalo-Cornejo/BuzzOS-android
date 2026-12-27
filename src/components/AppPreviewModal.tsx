import React, { useEffect, useState } from 'react';
import { X, Play, Pause, RotateCcw, Plus, Trash2 } from 'lucide-react';
import {
  CustomIconOverride,
  GlobalIconColors,
  IconPack,
  LauncherApp,
  LauncherTheme,
} from '../types/launcher';
import { AppIcon } from './AppIcon';

interface AppPreviewModalProps {
  app: LauncherApp | null;
  theme: LauncherTheme;
  iconPack: IconPack;
  customOverride?: CustomIconOverride;
  globalIconColors?: GlobalIconColors;
  lowResourceMode?: boolean;
  onClose: () => void;
  onPinToDesktop: (app: LauncherApp) => void;
  onOpenGoogle: () => void;
}

const NOTES_STORAGE_KEY = 'buzzos-quick-notes-v1';

export const AppPreviewModal: React.FC<AppPreviewModalProps> = ({
  app,
  theme,
  iconPack,
  customOverride,
  globalIconColors,
  lowResourceMode = false,
  onClose,
  onPinToDesktop,
  onOpenGoogle,
}) => {
  const isDark = theme.surface === 'dark';

  // Functional Calculator state
  const [calcDisplay, setCalcDisplay] = useState('0');
  const [calcPrev, setCalcPrev] = useState<number | null>(null);
  const [calcOp, setCalcOp] = useState<string | null>(null);
  const [calcReset, setCalcReset] = useState(false);

  // Functional Stopwatch state for Reloj
  const [elapsedMs, setElapsedMs] = useState(0);
  const [running, setRunning] = useState(false);

  // Functional Notes persisted in localStorage
  const [notes, setNotes] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(NOTES_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return ['Configurar escritorios 1 a 5', 'Probar tema Horizonte Alpino'];
  });
  const [noteInput, setNoteInput] = useState('');

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setElapsedMs((v) => v + 50), 50);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    try {
      localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
    } catch {
      // ignore
    }
  }, [notes]);

  if (!app) return null;

  const handleCalcDigit = (d: string) => {
    if (calcReset || calcDisplay === '0') {
      setCalcDisplay(d === '.' ? '0.' : d);
      setCalcReset(false);
    } else {
      if (d === '.' && calcDisplay.includes('.')) return;
      setCalcDisplay(calcDisplay + d);
    }
  };

  const handleCalcOp = (op: string) => {
    const num = parseFloat(calcDisplay);
    if (calcPrev !== null && calcOp && !calcReset) {
      const res =
        calcOp === '+'
          ? calcPrev + num
          : calcOp === '-'
          ? calcPrev - num
          : calcOp === '×'
          ? calcPrev * num
          : num !== 0
          ? calcPrev / num
          : 0;
      setCalcPrev(res);
      setCalcDisplay(String(Number(res.toFixed(6))));
    } else {
      setCalcPrev(num);
    }
    setCalcOp(op);
    setCalcReset(true);
  };

  const handleCalcEquals = () => {
    if (calcPrev === null || !calcOp) return;
    const num = parseFloat(calcDisplay);
    const res =
      calcOp === '+'
        ? calcPrev + num
        : calcOp === '-'
        ? calcPrev - num
        : calcOp === '×'
        ? calcPrev * num
        : num !== 0
        ? calcPrev / num
        : 0;
    setCalcDisplay(String(Number(res.toFixed(6))));
    setCalcPrev(null);
    setCalcOp(null);
    setCalcReset(true);
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    const text = noteInput.trim();
    if (!text) return;
    setNotes((prev) => [text, ...prev]);
    setNoteInput('');
  };

  const minutes = String(Math.floor(elapsedMs / 60000)).padStart(2, '0');
  const seconds = String(Math.floor((elapsedMs % 60000) / 1000)).padStart(2, '0');
  const centi = String(Math.floor((elapsedMs % 1000) / 10)).padStart(2, '0');

  return (
    <div
      className="animate-launcher-zoom absolute inset-0 z-50 flex flex-col"
      style={{
        backgroundColor: isDark ? '#0E1118' : '#F8FAFC',
        color: isDark ? '#F1F5F9' : '#0F172A',
      }}
    >
      {/* Top App Bar */}
      <div
        className="flex shrink-0 items-center justify-between border-b px-4 py-3"
        style={{ borderColor: theme.dockBorder }}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <AppIcon
            app={app}
            iconPack={iconPack}
            theme={theme}
            sizePx={30}
            showBadge={false}
            customOverride={customOverride}
            globalColors={globalIconColors}
            lowResourceMode={lowResourceMode}
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{app.name}</p>
            <p className="truncate text-[10px] opacity-60">
              {app.category} · v{app.version}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar aplicación"
          className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/10"
        >
          <X size={17} />
        </button>
      </div>

      {/* App Interactive Body */}
      <div className="no-scrollbar flex-1 overflow-y-auto px-4 py-5">
        {app.id === 'calculadora' ? (
          <div className="flex h-full flex-col justify-end gap-3">
            <div className="rounded-2xl border p-4 text-right" style={{ borderColor: theme.dockBorder }}>
              <p className="font-mono-num text-xs opacity-50">
                {calcPrev !== null ? `${calcPrev} ${calcOp ?? ''}` : ''}
              </p>
              <p className="font-display font-mono-num truncate text-4xl font-semibold">
                {calcDisplay}
              </p>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {['C', '÷', '×', '-', '7', '8', '9', '+', '4', '5', '6', '=', '1', '2', '3', '0'].map(
                (key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      if (key === 'C') {
                        setCalcDisplay('0');
                        setCalcPrev(null);
                        setCalcOp(null);
                      } else if (key === '=') {
                        handleCalcEquals();
                      } else if (['+', '-', '×', '÷'].includes(key)) {
                        handleCalcOp(key);
                      } else {
                        handleCalcDigit(key);
                      }
                    }}
                    className="font-mono-num flex h-12 items-center justify-center rounded-xl border text-base font-semibold transition-transform active:scale-95"
                    style={{
                      borderColor: theme.dockBorder,
                      backgroundColor: ['+', '-', '×', '÷', '='].includes(key)
                        ? theme.accentColor
                        : isDark
                        ? '#171B26'
                        : '#FFFFFF',
                      color: ['+', '-', '×', '÷', '='].includes(key) ? '#FFFFFF' : undefined,
                    }}
                  >
                    {key}
                  </button>
                )
              )}
            </div>
          </div>
        ) : app.id === 'reloj' ? (
          <div className="flex h-full flex-col items-center justify-center gap-6">
            <p className="text-xs opacity-60">Cronómetro</p>
            <div className="font-display font-mono-num text-5xl font-light tracking-tight">
              {minutes}:{seconds}
              <span className="text-2xl opacity-60">.{centi}</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setRunning((v) => !v)}
                className="flex h-12 items-center gap-2 rounded-full px-6 text-xs font-semibold text-white"
                style={{ backgroundColor: theme.accentColor }}
              >
                {running ? <Pause size={16} /> : <Play size={16} />}
                <span>{running ? 'Pausar' : 'Iniciar'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setElapsedMs(0);
                }}
                aria-label="Reiniciar cronómetro"
                className="flex h-12 w-12 items-center justify-center rounded-full border"
                style={{ borderColor: theme.dockBorder }}
              >
                <RotateCcw size={16} />
              </button>
            </div>
          </div>
        ) : app.id === 'bloc-notas' ? (
          <div className="space-y-4">
            <form onSubmit={handleAddNote} className="flex gap-2">
              <input
                type="text"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Escribir una nota rápida..."
                className="flex-1 rounded-xl border bg-transparent px-3 py-2 text-xs outline-none"
                style={{ borderColor: theme.dockBorder }}
              />
              <button
                type="submit"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
                style={{ backgroundColor: theme.accentColor }}
              >
                <Plus size={16} />
              </button>
            </form>
            <div className="space-y-2">
              {notes.map((n, i) => (
                <div
                  key={`${n}-${i}`}
                  className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs"
                  style={{ borderColor: theme.dockBorder }}
                >
                  <span className="leading-snug">{n}</span>
                  <button
                    type="button"
                    onClick={() => setNotes((prev) => prev.filter((_, idx) => idx !== i))}
                    aria-label="Eliminar nota"
                    className="opacity-45 hover:text-rose-400 hover:opacity-100"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
            <AppIcon
              app={app}
              iconPack={iconPack}
              theme={theme}
              sizePx={68}
              showBadge={false}
              customOverride={customOverride}
              globalColors={globalIconColors}
              lowResourceMode={lowResourceMode}
            />
            <div className="max-w-[240px]">
              <h3 className="font-display text-lg font-semibold">{app.name}</h3>
              <p className="mt-1.5 text-xs leading-relaxed opacity-70">{app.description}</p>
              <p className="font-mono-num mt-2 text-[10px] opacity-45">{app.packageName}</p>
            </div>

            <div className="mt-2 flex flex-col gap-2">
              {app.id === 'google' || app.id === 'noticias' ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenGoogle();
                  }}
                  className="rounded-xl px-4 py-2 text-xs font-semibold text-white"
                  style={{ backgroundColor: theme.accentColor }}
                >
                  Ir a Google Noticias
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => onPinToDesktop(app)}
                className="rounded-xl border px-4 py-2 text-xs font-medium transition-colors hover:bg-white/10"
                style={{ borderColor: theme.dockBorder }}
              >
                Añadir acceso al escritorio
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Gesture Home Bar */}
      <button
        type="button"
        onClick={onClose}
        className="flex w-full shrink-0 flex-col items-center gap-1 py-2.5 text-[10px] opacity-60 hover:opacity-100"
      >
        <span className="h-1 w-24 rounded-full bg-current" />
        <span>Volver al inicio</span>
      </button>
    </div>
  );
};
