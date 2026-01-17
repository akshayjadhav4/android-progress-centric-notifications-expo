import type { ProgressCentricNotificationsPlugin } from './types';
import { withNotificationIcons } from './withNotificationIcons';

/**
 * Expo Config Plugin for Progress Centric Notifications
 *
 * This plugin processes notification icons and copies them to Android's
 * drawable folders with proper DPI scaling.
 *
 * @example
 * ```json
 * {
 *   "plugins": [
 *     ["./modules/progress-centric-notifications", {
 *       "smallIcons": "./assets/notification-icons/small/",
 *       "largeIcons": "./assets/notification-icons/large/"
 *     }]
 *   ]
 * }
 * ```
 *
 * Icon size requirements (provide largest size - 4x/xxxhdpi):
 * - smallIcons: 96x96px source (24dp base)
 * - largeIcons: 256x256px source (64dp base)
 * - trackerIcons: 80x80px source (20dp base)
 * - startIcons/endIcons: 64x64px source (16dp base)
 */
const withProgressCentricNotifications: ProgressCentricNotificationsPlugin = (
  config,
  pluginConfig
) => {
  // Validate required config
  if (!pluginConfig) {
    throw new Error(
      '[progress-centric-notifications] Plugin config is required. ' +
        'Please provide at least "smallIcons" folder path.'
    );
  }

  if (!pluginConfig.smallIcons) {
    throw new Error(
      '[progress-centric-notifications] "smallIcons" is required. ' +
        'Please provide a path to a folder containing small notification icons.'
    );
  }

  // Apply the notification icons plugin
  config = withNotificationIcons(config, pluginConfig);

  return config;
};

export default withProgressCentricNotifications;


