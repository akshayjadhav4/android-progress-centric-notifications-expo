import { PermissionResponse, PermissionStatus } from "expo-modules-core";
import type {
  ChannelOptions,
  NotificationConfig,
} from "./ProgressCentricNotifications.types";

// Stub implementation for non-Android platforms
export default {
  async requestPermissionsAsync(): Promise<PermissionResponse> {
    return {
      status: PermissionStatus.UNDETERMINED,
      expires: "never",
      granted: false,
      canAskAgain: false,
    };
  },
  async getPermissionsAsync(): Promise<PermissionResponse> {
    return {
      status: PermissionStatus.UNDETERMINED,
      expires: "never",
      granted: false,
      canAskAgain: false,
    };
  },
  async setChannel(
    _channelId: string,
    _options: ChannelOptions,
  ): Promise<void> {
    // No-op on non-Android platforms
  },
  async present(
    _channelId: string,
    _notificationId: string,
    _config: NotificationConfig,
  ): Promise<void> {
    // No-op on non-Android platforms
  },
  async dismiss(_notificationId: string): Promise<void> {
    // No-op on non-Android platforms
  },
  async dismissAll(): Promise<void> {
    // No-op on non-Android platforms
  },
};
