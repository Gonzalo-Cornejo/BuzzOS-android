import React, { useRef, useState } from 'react';
import {
  Palette,
  Shapes,
  LayoutGrid,
  Hand,
  Plus,
  Trash2,
  Upload,
  RotateCcw,
  Check,
  Download,
  Zap,
} from 'lucide-react';
import {
  AlphabetMode,
  DesktopPage,
  DesktopWidget,
  DoubleTapAction,
  DrawerLayout,
  GlobalIconColors,
  IconPack,
  LauncherSettings,
  LauncherTheme,
  TransitionStyle,
} from '../types/launcher';
import { INSTALLED_APPS } from '../data/apps';
import { THIRD_PARTY_WIDGET_PRESETS } from '../data/themes';
import { AppIcon } from './AppIcon';

type StudioTab = 'themes' | 'icons' | 'desktops' | 'gestures';

interface ThemeStudioPanelProps {
  settings: LauncherSettings;
  themes: LauncherTheme[];
  iconPacks: IconPack[];
  desktops: DesktopPage[];
  activeTheme: LauncherTheme;
  activeIconPack: IconPack;
  onUpdateSettings: (partial: Partial<LauncherSettings>) => void;
  onAddDesktop: (templateId?: string) => void;
  onRemoveLastDesktop: () => void;
  onOpenOverview: () => void;
  onImportTheme: (theme: LauncherTheme) => void;
  onImportIconPack: (pack: IconPack) => void;
  customWidgets: DesktopWidget[];
  onApplyWidgetToHome: (widget: DesktopWidget) => void;
  onAddCustomWidget: (widget: DesktopWidget) => void;
  onResetAll: () => void;
  onCloseMobile?: () => void;
}

export const ThemeStudioPanel: React.FC<ThemeStudioPanelProps> = ({
  settings,
  themes,
  iconPacks,
  desktops,
  activeTheme,
  activeIconPack,
  onUpdateSettings,
  onAddDesktop,
  onRemoveLastDesktop,
  onOpenOverview,
  onImportTheme,
  onImportIconPack,
  customWidgets,
  onApplyWidgetToHome,
  onAddCustomWidget,
  onResetAll,
  onCloseMobile,
}) => {
  const [tab, setTab] = useState<StudioTab>('themes');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [customPackName, setCustomPackName] = useState('');
  const [customPackBg, setCustomPackBg] = useState('#0B1524');
  const [customPackAccent, setCustomPackAccent] = useState('#38BDF8');
  const [customPackRadius, setCustomPackRadius] = useState('24%');
  const [showPackCreator, setShowPackCreator] = useState(false);

  const [showWidgetCreator, setShowWidgetCreator] = useState(false);
  const [widgetTitle, setWidgetTitle] = useState('');
  const [widgetSubtitle, setWidgetSubtitle] = useState('');
  const [widgetValue, setWidgetValue] = useState('');
  const [widgetAccent, setWidgetAccent] = useState('#38BDF8');

  const wallpaperInputRef = useRef<HTMLInputElement>(null);
  const jsonInputRef = useRef<HTMLInputElement>(null);

  const flash = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 2600);
  };

  const handleWallpaperUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateSettings({ customWallpaperUrl: reader.result });
        flash('Fondo personalizado aplicado.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleJsonImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed.type === 'iconpack' && parsed.name) {
          const newPack: IconPack = {
            id: `custom-pack-${Date.now()}`,
            name: String(parsed.name),
            author: String(parsed.author || 'Importado'),
            description: String(parsed.description || 'Paquete de iconos de terceros importado.'),
            style: 'custom',
            shapeRadius: String(parsed.shapeRadius || '24%'),
            strokeWidth: Number(parsed.strokeWidth || 1.8),
            customAccent: String(parsed.accentColor || '#38BDF8'),
            customBg: String(parsed.bgColor || '#0F172A'),
            previewColors: [
              String(parsed.bgColor || '#0F172A'),
              String(parsed.accentColor || '#38BDF8'),
            ],
            isCustom: true,
          };
          onImportIconPack(newPack);
          flash(`Paquete «${newPack.name}» importado.`);
        } else if (parsed.type === 'widget' && parsed.title) {
          const newWidget: DesktopWidget = {
            id: `custom-widget-${Date.now()}`,
            type: 'custom',
            label: String(parsed.title),
            author: String(parsed.author || 'Tercero'),
            isThirdParty: true,
            customData: {
              title: String(parsed.title),
              subtitle: parsed.subtitle ? String(parsed.subtitle) : undefined,
              primaryValue: parsed.primaryValue ? String(parsed.primaryValue) : undefined,
              accentColor: parsed.accentColor ? String(parsed.accentColor) : '#38BDF8',
              author: String(parsed.author || 'Tercero'),
              items: Array.isArray(parsed.items) ? parsed.items.map(String) : undefined,
            },
          };
          onAddCustomWidget(newWidget);
          onApplyWidgetToHome(newWidget);
          flash(`Widget «${newWidget.label}» aplicado.`);
        } else if (parsed.name && parsed.accentColor) {
          const newTheme: LauncherTheme = {
            ...activeTheme,
            id: `custom-theme-${Date.now()}`,
            name: String(parsed.name),
            author: String(parsed.author || 'Homepack importado'),
            description: String(parsed.description || 'Tema personalizado importado por JSON.'),
            accentColor: String(parsed.accentColor),
            surface: parsed.surface === 'light' ? 'light' : 'dark',
            isCustom: true,
          };
          onImportTheme(newTheme);
          flash(`Tema «${newTheme.name}» aplicado.`);
        } else {
          flash('El archivo JSON no tiene un formato válido.');
        }
      } catch {
        flash('No se pudo leer el archivo JSON.');
      }
    };
    reader.readAsText(file);
  };

  const handleExportHomepack = () => {
    const payload = {
      name: `${activeTheme.name} (Copia)`,
      author: 'BuzzOS Studio',
      surface: activeTheme.surface,
      accentColor: activeTheme.accentColor,
      iconPackId: activeIconPack.id,
      gridColumns: settings.gridColumns,
      transitionStyle: settings.transitionStyle,
      desktopCount: desktops.length,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `buzzos-homepack-${activeTheme.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    flash('Homepack exportado en formato JSON.');
  };

  const handleCreateCustomPack = (e: React.FormEvent) => {
    e.preventDefault();
    const name = customPackName.trim() || 'Pack Tercero';
    const newPack: IconPack = {
      id: `custom-pack-${Date.now()}`,
      name,
      author: 'Personalizado',
      description: 'Estilo creado para compatibilidad de terceros.',
      style: 'custom',
      shapeRadius: customPackRadius,
      strokeWidth: 1.8,
      customBg: customPackBg,
      customAccent: customPackAccent,
      previewColors: [customPackBg, customPackAccent],
      isCustom: true,
    };
    onImportIconPack(newPack);
    setCustomPackName('');
    setShowPackCreator(false);
    flash(`Paquete «${name}» creado y activado.`);
  };

  const sampleApps = INSTALLED_APPS.slice(0, 4);

  const globalIconColors: GlobalIconColors = {
    glyphColor: settings.customIconGlyphColor,
    bgColor: settings.customIconBgColor,
    borderColor: settings.customIconBorderColor,
    bgOpacity: settings.customIconBgOpacity,
  };

  const hasCustomIconColors = Boolean(
    settings.customIconGlyphColor ||
      settings.customIconBgColor ||
      settings.customIconBorderColor ||
      (settings.customIconBgOpacity !== undefined && settings.customIconBgOpacity !== 36)
  );

  const GLYPH_PRESETS = ['#E0F2FE', '#38BDF8', '#22D3EE', '#F59E0B', '#34D399', '#F43F5E', '#FFFFFF'];
  const BG_PRESETS = ['#08101A', '#0E1C2E', '#111827', '#06283D', '#2D1B3E', '#1A2E26', '#000000'];
  const BORDER_PRESETS = ['#38BDF8', '#22D3EE', '#F59E0B', '#34D399', '#A78BFA', '#FB7185', '#FFFFFF'];

  const tabs: { id: StudioTab; label: string; icon: React.FC<{ size?: number }> }[] = [
    { id: 'themes', label: 'Temas', icon: Palette },
    { id: 'icons', label: 'Iconos', icon: Shapes },
    { id: 'desktops', label: 'Escritorios', icon: LayoutGrid },
    { id: 'gestures', label: 'Gestos', icon: Hand },
  ];

  const transitions: { id: TransitionStyle; label: string; desc: string }[] = [
    { id: 'fluid', label: 'Fluida', desc: 'Desplazamiento suave con resorte' },
    { id: 'cube', label: 'Cubo 3D', desc: 'Rotación lateral en perspectiva' },
    { id: 'depth', label: 'Profundidad', desc: 'Escala con efecto parallax' },
    { id: 'stack', label: 'Pila', desc: 'Tarjetas superpuestas' },
    { id: 'fade', label: 'Desvanecer', desc: 'Transición óptica sutil' },
  ];

  const doubleTapOptions: { id: DoubleTapAction; label: string }[] = [
    { id: 'drawer', label: 'Abrir menú principal (A–Z)' },
    { id: 'overview', label: 'Abrir gestor de escritorios (1–10)' },
    { id: 'google', label: 'Abrir Google Noticias' },
    { id: 'studio', label: 'Abrir personalización' },
    { id: 'none', label: 'Ninguna acción' },
  ];

  return (
    <div className="flex h-full flex-col bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      {/* Studio Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <div>
          <h2 className="font-display text-base font-semibold tracking-tight">
            Estudio de personalización
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Temas, paquetes de iconos y gestos en vivo
          </p>
        </div>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium dark:border-slate-700"
          >
            Listo
          </button>
        )}
      </div>

      {/* Tab Bar */}
      <div className="grid shrink-0 grid-cols-4 gap-1 border-b border-slate-200 bg-slate-50/70 p-2 dark:border-slate-800 dark:bg-slate-950/40">
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex flex-col items-center gap-1 rounded-xl px-2 py-2 text-[11px] font-medium transition-colors ${
                active
                  ? 'bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900'
                  : 'text-slate-600 hover:bg-slate-200/60 dark:text-slate-400 dark:hover:bg-slate-800/70'
              }`}
            >
              <Icon size={15} />
              <span className="whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </div>

      {feedback && (
        <div className="mx-5 mt-3 rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white dark:bg-amber-500 dark:text-slate-950">
          {feedback}
        </div>
      )}

      {/* Scrollable Controls */}
      <div className="no-scrollbar flex-1 overflow-y-auto px-5 py-4">
        {tab === 'themes' && (
          <div className="space-y-5">
            <div>
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Homepacks curados
              </h3>
              <div className="mt-2.5 space-y-2.5">
                {themes.map((t) => {
                  const selected = settings.themeId === t.id && !settings.customWallpaperUrl;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() =>
                        onUpdateSettings({ themeId: t.id, customWallpaperUrl: undefined })
                      }
                      className={`flex w-full items-center gap-3 rounded-2xl border p-2.5 text-left transition-all ${
                        selected
                          ? 'border-slate-900 bg-slate-50 dark:border-amber-400 dark:bg-slate-800/70'
                          : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
                      }`}
                    >
                      <div
                        className="h-14 w-11 shrink-0 overflow-hidden rounded-xl border border-black/10"
                        style={{ background: t.wallpaperFallback }}
                      >
                        {t.wallpaperUrl && (
                          <img
                            src={t.wallpaperUrl}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-[13px] font-semibold">{t.name}</span>
                          {selected && <Check size={14} className="shrink-0 text-amber-500" />}
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                          {t.author} · {t.surface === 'dark' ? 'Oscuro' : 'Claro'}
                        </p>
                        <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-500 dark:text-slate-400">
                          {t.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Wallpaper & JSON Import/Export */}
            <div className="space-y-2 border-t border-slate-200 pt-4 dark:border-slate-800">
              <h3 className="text-xs font-semibold">Compatibilidad de temas externos</h3>
              <input
                ref={wallpaperInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleWallpaperUpload}
              />
              <input
                ref={jsonInputRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={handleJsonImport}
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => wallpaperInputRef.current?.click()}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-medium transition-colors hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                  <Upload size={14} />
                  <span>Subir fondo</span>
                </button>
                <button
                  type="button"
                  onClick={() => jsonInputRef.current?.click()}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-medium transition-colors hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                  <Upload size={14} />
                  <span>Importar JSON</span>
                </button>
              </div>
              <button
                type="button"
                onClick={handleExportHomepack}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Download size={14} />
                <span>Exportar tema actual (.json)</span>
              </button>
            </div>
          </div>
        )}

        {tab === 'icons' && (
          <div className="space-y-5">
            <div>
              <div className="mb-2.5 flex items-center justify-between">
                <h3 className="text-xs font-semibold">Paquetes de iconos compatibles</h3>
                <button
                  type="button"
                  onClick={() => setShowPackCreator((v) => !v)}
                  className="text-[11px] font-semibold text-amber-600 hover:underline dark:text-amber-400"
                >
                  {showPackCreator ? 'Cancelar' : '+ Crear pack'}
                </button>
              </div>

              {showPackCreator && (
                <form
                  onSubmit={handleCreateCustomPack}
                  className="mb-3 space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/50"
                >
                  <input
                    type="text"
                    value={customPackName}
                    onChange={(e) => setCustomPackName(e.target.value)}
                    placeholder="Nombre del paquete (ej. Minimal Pro)"
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none dark:border-slate-600 dark:bg-slate-900"
                  />
                  <div className="grid grid-cols-3 gap-2 text-[11px]">
                    <label className="flex flex-col gap-1">
                      <span className="opacity-70">Fondo</span>
                      <input
                        type="color"
                        value={customPackBg}
                        onChange={(e) => setCustomPackBg(e.target.value)}
                        className="h-7 w-full cursor-pointer rounded border border-slate-300 dark:border-slate-600"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="opacity-70">Trazo</span>
                      <input
                        type="color"
                        value={customPackAccent}
                        onChange={(e) => setCustomPackAccent(e.target.value)}
                        className="h-7 w-full cursor-pointer rounded border border-slate-300 dark:border-slate-600"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="opacity-70">Forma</span>
                      <select
                        value={customPackRadius}
                        onChange={(e) => setCustomPackRadius(e.target.value)}
                        className="h-7 rounded border border-slate-300 bg-white px-1 text-[11px] dark:border-slate-600 dark:bg-slate-900"
                      >
                        <option value="14%">Cuadrado</option>
                        <option value="28%">Squircle</option>
                        <option value="9999px">Círculo</option>
                      </select>
                    </label>
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-slate-900 py-1.5 text-xs font-semibold text-white dark:bg-amber-500 dark:text-slate-950"
                  >
                    Aplicar paquete personalizado
                  </button>
                </form>
              )}

              <div className="space-y-2.5">
                {iconPacks.map((pack) => {
                  const active = settings.iconPackId === pack.id;
                  return (
                    <button
                      key={pack.id}
                      type="button"
                      onClick={() => onUpdateSettings({ iconPackId: pack.id })}
                      className={`w-full rounded-2xl border p-3 text-left transition-all ${
                        active
                          ? 'border-slate-900 bg-slate-50 dark:border-amber-400 dark:bg-slate-800/70'
                          : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="text-[13px] font-semibold">{pack.name}</span>
                          <span className="ml-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                            · {pack.author}
                          </span>
                        </div>
                        {active && <Check size={14} className="text-amber-500" />}
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {pack.description}
                      </p>
                      <div className="mt-2.5 flex items-center gap-2">
                        {sampleApps.map((app) => (
                          <AppIcon
                            key={app.id}
                            app={app}
                            iconPack={pack}
                            theme={activeTheme}
                            sizePx={34}
                            showBadge={false}
                            globalColors={globalIconColors}
                            lowResourceMode={settings.lowResourceMode}
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Global Icon Colors Customization */}
            <div className="space-y-4 border-t border-slate-200 pt-4 dark:border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-semibold">Colores de los iconos</h3>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    Personaliza glifo, fondo, borde y opacidad
                  </p>
                </div>
                {hasCustomIconColors && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings({
                        customIconGlyphColor: undefined,
                        customIconBgColor: undefined,
                        customIconBorderColor: undefined,
                        customIconBgOpacity: 36,
                      })
                    }
                    className="flex shrink-0 items-center gap-1 text-[11px] font-medium text-sky-600 hover:underline dark:text-sky-400"
                  >
                    <RotateCcw size={11} />
                    <span>Auto</span>
                  </button>
                )}
              </div>

              {/* Glyph Color */}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium">
                  <span>Color del glifo</span>
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ customIconGlyphColor: undefined })}
                    className={`text-[10.5px] ${
                      !settings.customIconGlyphColor
                        ? 'font-semibold text-sky-600 dark:text-sky-400'
                        : 'opacity-60 hover:opacity-100'
                    }`}
                  >
                    Auto
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {GLYPH_PRESETS.map((hex) => {
                    const selected = settings.customIconGlyphColor === hex;
                    return (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => onUpdateSettings({ customIconGlyphColor: hex })}
                        aria-label={`Color de glifo ${hex}`}
                        className="h-6 w-6 rounded-full border-2 transition-transform"
                        style={{
                          backgroundColor: hex,
                          borderColor: selected ? '#38BDF8' : 'rgba(148,163,184,0.35)',
                          transform: selected ? 'scale(1.12)' : 'scale(1)',
                        }}
                      />
                    );
                  })}
                  <input
                    type="color"
                    value={settings.customIconGlyphColor || '#E0F2FE'}
                    onChange={(e) => onUpdateSettings({ customIconGlyphColor: e.target.value })}
                    aria-label="Selector de color de glifo"
                    className="h-6 w-8 cursor-pointer rounded border border-slate-300 bg-transparent dark:border-slate-600"
                  />
                </div>
              </div>

              {/* Background Color */}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium">
                  <span>Color de fondo</span>
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ customIconBgColor: undefined })}
                    className={`text-[10.5px] ${
                      !settings.customIconBgColor
                        ? 'font-semibold text-sky-600 dark:text-sky-400'
                        : 'opacity-60 hover:opacity-100'
                    }`}
                  >
                    Auto
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {BG_PRESETS.map((hex) => {
                    const selected = settings.customIconBgColor === hex;
                    return (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => onUpdateSettings({ customIconBgColor: hex })}
                        aria-label={`Color de fondo ${hex}`}
                        className="h-6 w-6 rounded-full border-2 transition-transform"
                        style={{
                          backgroundColor: hex,
                          borderColor: selected ? '#38BDF8' : 'rgba(148,163,184,0.45)',
                          transform: selected ? 'scale(1.12)' : 'scale(1)',
                        }}
                      />
                    );
                  })}
                  <input
                    type="color"
                    value={settings.customIconBgColor || '#0E1C2E'}
                    onChange={(e) => onUpdateSettings({ customIconBgColor: e.target.value })}
                    aria-label="Selector de color de fondo"
                    className="h-6 w-8 cursor-pointer rounded border border-slate-300 bg-transparent dark:border-slate-600"
                  />
                </div>
              </div>

              {/* Border Color */}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium">
                  <span>Color del borde</span>
                  <button
                    type="button"
                    onClick={() => onUpdateSettings({ customIconBorderColor: undefined })}
                    className={`text-[10.5px] ${
                      !settings.customIconBorderColor
                        ? 'font-semibold text-sky-600 dark:text-sky-400'
                        : 'opacity-60 hover:opacity-100'
                    }`}
                  >
                    Auto
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {BORDER_PRESETS.map((hex) => {
                    const selected = settings.customIconBorderColor === hex;
                    return (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => onUpdateSettings({ customIconBorderColor: hex })}
                        aria-label={`Color de borde ${hex}`}
                        className="h-6 w-6 rounded-full border-2 transition-transform"
                        style={{
                          backgroundColor: hex,
                          borderColor: selected ? '#38BDF8' : 'rgba(148,163,184,0.35)',
                          transform: selected ? 'scale(1.12)' : 'scale(1)',
                        }}
                      />
                    );
                  })}
                  <input
                    type="color"
                    value={settings.customIconBorderColor || '#38BDF8'}
                    onChange={(e) => onUpdateSettings({ customIconBorderColor: e.target.value })}
                    aria-label="Selector de color de borde"
                    className="h-6 w-8 cursor-pointer rounded border border-slate-300 bg-transparent dark:border-slate-600"
                  />
                </div>
              </div>

              {/* Background Opacity */}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium">
                  <span>Opacidad del fondo</span>
                  <span className="font-mono-num text-slate-500 dark:text-slate-400">
                    {settings.customIconBgOpacity ?? 36}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={settings.customIconBgOpacity ?? 36}
                  onChange={(e) =>
                    onUpdateSettings({ customIconBgOpacity: Number(e.target.value) })
                  }
                  className="h-1.5 w-full cursor-pointer accent-sky-400"
                />
              </div>
            </div>

            {/* Icon Geometry Sliders */}
            <div className="space-y-4 border-t border-slate-200 pt-4 dark:border-slate-800">
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs font-medium">
                  <span>Tamaño de iconos</span>
                  <span className="font-mono-num text-slate-500 dark:text-slate-400">
                    {settings.iconSize === 'sm'
                      ? 'Compacto'
                      : settings.iconSize === 'lg'
                      ? 'Grande'
                      : 'Estándar'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['sm', 'md', 'lg'] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => onUpdateSettings({ iconSize: sz })}
                      className={`rounded-lg border py-1.5 text-xs font-medium transition-colors ${
                        settings.iconSize === sz
                          ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {sz === 'sm' ? 'Compacto' : sz === 'md' ? 'Estándar' : 'Grande'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs font-medium">
                  <span>Curvatura de esquinas</span>
                  <span className="font-mono-num text-slate-500 dark:text-slate-400">
                    {settings.iconCornerRadius}%
                  </span>
                </div>
                <input
                  type="range"
                  min={8}
                  max={50}
                  value={settings.iconCornerRadius}
                  onChange={(e) =>
                    onUpdateSettings({ iconCornerRadius: Number(e.target.value) })
                  }
                  className="h-1.5 w-full cursor-pointer accent-amber-500"
                />
              </div>

              <label className="flex cursor-pointer items-center justify-between text-xs font-medium">
                <span>Mostrar nombres de apps</span>
                <input
                  type="checkbox"
                  checked={settings.showLabels}
                  onChange={(e) => onUpdateSettings({ showLabels: e.target.checked })}
                  className="h-4 w-4 accent-amber-500"
                />
              </label>
            </div>
          </div>
        )}

        {tab === 'desktops' && (
          <div className="space-y-5">
            {/* Desktop count 1-10 */}
            <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold">Múltiples escritorios</p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    Puedes crear desde 1 hasta 10 pantallas
                  </p>
                </div>
                <span className="font-display font-mono-num text-2xl font-semibold">
                  {desktops.length}/10
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={desktops.length >= 10}
                  onClick={() => onAddDesktop('clean')}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2 text-xs font-semibold text-white transition-transform active:scale-95 disabled:opacity-40 dark:bg-amber-500 dark:text-slate-950"
                >
                  <Plus size={14} />
                  <span>Añadir</span>
                </button>
                <button
                  type="button"
                  disabled={desktops.length <= 1}
                  onClick={onRemoveLastDesktop}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-medium text-rose-600 disabled:opacity-40 dark:border-slate-700 dark:text-rose-400"
                >
                  <Trash2 size={14} />
                  <span>Quitar último</span>
                </button>
              </div>

              <button
                type="button"
                onClick={onOpenOverview}
                className="mt-2.5 w-full rounded-xl border border-slate-200 py-2 text-xs font-medium transition-colors hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                Abrir gestor visual de escritorios
              </button>
            </div>

            {/* Grid & Drawer defaults */}
            <div className="space-y-4">
              <div>
                <p className="mb-2 text-xs font-semibold">Columnas en el escritorio</p>
                <div className="grid grid-cols-2 gap-2">
                  {([4, 5] as const).map((cols) => (
                    <button
                      key={cols}
                      type="button"
                      onClick={() => onUpdateSettings({ gridColumns: cols })}
                      className={`font-mono-num rounded-xl border py-2 text-xs font-medium ${
                        settings.gridColumns === cols
                          ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {cols} columnas
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold">Vista del menú principal (A–Z)</p>
                <div className="grid grid-cols-2 gap-2">
                  {(['grid', 'list'] as DrawerLayout[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onUpdateSettings({ drawerLayout: mode })}
                      className={`rounded-xl border py-2 text-xs font-medium ${
                        settings.drawerLayout === mode
                          ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {mode === 'grid' ? 'Cuadrícula' : 'Lista'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold">Al tocar el abecedario lateral</p>
                <div className="grid grid-cols-2 gap-2">
                  {(['filter', 'jump'] as AlphabetMode[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => onUpdateSettings({ alphabetMode: mode })}
                      className={`rounded-xl border py-2 text-xs font-medium ${
                        settings.alphabetMode === mode
                          ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-900'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {mode === 'filter' ? 'Filtrar por letra' : 'Saltar a la letra'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3 border-t border-slate-200 pt-3 dark:border-slate-800">
                <label className="flex cursor-pointer items-center justify-between text-xs font-medium">
                  <span>Panel de Google Noticias al deslizar</span>
                  <input
                    type="checkbox"
                    checked={settings.showGoogleDiscover}
                    onChange={(e) => onUpdateSettings({ showGoogleDiscover: e.target.checked })}
                    className="h-4 w-4 accent-amber-500"
                  />
                </label>
                <label className="flex cursor-pointer items-center justify-between text-xs font-medium">
                  <span>Mostrar widgets superiores</span>
                  <input
                    type="checkbox"
                    checked={settings.showWidget}
                    onChange={(e) => onUpdateSettings({ showWidget: e.target.checked })}
                    className="h-4 w-4 accent-amber-500"
                  />
                </label>
                <label className="flex cursor-pointer items-center justify-between text-xs font-medium">
                  <span>Mostrar etiquetas en el dock</span>
                  <input
                    type="checkbox"
                    checked={settings.showDockLabels}
                    onChange={(e) => onUpdateSettings({ showDockLabels: e.target.checked })}
                    className="h-4 w-4 accent-sky-400"
                  />
                </label>
              </div>
            </div>

            {/* Third-Party Widgets Section */}
            <div className="space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-semibold">Widgets de terceros</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Aplica presets o crea un widget propio en Inicio
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowWidgetCreator((v) => !v)}
                  className="text-[11px] font-semibold text-sky-500 hover:underline dark:text-sky-400"
                >
                  {showWidgetCreator ? 'Cerrar' : '+ Crear'}
                </button>
              </div>

              {showWidgetCreator && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const title = widgetTitle.trim() || 'Widget Tron';
                    const newW: DesktopWidget = {
                      id: `custom-w-${Date.now()}`,
                      type: 'custom',
                      label: title,
                      author: 'Personalizado',
                      isThirdParty: true,
                      customData: {
                        title,
                        subtitle: widgetSubtitle.trim() || 'Panel de terceros',
                        primaryValue: widgetValue.trim() || 'OK',
                        accentColor: widgetAccent,
                        author: 'Personalizado',
                      },
                    };
                    onAddCustomWidget(newW);
                    onApplyWidgetToHome(newW);
                    setWidgetTitle('');
                    setWidgetSubtitle('');
                    setWidgetValue('');
                    setShowWidgetCreator(false);
                    flash(`Widget «${title}» colocado en el escritorio principal.`);
                  }}
                  className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/50"
                >
                  <input
                    type="text"
                    value={widgetTitle}
                    onChange={(e) => setWidgetTitle(e.target.value)}
                    placeholder="Título del widget (ej. Energía)"
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none dark:border-slate-600 dark:bg-slate-900"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={widgetSubtitle}
                      onChange={(e) => setWidgetSubtitle(e.target.value)}
                      placeholder="Subtítulo"
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none dark:border-slate-600 dark:bg-slate-900"
                    />
                    <input
                      type="text"
                      value={widgetValue}
                      onChange={(e) => setWidgetValue(e.target.value)}
                      placeholder="Valor (ej. 94%)"
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none dark:border-slate-600 dark:bg-slate-900"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="opacity-70">Color de acento</span>
                    <input
                      type="color"
                      value={widgetAccent}
                      onChange={(e) => setWidgetAccent(e.target.value)}
                      className="h-6 w-10 cursor-pointer rounded border border-slate-300 dark:border-slate-600"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-slate-900 py-1.5 text-xs font-semibold text-white dark:bg-sky-400 dark:text-slate-950"
                  >
                    Añadir widget al inicio
                  </button>
                </form>
              )}

              <div className="grid grid-cols-2 gap-2">
                {[...customWidgets, ...THIRD_PARTY_WIDGET_PRESETS.map((p, i) => ({ ...p, id: `preset-${p.type}-${i}` }))].map(
                  (w) => {
                    const homeWidget = desktops[settings.defaultHomeIndex]?.widget;
                    const active = homeWidget?.label === w.label && homeWidget?.type === w.type;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => {
                          onApplyWidgetToHome({ ...w, id: `w-${Date.now()}` });
                          flash(`Widget «${w.label}» aplicado.`);
                        }}
                        className={`rounded-xl border p-2.5 text-left transition-colors ${
                          active
                            ? 'border-sky-400 bg-sky-500/10'
                            : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
                        }`}
                      >
                        <p className="truncate text-[11.5px] font-semibold">{w.label}</p>
                        <p className="mt-0.5 truncate text-[10px] text-slate-500 dark:text-slate-400">
                          {w.isThirdParty ? `Tercero · ${w.author || 'Ext.'}` : w.author || 'Original'}
                        </p>
                      </button>
                    );
                  }
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'gestures' && (
          <div className="space-y-5">
            {/* Android 7+ Low-Resource Mode Card */}
            <div className="rounded-2xl border border-slate-200 p-3.5 dark:border-sky-500/30 dark:bg-sky-500/5">
              <label className="flex cursor-pointer items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <Zap size={16} className="mt-0.5 shrink-0 text-sky-500 dark:text-sky-400" />
                  <div>
                    <p className="text-xs font-semibold">Modo Ligero (Android 7+)</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                      Desactiva desenfoques, efectos 3D, sombras y parallax para usar el mínimo de
                      RAM, GPU y batería.
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.lowResourceMode}
                  onChange={(e) => onUpdateSettings({ lowResourceMode: e.target.checked })}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-sky-400"
                />
              </label>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold">Animación entre escritorios</h3>
                {settings.lowResourceMode && (
                  <span className="text-[10px] font-medium text-sky-600 dark:text-sky-400">
                    Modo ligero activo (2D)
                  </span>
                )}
              </div>
              <div className="mt-2.5 space-y-2">
                {transitions.map((tr) => {
                  const active = settings.transitionStyle === tr.id;
                  return (
                    <button
                      key={tr.id}
                      type="button"
                      onClick={() => onUpdateSettings({ transitionStyle: tr.id })}
                      className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                        active
                          ? 'border-slate-900 bg-slate-50 dark:border-amber-400 dark:bg-slate-800/70'
                          : 'border-slate-200 hover:border-slate-300 dark:border-slate-800'
                      }`}
                    >
                      <div>
                        <p className="text-xs font-semibold">{tr.label}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">{tr.desc}</p>
                      </div>
                      {active && <Check size={14} className="text-amber-500" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
              <label className="block text-xs font-semibold">Doble toque en escritorio vacío</label>
              <select
                value={settings.doubleTapAction}
                onChange={(e) =>
                  onUpdateSettings({ doubleTapAction: e.target.value as DoubleTapAction })
                }
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none dark:border-slate-700 dark:bg-slate-800"
              >
                {doubleTapOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2 border-t border-slate-200 pt-4 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                Mapa de gestos activos
              </p>
              <div className="space-y-1.5 text-[11px] leading-relaxed">
                <p>Lado izquierdo (primer escritorio → deslizar derecha) → Google Noticias</p>
                <p>Lado derecho (último escritorio → deslizar izquierda) → Añadir escritorio (1–10)</p>
                <p>Deslizar arriba → Menú principal alfabético (A–Z)</p>
                <p>Deslizar abajo → Notificaciones y ajustes rápidos</p>
              </div>
            </div>

            <label className="flex cursor-pointer items-center justify-between text-xs font-medium">
              <span>Mostrar guías sutiles de gestos</span>
              <input
                type="checkbox"
                checked={settings.showGestureHints}
                onChange={(e) => onUpdateSettings({ showGestureHints: e.target.checked })}
                className="h-4 w-4 accent-amber-500"
              />
            </label>

            <button
              type="button"
              onClick={onResetAll}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <RotateCcw size={13} />
              <span>Restaurar ajustes de fábrica</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
