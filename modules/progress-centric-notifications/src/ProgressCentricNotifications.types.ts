export { PermissionResponse, PermissionStatus } from "expo-modules-core";

// ProgressStyle configuration
export interface ProgressPoint {
  /** Position on bar (0 to max, default max is 100) */
  position: number;
  /** Hex color string (e.g., "#ECB7FF") */
  color: string;
}

export interface ProgressSegment {
  /** Relative length of this segment */
  length: number;
  /** Hex color string (e.g., "#86F7FA") */
  color: string;
}

export interface ProgressStyleConfig {
  /** Current progress value (0 to max) */
  progress?: number;
  /** Whether progress is indeterminate (unknown duration) */
  isIndeterminate?: boolean;
  /**
   * Whether segments and points are automatically styled based on progress.
   * When true, upcoming segments appear unfilled; when false, all segments look filled.
   * Defaults to true.
   */
  styledByProgress?: boolean;
  /** Drawable resource name for the tracker icon that moves along the bar */
  trackerIcon?: string;
  /** Drawable resource name for the icon at the start of the bar */
  startIcon?: string;
  /** Drawable resource name for the icon at the end of the bar */
  endIcon?: string;
  /** Milestone points on the progress bar */
  points?: ProgressPoint[];
  /** Colored segments of the progress bar */
  segments?: ProgressSegment[];
}

// Notification action button
export interface NotificationAction {
  /** Button title */
  title: string;
  /** URL to open when action is tapped (e.g., "myapp://orders/123", "tel:+1234567890") */
  url: string;
  /** Optional drawable resource name for action icon */
  icon?: string;
}

// Full notification configuration
export interface NotificationConfig {
  // Content
  /** Notification title */
  title: string;
  /** Notification body text */
  message?: string;
  /** Header subtext */
  subText?: string;
  /** Short critical text (shown prominently) */
  shortCriticalText?: string;

  // Time
  /** Timestamp in milliseconds (e.g., Date.now() for now, or future timestamp for ETA) */
  when?: number;
  /** Whether to show the timestamp. Defaults to true if `when` is set. */
  showWhen?: boolean;

  // Icons
  /** Drawable resource name for small icon */
  smallIcon?: string;
  /** Drawable resource name for large icon */
  largeIcon?: string;

  // Progress Style
  /** Progress bar configuration */
  progressStyle?: ProgressStyleConfig;

  // Actions
  /** Action buttons */
  actions?: NotificationAction[];

  // Behavior
  /** Whether notification is ongoing (cannot be dismissed). Defaults to false. */
  isOngoing?: boolean;
  /** Whether to only alert (sound/vibration) once. Subsequent updates won't trigger alerts. Defaults to true. */
  onlyAlertOnce?: boolean;
  /** Whether to auto-dismiss notification when tapped. Defaults to false. */
  autoCancel?: boolean;

  // Deep linking
  /** URL to open when notification is tapped (e.g., "myapp://orders/123"). Opens app if not provided. */
  url?: string;
}

// Channel configuration options
export interface ChannelOptions {
  /** Notification channel name (shown in settings) */
  name: string;
  /** Channel description */
  description?: string;
  /** Channel importance level */
  importance?: "default" | "high" | "low" | "min";
}
