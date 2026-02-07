import { requireNativeModule } from "expo";
import { PermissionResponse } from "expo-modules-core";
import type {
  ChannelOptions,
  NotificationConfig,
} from "./ProgressCentricNotifications.types";

declare class ProgressCentricNotificationsModuleType {
  requestPermissionsAsync(): Promise<PermissionResponse>;
  getPermissionsAsync(): Promise<PermissionResponse>;
  setChannel(channelId: string, options: ChannelOptions): Promise<void>;
  present(
    channelId: string,
    notificationId: string,
    config: NotificationConfig,
  ): Promise<void>;
  dismiss(notificationId: string): Promise<void>;
  dismissAll(): Promise<void>;
}

// This call loads the native module object from the JSI.
export default requireNativeModule<ProgressCentricNotificationsModuleType>(
  "ProgressCentricNotifications",
);
