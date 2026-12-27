import React, { memo } from 'react';
import {
  Folder,
  Settings,
  Landmark,
  StickyNote,
  Calculator,
  Calendar,
  Camera,
  CloudSun,
  Users,
  Mail,
  FileText,
  Palette,
  QrCode,
  Dumbbell,
  Image as ImageIcon,
  Search,
  Mic,
  Wrench,
  Home,
  Gamepad2,
  BookOpen,
  Flashlight,
  MapPin,
  MessageSquare,
  Music,
  Compass,
  Newspaper,
  Briefcase,
  Headphones,
  Radio,
  Clock,
  HeartPulse,
  Phone,
  Languages,
  Navigation,
  PlayCircle,
  Wallet,
  Zap,
  Video,
  Globe,
} from 'lucide-react';
import {
  AppIconKey,
  CustomIconOverride,
  GlobalIconColors,
  IconPack,
  LauncherApp,
  LauncherTheme,
} from '../types/launcher';

const ICON_COMPONENTS: Record<
  AppIconKey,
  React.FC<{ className?: string; strokeWidth?: number; size?: number }>
> = {
  folder: Folder,
  settings: Settings,
  landmark: Landmark,
  'sticky-note': StickyNote,
  calculator: Calculator,
  calendar: Calendar,
  camera: Camera,
  'cloud-sun': CloudSun,
  users: Users,
  mail: Mail,
  'file-text': FileText,
  palette: Palette,
  'qr-code': QrCode,
  dumbbell: Dumbbell,
  image: ImageIcon,
  search: Search,
  mic: Mic,
  wrench: Wrench,
  home: Home,
  'gamepad-2': Gamepad2,
  'book-open': BookOpen,
  flashlight: Flashlight,
  'map-pin': MapPin,
  'message-square': MessageSquare,
  music: Music,
  compass: Compass,
  newspaper: Newspaper,
  briefcase: Briefcase,
  headphones: Headphones,
  radio: Radio,
  clock: Clock,
  'heart-pulse': HeartPulse,
  phone: Phone,
  languages: Languages,
  navigation: Navigation,
  'play-circle': PlayCircle,
  wallet: Wallet,
  zap: Zap,
  video: Video,
  globe: Globe,
};

export const AVAILABLE_ICON_KEYS = Object.keys(ICON_COMPONENTS) as AppIconKey[];

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.trim().replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return hex;
  }
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha)).toFixed(2)})`;
}

interface AppIconProps {
  app: LauncherApp;
  iconPack: IconPack;
  theme: LauncherTheme;
  sizePx?: number;
  cornerRadiusOverride?: number;
  showBadge?: boolean;
  customOverride?: CustomIconOverride;
  globalColors?: GlobalIconColors;
  lowResourceMode?: boolean;
}

const AppIconComponent: React.FC<AppIconProps> = ({
  app,
  iconPack,
  theme,
  sizePx = 50,
  cornerRadiusOverride,
  showBadge = true,
  customOverride,
  globalColors,
  lowResourceMode = false,
}) => {
  const effectiveIconKey = customOverride?.iconKey || app.icon;
  const IconComp = ICON_COMPONENTS[effectiveIconKey] || Globe;
  const glyphSize = Math.round(sizePx * 0.46);
  const borderRadius =
    iconPack.style === 'circle'
      ? '9999px'
      : cornerRadiusOverride !== undefined
      ? `${cornerRadiusOverride}%`
      : iconPack.shapeRadius;

  const isDark = theme.surface === 'dark';
  const hasOpacitySetting = globalColors?.bgOpacity !== undefined;
  const bgAlpha = Math.max(0, Math.min(100, globalColors?.bgOpacity ?? 36)) / 100;
  const globalBgRgba = globalColors?.bgColor
    ? hexToRgba(globalColors.bgColor, bgAlpha)
    : undefined;

  let containerStyle: React.CSSProperties = {
    width: `${sizePx}px`,
    height: `${sizePx}px`,
    borderRadius,
  };
  let glyphColor = '#FFFFFF';
  let strokeWidth = iconPack.strokeWidth;

  switch (iconPack.style) {
    case 'blackberry': {
      const rim = customOverride?.tintColor
        ? `${customOverride.tintColor}99`
        : globalColors?.borderColor
        ? globalColors.borderColor
        : isDark
        ? 'rgba(125, 211, 252, 0.42)'
        : 'rgba(15, 23, 42, 0.24)';

      const topAlpha = hasOpacitySetting ? Math.min(1, bgAlpha + 0.08) : 0.42;
      const botAlpha = hasOpacitySetting ? Math.max(0, bgAlpha - 0.14) : 0.22;
      const defaultGlassBg = isDark
        ? `linear-gradient(155deg, rgba(14, 28, 46, ${topAlpha.toFixed(2)}) 0%, rgba(4, 10, 20, ${botAlpha.toFixed(2)}) 100%)`
        : `linear-gradient(155deg, rgba(255, 255, 255, ${topAlpha.toFixed(2)}) 0%, rgba(226, 232, 240, ${botAlpha.toFixed(2)}) 100%)`;

      const flatLowResBg = isDark
        ? `rgba(10, 20, 34, ${(hasOpacitySetting ? bgAlpha : 0.56).toFixed(2)})`
        : `rgba(241, 245, 249, ${(hasOpacitySetting ? bgAlpha : 0.62).toFixed(2)})`;

      containerStyle = {
        ...containerStyle,
        background:
          customOverride?.bgColor ||
          globalBgRgba ||
          (lowResourceMode ? flatLowResBg : defaultGlassBg),
        border: `1px solid ${rim}`,
        ...(lowResourceMode
          ? {}
          : {
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
              boxShadow: isDark
                ? 'inset 0 1px 0 rgba(255, 255, 255, 0.2), inset 0 -1px 0 rgba(56, 189, 248, 0.14), 0 6px 16px -8px rgba(0, 0, 0, 0.6)'
                : 'inset 0 1px 0 rgba(255, 255, 255, 0.65), 0 4px 12px -6px rgba(15, 23, 42, 0.2)',
            }),
      };
      glyphColor = isDark ? '#E0F2FE' : '#0F172A';
      strokeWidth = 1.65;
      break;
    }

    case 'material':
      containerStyle = {
        ...containerStyle,
        background:
          customOverride?.bgColor ||
          globalBgRgba ||
          (hasOpacitySetting
            ? hexToRgba(app.color, Math.max(0.2, bgAlpha))
            : lowResourceMode
            ? app.color
            : `linear-gradient(145deg, ${app.color} 0%, ${app.color}dd 100%)`),
        ...(globalColors?.borderColor
          ? { border: `1px solid ${globalColors.borderColor}` }
          : {}),
        ...(lowResourceMode
          ? {}
          : {
              boxShadow:
                '0 6px 14px -6px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255,255,255,0.22)',
            }),
      };
      glyphColor = '#FFFFFF';
      break;

    case 'line':
      containerStyle = {
        ...containerStyle,
        backgroundColor:
          customOverride?.bgColor ||
          globalBgRgba ||
          (isDark
            ? `rgba(255, 255, 255, ${(hasOpacitySetting ? bgAlpha * 0.4 : 0.08).toFixed(2)})`
            : `rgba(15, 23, 42, ${(hasOpacitySetting ? bgAlpha * 0.35 : 0.06).toFixed(2)})`),
        border: customOverride?.tintColor
          ? `1.25px solid ${customOverride.tintColor}`
          : globalColors?.borderColor
          ? `1.25px solid ${globalColors.borderColor}`
          : isDark
          ? '1.25px solid rgba(255, 255, 255, 0.38)'
          : '1.25px solid rgba(15, 23, 42, 0.32)',
        ...(lowResourceMode ? {} : { backdropFilter: 'blur(8px)' }),
      };
      glyphColor = isDark ? '#F8FAFC' : '#0F172A';
      strokeWidth = 1.5;
      break;

    case 'pastel':
      containerStyle = {
        ...containerStyle,
        backgroundColor:
          customOverride?.bgColor ||
          globalBgRgba ||
          (hasOpacitySetting ? hexToRgba(app.bgTint, bgAlpha) : app.bgTint),
        border: globalColors?.borderColor
          ? `1px solid ${globalColors.borderColor}`
          : '1px solid rgba(255, 255, 255, 0.5)',
        ...(lowResourceMode ? {} : { boxShadow: '0 4px 10px -4px rgba(15, 23, 42, 0.18)' }),
      };
      glyphColor = app.color;
      strokeWidth = 1.9;
      break;

    case 'circle':
      containerStyle = {
        ...containerStyle,
        borderRadius: '9999px',
        backgroundColor:
          customOverride?.bgColor ||
          globalBgRgba ||
          (hasOpacitySetting ? hexToRgba(app.color, bgAlpha) : app.color),
        ...(globalColors?.borderColor ? { border: `1px solid ${globalColors.borderColor}` } : {}),
        ...(lowResourceMode
          ? {}
          : {
              boxShadow:
                '0 6px 12px -5px rgba(0, 0, 0, 0.32), inset 0 1px 0 rgba(255,255,255,0.24)',
            }),
      };
      glyphColor = '#FFFFFF';
      break;

    case 'retro':
      containerStyle = {
        ...containerStyle,
        borderRadius: '14%',
        backgroundColor:
          customOverride?.bgColor ||
          globalBgRgba ||
          (hasOpacitySetting ? hexToRgba(app.color, bgAlpha) : app.color),
        ...(globalColors?.borderColor ? { border: `1px solid ${globalColors.borderColor}` } : {}),
        ...(lowResourceMode ? {} : { boxShadow: '0 3px 0 rgba(0, 0, 0, 0.25)' }),
      };
      glyphColor = '#FEFCE8';
      strokeWidth = 2.1;
      break;

    case 'mono':
      containerStyle = {
        ...containerStyle,
        backgroundColor:
          customOverride?.bgColor ||
          globalBgRgba ||
          (hasOpacitySetting ? hexToRgba('#18181B', bgAlpha) : '#18181B'),
        border: globalColors?.borderColor
          ? `1px solid ${globalColors.borderColor}`
          : '1px solid rgba(255, 255, 255, 0.16)',
        ...(lowResourceMode ? {} : { boxShadow: '0 6px 14px -6px rgba(0, 0, 0, 0.45)' }),
      };
      glyphColor = '#F4F4F5';
      strokeWidth = 1.75;
      break;

    case 'custom':
      containerStyle = {
        ...containerStyle,
        backgroundColor:
          customOverride?.bgColor ||
          globalBgRgba ||
          (hasOpacitySetting
            ? hexToRgba(iconPack.customBg || '#1E293B', bgAlpha)
            : iconPack.customBg || '#1E293B'),
        border: `1.5px solid ${
          globalColors?.borderColor || iconPack.customAccent || theme.accentColor
        }`,
        ...(lowResourceMode ? {} : { boxShadow: '0 6px 14px -6px rgba(0, 0, 0, 0.3)' }),
      };
      glyphColor = iconPack.customAccent || '#FFFFFF';
      strokeWidth = iconPack.strokeWidth || 1.9;
      break;
  }

  const effectiveGlyphColor = customOverride?.tintColor || globalColors?.glyphColor || glyphColor;

  return (
    <div className="relative inline-flex shrink-0 items-center justify-center">
      <div
        className="flex items-center justify-center overflow-hidden"
        style={{
          ...containerStyle,
          color: effectiveGlyphColor,
        }}
      >
        {customOverride?.imageUrl ? (
          <img
            src={customOverride.imageUrl}
            alt={app.name}
            decoding="async"
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <IconComp size={glyphSize} strokeWidth={strokeWidth} />
        )}
      </div>
      {showBadge && app.notificationCount && app.notificationCount > 0 && (
        <span
          className="font-mono-num pointer-events-none absolute -top-1 -right-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full px-1 text-[10px] font-semibold text-white ring-1 ring-black/15"
          style={{
            backgroundColor: theme.accentColor === '#18181B' ? '#DC2626' : theme.accentColor,
          }}
        >
          {app.notificationCount}
        </span>
      )}
    </div>
  );
};

export const AppIcon = memo(AppIconComponent);
