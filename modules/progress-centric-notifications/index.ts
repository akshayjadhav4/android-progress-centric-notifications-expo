import { createPermissionHook, PermissionResponse } from "expo-modules-core";
import ProgressCentricNotificationsModule from "./src/ProgressCentricNotificationsModule";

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

// Export the module as default if needed
export { default } from "./src/ProgressCentricNotificationsModule";
