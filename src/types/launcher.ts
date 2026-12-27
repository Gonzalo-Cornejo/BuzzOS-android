export type AppIconKey =
  | 'folder'
  | 'settings'
  | 'landmark'
  | 'sticky-note'
  | 'calculator'
  | 'calendar'
  | 'camera'
  | 'cloud-sun'
  | 'users'
  | 'mail'
  | 'file-text'
  | 'palette'
  | 'qr-code'
  | 'dumbbell'
  | 'image'
  | 'search'
  | 'mic'
  | 'wrench'
  | 'home'
  | 'gamepad-2'
  | 'book-open'
  | 'flashlight'
  | 'map-pin'
  | 'message-square'
  | 'music'
  | 'compass'
  | 'newspaper'
  | 'briefcase'
  | 'headphones'
  | 'radio'
  | 'clock'
  | 'heart-pulse'
  | 'phone'
  | 'languages'
  | 'navigation'
  | 'play-circle'
  | 'wallet'
  | 'zap'
  | 'video'
  | 'globe';

export type AppCategory =
  | 'Comunicación'
  | 'Productividad'
  | 'Multimedia'
  | 'Utilidades'
  | 'Estilo de vida'
  | 'Internet';

export interface LauncherApp {
  id: string;
  name: string;
  icon: AppIconKey;
  color: string;
  bgTint: string;
  category: AppCategory;
  packageName: string;
  version: string;
  description: string;
  notificationCount?: number;
}

export type WidgetType =
  | 'clock'
  | 'weather'
  | 'music'
  | 'search'
  | 'notes'
  | 'system'
  | 'quote'
  | 'counter'
  | 'agenda'
  | 'custom';

export interface CustomWidgetData {
  title: string;
  subtitle?: string;
  primaryValue?: string;
  accentColor?: string;
  author?: string;
  items?: string[];
}

export interface DesktopWidget {
  id: string;
  type: WidgetType;
  label: string;
  author?: string;
  isThirdParty?: boolean;
  customData?: CustomWidgetData;
}

export interface CustomIconOverride {
  iconKey?: AppIconKey;
  imageUrl?: string;
  tintColor?: string;
  bgColor?: string;
  label?: string;
}

export interface GlobalIconColors {
  glyphColor?: string;
  bgColor?: string;
  borderColor?: string;
  bgOpacity?: number;
}

export interface DesktopPage {
  id: string;
  name: string;
  widget: DesktopWidget | null;
  appIds: string[];
}

export type TransitionStyle = 'fluid' | 'cube' | 'depth' | 'stack' | 'fade';

export type DrawerLayout = 'grid' | 'list';

export type AlphabetMode = 'filter' | 'jump';

export type DoubleTapAction = 'none' | 'drawer' | 'studio' | 'google' | 'overview' | 'lock';

export type IconPackStyle =
  | 'blackberry'
  | 'material'
  | 'line'
  | 'pastel'
  | 'circle'
  | 'retro'
  | 'mono'
  | 'custom';

export interface IconPack {
  id: string;
  name: string;
  author: string;
  description: string;
  style: IconPackStyle;
  shapeRadius: string;
  strokeWidth: number;
  previewColors: string[];
  isCustom?: boolean;
  customAccent?: string;
  customBg?: string;
}

export type ThemeSurface = 'dark' | 'light';

export interface LauncherTheme {
  id: string;
  name: string;
  author: string;
  description: string;
  surface: ThemeSurface;
  wallpaperUrl: string;
  wallpaperFallback: string;
  accentColor: string;
  dockBg: string;
  dockBorder: string;
  widgetBg: string;
  widgetText: string;
  widgetMuted: string;
  drawerBg: string;
  drawerText: string;
  drawerMuted: string;
  scrimClass: string;
  secondaryAccent?: string;
  hasGridOverlay?: boolean;
  isCustom?: boolean;
}

export interface LauncherSettings {
  themeId: string;
  iconPackId: string;
  iconSize: 'sm' | 'md' | 'lg';
  iconCornerRadius: number;
  showLabels: boolean;
  gridColumns: 4 | 5;
  drawerLayout: DrawerLayout;
  drawerColumns: 4 | 5;
  alphabetMode: AlphabetMode;
  transitionStyle: TransitionStyle;
  doubleTapAction: DoubleTapAction;
  showGoogleDiscover: boolean;
  showDockLabels: boolean;
  showWidget: boolean;
  showGestureHints: boolean;
  dockAppIds: string[];
  defaultHomeIndex: number;
  customWallpaperUrl?: string;
  launcherName: string;
  lowResourceMode: boolean;
  customIconGlyphColor?: string;
  customIconBgColor?: string;
  customIconBorderColor?: string;
  customIconBgOpacity?: number;
}

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  source: string;
  timeAgo: string;
  readTime: string;
  category: 'Tecnología' | 'Ciencia' | 'Diseño' | 'Deportes';
  imageUrl?: string;
  accentGradient: string;
  fullText: string;
}
