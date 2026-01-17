import { requireNativeModule } from "expo";
import { PermissionResponse } from "expo-modules-core";

declare class ProgressCentricNotificationsModule {
  requestPermissionsAsync(): Promise<PermissionResponse>;
  getPermissionsAsync(): Promise<PermissionResponse>;
}
// This call loads the native module object from the JSI.
export default requireNativeModule<ProgressCentricNotificationsModule>(
  "ProgressCentricNotifications"
);
