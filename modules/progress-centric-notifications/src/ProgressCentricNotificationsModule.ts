import { PermissionResponse, PermissionStatus } from "expo-modules-core";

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
};
