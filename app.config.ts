import type { ConfigContext, ExpoConfig } from "expo/config";

import "tsx/cjs";

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: "Orderly",
  slug: "android-progress-centric-notifications-expo",
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/images/icon.png",
  scheme: "androidprogresscentricnotificationsexpo",
  userInterfaceStyle: "automatic",
  newArchEnabled: true,
  ios: {
    ...config.ios,
    supportsTablet: true,
    bundleIdentifier:
      "com.jadhavakshay.androidprogresscentricnotificationsexpo",
  },
  android: {
    ...config.android,
    adaptiveIcon: {
      backgroundColor: "#E6F4FE",
      foregroundImage: "./assets/images/adaptive-icon.png",
    },
    edgeToEdgeEnabled: true,
    predictiveBackGestureEnabled: false,
    package: "com.jadhavakshay.androidprogresscentricnotificationsexpo",
    permissions: [
      "android.permission.POST_NOTIFICATIONS",
      "android.permission.POST_PROMOTED_NOTIFICATIONS",
    ],
  },
  web: {
    ...config.web,
    output: "static",
    favicon: "./assets/images/favicon.png",
  },
  plugins: [
    "expo-router",
    [
      "expo-splash-screen",
      {
        image: "./assets/images/splash-icon.png",
        imageWidth: 200,
        resizeMode: "contain",
        backgroundColor: "#ffffff",
        dark: {
          backgroundColor: "#000000",
        },
      },
    ],
    [
      "./modules/progress-centric-notifications/plugin/src/index.ts",
      {
        smallIcons: "./assets/notification-icons/small/",
        largeIcons: "./assets/notification-icons/large/",
        trackerIcons: "./assets/notification-icons/tracker/",
        startIcons: "./assets/notification-icons/start/",
        endIcons: "./assets/notification-icons/end/",
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  extra: {
    router: {},
    eas: {
      projectId: "48bd54ec-6a4b-477e-935b-92131629e965",
    },
  },
  owner: "jadhavakshay",
});
