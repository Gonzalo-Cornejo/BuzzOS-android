import React, { useEffect, useRef, useState } from 'react';
import { X, Upload, RotateCcw } from 'lucide-react';
import {
  AppIconKey,
  CustomIconOverride,
  GlobalIconColors,
  IconPack,
  LauncherApp,
  LauncherTheme,
} from '../types/launcher';
import { AppIcon, AVAILABLE_ICON_KEYS } from './AppIcon';

interface IconSwapModalProps {
  app: LauncherApp | null;
  currentOverride?: CustomIconOverride;
  theme: LauncherTheme;
  iconPack: IconPack;
  globalIconColors?: GlobalIconColors;
  lowResourceMode?: boolean;
  onClose: () => void;
  onSave: (appId: string, override: CustomIconOverride | null) => void;
}

const TINT_PRESETS = ['#E0F2FE', '#38BDF8', '#F59E0B', '#34D399', '#A78BFA', '#FB7185'];

export const IconSwapModal: React.FC<IconSwapModalProps> = ({
  app,
  currentOverride,
  theme,
  iconPack,
  globalIconColors,
  lowResourceMode = false,
  onClose,
  onSave,
}) => {
  const [iconKey, setIconKey] = useState<AppIconKey>(currentOverride?.iconKey || app?.icon || 'globe');
  const [tintColor, setTintColor] = useState<string>(currentOverride?.tintColor || '#E0F2FE');
  const [imageUrl, setImageUrl] = useState<string | undefined>(currentOverride?.imageUrl);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (app) {
      setIconKey(currentOverride?.iconKey || app.icon);
      setTintColor(currentOverride?.tintColor || '#E0F2FE');
      setImageUrl(currentOverride?.imageUrl);
    }
  }, [app, currentOverride]);

  if (!app) return null;

  const isDark = theme.surface === 'dark';

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const previewOverride: CustomIconOverride = {
    iconKey,
    tintColor,
    imageUrl,
  };

  return (
    <div
      className={`animate-launcher-zoom absolute inset-0 z-50 flex flex-col ${
        lowResourceMode ? '' : 'backdrop-blur-xl'
      }`}
      style={{
        backgroundColor: lowResourceMode
          ? isDark
            ? '#060A12'
            : '#F8FAFC'
          : isDark
          ? 'rgba(6, 10, 18, 0.96)'
          : 'rgba(248, 250, 252, 0.96)',
        color: isDark ? '#E0F2FE' : '#0F172A',
      }}
    >
      <div
        className="flex shrink-0 items-center justify-between border-b px-4 py-3"
        style={{ borderColor: theme.dockBorder }}
      >
        <div>
          <h3 className="font-display text-sm font-semibold">Cambiar icono</h3>
          <p className="text-[11px] opacity-65">{app.name}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar selector de icono"
          className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/10"
        >
          <X size={16} />
        </button>
      </div>

      <div className="no-scrollbar flex-1 space-y-4 overflow-y-auto px-4 py-4">
        {/* Live Preview */}
        <div
          className="flex flex-col items-center gap-2 rounded-2xl border py-5"
          style={{ borderColor: theme.dockBorder }}
        >
          <AppIcon
            app={app}
            iconPack={iconPack}
            theme={theme}
            sizePx={64}
            showBadge={false}
            customOverride={previewOverride}
            globalColors={globalIconColors}
            lowResourceMode={lowResourceMode}
          />
          <span className="text-xs font-medium">{app.name}</span>
        </div>

        {/* Upload third-party custom icon image */}
        <div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleUpload}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex w-full items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-medium transition-colors hover:bg-white/10"
            style={{ borderColor: theme.dockBorder }}
          >
            <Upload size={14} style={{ color: theme.accentColor }} />
            <span>Subir imagen de icono de tercero (PNG / SVG)</span>
          </button>
          {imageUrl && (
            <button
              type="button"
              onClick={() => setImageUrl(undefined)}
              className="mt-1.5 text-[11px] opacity-70 underline"
            >
              Quitar imagen personalizada
            </button>
          )}
        </div>

        {/* Tint Color Presets */}
        <div>
          <p className="mb-2 text-xs font-semibold">Color del glifo / borde</p>
          <div className="flex flex-wrap items-center gap-2">
            {TINT_PRESETS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setTintColor(c)}
                className="h-7 w-7 rounded-full border-2 transition-transform"
                style={{
                  backgroundColor: c,
                  borderColor: tintColor === c ? '#FFFFFF' : 'transparent',
                  transform: tintColor === c ? 'scale(1.12)' : 'scale(1)',
                }}
                aria-label={`Color ${c}`}
              />
            ))}
            <input
              type="color"
              value={tintColor}
              onChange={(e) => setTintColor(e.target.value)}
              className="h-7 w-9 cursor-pointer rounded border border-white/20 bg-transparent"
              aria-label="Selector de color personalizado"
            />
          </div>
        </div>

        {/* Glyph Picker */}
        <div>
          <p className="mb-2 text-xs font-semibold">Elegir icono alternativo</p>
          <div className="grid grid-cols-5 gap-2">
            {AVAILABLE_ICON_KEYS.map((key) => {
              const selected = !imageUrl && iconKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setImageUrl(undefined);
                    setIconKey(key);
                  }}
                  className="flex items-center justify-center rounded-xl border p-1.5 transition-colors"
                  style={{
                    borderColor: selected ? theme.accentColor : theme.dockBorder,
                    backgroundColor: selected ? `${theme.accentColor}22` : 'transparent',
                  }}
                >
                  <AppIcon
                    app={{ ...app, icon: key }}
                    iconPack={iconPack}
                    theme={theme}
                    sizePx={34}
                    showBadge={false}
                    customOverride={{ iconKey: key, tintColor }}
                    globalColors={globalIconColors}
                    lowResourceMode={lowResourceMode}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div
        className="flex shrink-0 items-center gap-2 border-t px-4 py-3"
        style={{ borderColor: theme.dockBorder }}
      >
        <button
          type="button"
          onClick={() => {
            onSave(app.id, null);
            onClose();
          }}
          className="flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-medium opacity-80 hover:opacity-100"
          style={{ borderColor: theme.dockBorder }}
        >
          <RotateCcw size={13} />
          <span>Original</span>
        </button>
        <button
          type="button"
          onClick={() => {
            onSave(app.id, previewOverride);
            onClose();
          }}
          className="flex-1 rounded-xl py-2 text-xs font-semibold text-slate-950 transition-transform active:scale-95"
          style={{ backgroundColor: theme.accentColor }}
        >
          Guardar icono
        </button>
      </div>
    </div>
  );
};
