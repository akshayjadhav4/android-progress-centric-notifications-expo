import { ConfigPlugin } from '@expo/config-plugins';

/**
 * DPI scale values for Android drawable folders
 */
export interface DpiValue {
  folder: string;
  scale: number;
}

/**
 * Map of DPI densities to their scale values
 */
export type DpiMap = {
  [key: string]: DpiValue;
};

/**
 * Icon size configuration for different icon types
 */
export interface IconSizeConfig {
  baseSize: number;
  description: string;
}

/**
 * Plugin configuration options
 */
export interface PluginConfig {
  /**
   * Path to folder containing small notification icons (24dp base)
   * REQUIRED - At least one small icon must be present
   * These are used as the notification's small icon (status bar, notification shade)
   *
   * Source images should be 96x96px (4x scale for xxxhdpi)
   * Should be white/transparent for proper Android theming
   */
  smallIcons: string;

  /**
   * Path to folder containing large icons (64dp base)
   * Optional - For notification large icons (thumbnails, avatars)
   *
   * Source images should be 256x256px (4x scale for xxxhdpi)
   */
  largeIcons?: string;

  /**
   * Path to folder containing tracker icons (20dp base)
   * Optional - For progress tracker indicators
   *
   * Source images should be 80x80px (4x scale for xxxhdpi)
   */
  trackerIcons?: string;

  /**
   * Path to folder containing start icons (16dp base)
   * Optional - For progress start indicators
   *
   * Source images should be 64x64px (4x scale for xxxhdpi)
   */
  startIcons?: string;

  /**
   * Path to folder containing end icons (16dp base)
   * Optional - For progress end indicators
   *
   * Source images should be 64x64px (4x scale for xxxhdpi)
   */
  endIcons?: string;
}

export type ProgressCentricNotificationsPlugin = ConfigPlugin<PluginConfig>;
