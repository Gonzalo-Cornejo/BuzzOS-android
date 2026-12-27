import React, { useState } from 'react';
import {
  Wifi,
  Bluetooth,
  Plane,
  Flashlight,
  BellOff,
  Sun,
  X,
  Mail,
  MessageSquare,
} from 'lucide-react';
import { LauncherTheme } from '../types/launcher';

interface NotificationShadeProps {
  isOpen: boolean;
  theme: LauncherTheme;
  lowResourceMode?: boolean;
  onClose: () => void;
  onOpenGoogle: () => void;
  onOpenApp: (appId: string) => void;
}

export const NotificationShade: React.FC<NotificationShadeProps> = ({
  isOpen,
  theme,
  lowResourceMode = false,
  onClose,
  onOpenGoogle,
  onOpenApp,
}) => {
  const [wifi, setWifi] = useState(true);
  const [bt, setBt] = useState(true);
  const [airplane, setAirplane] = useState(false);
  const [torch, setTorch] = useState(false);
  const [dnd, setDnd] = useState(false);
  const [brightness, setBrightness] = useState(76);

  const isDark = theme.surface === 'dark';

  const tiles = [
    { id: 'wifi', label: 'Wi-Fi', icon: Wifi, active: wifi, toggle: () => setWifi((v) => !v) },
    { id: 'bt', label: 'Bluetooth', icon: Bluetooth, active: bt, toggle: () => setBt((v) => !v) },
    { id: 'plane', label: 'Avión', icon: Plane, active: airplane, toggle: () => setAirplane((v) => !v) },
    { id: 'torch', label: 'Linterna', icon: Flashlight, active: torch, toggle: () => setTorch((v) => !v) },
    { id: 'dnd', label: 'Silencio', icon: BellOff, active: dnd, toggle: () => setDnd((v) => !v) },
  ];

  return (
    <div
      className={`absolute inset-0 z-50 flex flex-col transition-all duration-200 ease-out ${
        lowResourceMode ? '' : 'backdrop-blur-xl'
      }`}
      style={{
        backgroundColor: lowResourceMode
          ? isDark
            ? '#080B12'
            : '#F1F5F9'
          : isDark
          ? 'rgba(11, 14, 21, 0.94)'
          : 'rgba(241, 245, 249, 0.95)',
        color: isDark ? '#F8FAFC' : '#0F172A',
        transform: isOpen ? 'translate3d(0, 0, 0)' : 'translate3d(0, -100%, 0)',
        opacity: isOpen ? 1 : 0,
        pointerEvents: isOpen ? 'auto' : 'none',
      }}
      aria-hidden={!isOpen}
    >
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <span className="font-display text-sm font-semibold">Centro rápido</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar panel de notificaciones"
          className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/10"
        >
          <X size={16} />
        </button>
      </div>

      {/* Quick Toggle Tiles */}
      <div className="grid grid-cols-5 gap-2 px-4 py-2">
        {tiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <button
              key={tile.id}
              type="button"
              onClick={tile.toggle}
              className="flex flex-col items-center gap-1.5"
            >
              <span
                className="flex h-11 w-11 items-center justify-center rounded-full border transition-colors"
                style={{
                  backgroundColor: tile.active
                    ? theme.accentColor
                    : isDark
                    ? 'rgba(255,255,255,0.08)'
                    : 'rgba(15,23,42,0.06)',
                  borderColor: tile.active ? theme.accentColor : theme.dockBorder,
                  color: tile.active ? '#FFFFFF' : isDark ? '#CBD5E1' : '#334155',
                }}
              >
                <Icon size={17} />
              </span>
              <span className="text-[10px] font-medium">{tile.label}</span>
            </button>
          );
        })}
      </div>

      {/* Brightness slider */}
      <div className="px-4 py-3">
        <div
          className="flex items-center gap-3 rounded-xl border px-3 py-2.5"
          style={{
            borderColor: theme.dockBorder,
            backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#FFFFFF',
          }}
        >
          <Sun size={15} style={{ color: theme.accentColor }} />
          <input
            type="range"
            min={20}
            max={100}
            value={brightness}
            onChange={(e) => setBrightness(Number(e.target.value))}
            aria-label="Brillo de pantalla"
            className="h-1.5 w-full cursor-pointer accent-amber-500"
          />
          <span className="font-mono-num w-8 text-right text-[11px] opacity-75">
            {brightness}%
          </span>
        </div>
      </div>

      {/* Notifications list */}
      <div className="flex-1 space-y-2 overflow-y-auto px-4 py-2">
        <p className="text-[11px] font-medium opacity-60">Notificaciones recientes</p>

        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenApp('correo');
          }}
          className="flex w-full items-start gap-3 rounded-2xl border p-3 text-left transition-opacity hover:opacity-85"
          style={{
            borderColor: theme.dockBorder,
            backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#FFFFFF',
          }}
        >
          <Mail size={16} className="mt-0.5 shrink-0 text-rose-400" />
          <div className="min-w-0">
            <p className="text-xs font-semibold">Correo · 5 mensajes nuevos</p>
            <p className="mt-0.5 truncate text-[11px] opacity-70">
              Nuevo paquete de iconos compartido por la comunidad.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenApp('mensajes');
          }}
          className="flex w-full items-start gap-3 rounded-2xl border p-3 text-left transition-opacity hover:opacity-85"
          style={{
            borderColor: theme.dockBorder,
            backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#FFFFFF',
          }}
        >
          <MessageSquare size={16} className="mt-0.5 shrink-0 text-sky-400" />
          <div className="min-w-0">
            <p className="text-xs font-semibold">Mensajes · Lucía</p>
            <p className="mt-0.5 truncate text-[11px] opacity-70">
              ¿Viste el resumen de noticias en Google Discover?
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenGoogle();
          }}
          className="w-full rounded-xl border px-3 py-2 text-center text-xs font-medium transition-colors hover:bg-white/10"
          style={{ borderColor: theme.dockBorder, color: theme.accentColor }}
        >
          Abrir Google Noticias
        </button>
      </div>

      {/* Dismiss gesture bar */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Subir panel"
        className="flex w-full items-center justify-center py-3"
      >
        <span className="h-1 w-16 rounded-full bg-current opacity-25" />
      </button>
    </div>
  );
};
