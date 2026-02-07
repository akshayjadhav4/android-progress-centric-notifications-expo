import { createPermissionHook, PermissionResponse } from "expo-modules-core";
import type {
  ChannelOptions,
  NotificationConfig,
} from "./src/ProgressCentricNotifications.types";
import ProgressCentricNotificationsModule from "./src/ProgressCentricNotificationsModule";

// Re-export all types
export * from "./src/ProgressCentricNotifications.types";

// Permission functions
export async function requestPermissionsAsync(): Promise<PermissionResponse> {
  return ProgressCentricNotificationsModule.requestPermissionsAsync();
}

export async function getPermissionsAsync(): Promise<PermissionResponse> {
  return ProgressCentricNotificationsModule.getPermissionsAsync();
}

// React hook for permissions
export const useNotificationPermissions = createPermissionHook({
  requestMethod: requestPermissionsAsync,
  getMethod: getPermissionsAsync,
});

// Channel configuration (stateless - creates in Android, no storage)
export async function setChannel(
  channelId: string,
  options: ChannelOptions,
): Promise<void> {
  return ProgressCentricNotificationsModule.setChannel(channelId, options);
}

/**
 * Present a notification. If a notification with the same ID exists, updates it.
 * @param channelId - The notification channel ID
 * @param notificationId - Unique identifier (e.g., order ID)
 * @param config - Notification content configuration
 */
export async function present(
  channelId: string,
  notificationId: string,
  config: NotificationConfig,
): Promise<void> {
  return ProgressCentricNotificationsModule.present(
    channelId,
    notificationId,
    config,
  );
}

/**
 * Dismiss a notification by its ID.
 * @param notificationId - The notification ID to dismiss
 */
export async function dismiss(notificationId: string): Promise<void> {
  return ProgressCentricNotificationsModule.dismiss(notificationId);
}

/**
 * Dismiss all notifications from this app.
 */
export async function dismissAll(): Promise<void> {
  return ProgressCentricNotificationsModule.dismissAll();
}

// Export the module as default if needed
export { default } from "./src/ProgressCentricNotificationsModule";
